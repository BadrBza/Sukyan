"""Seul endroit qui appelle l'API TCGdex (cartes Pokemon dans leur langue + prix Cardmarket).

C'est aussi le seul fichier qui connait le format JSON de TCGdex : il le traduit en CardInfo.
Pour les cartes que TCGdex n'illustre dans aucune langue, il construit l'adresse de l'image sur
le CDN de pokemontcg.io (sans l'appeler).
"""

import logging
import re
import unicodedata
from collections.abc import Generator
from contextlib import contextmanager
from typing import Any
from urllib.parse import quote

import httpx

from app.core.config import get_settings
from app.core.exceptions import CardSourceUnavailable
from app.schemas import CardInfo, CardLanguage, CardPrice, CardStamp

logger = logging.getLogger(__name__)

# Fiches lues au plus pour trouver la bonne extension (le total "/102" n'est que dans la fiche).
MAX_CARDS = 5
_SEPARATORS = re.compile(r"[\s\-&'’]+")  # espaces, tirets, "&" et apostrophes

# Extensions TCGdex des cartes qui portent chaque tampon anniversaire (memes ids en FR et EN ;
# S8a, M6a et MF n'existent qu'en japonais).
_STAMP_SETS: dict[CardStamp, set[str]] = {
    CardStamp.YEARS_25: {"cel25", "cel25cc", "2021swsh", "S8a"},
    CardStamp.YEARS_30: {"30th", "30th-c", "M6a", "MF"},
}
# "Collections Classiques" : reeditions d'anciennes cartes qui gardent leur numero d'origine
# imprime ("4/102"), alors que TCGdex les numerote dans l'extension ("CC002") : on n'y compare
# que le nom.
_REPRINT_SETS = {"cel25cc", "30th-c"}

# Extensions que TCGdex n'illustre dans aucune langue mais pokemontcg.io si : id TCGdex -> id
# pokemontcg.io. Seulement des extensions verifiees (images presentes sur son CDN) : environ 700
# des 1 700 cartes FR sans image. Le reste (kits du Dresseur BW a SM, promos recentes,
# Collections Classiques, McDonald's FR...) n'y est pas. A completer si pokemontcg.io en ajoute.
_POKEMONTCG_SETS = {
    "swsh12.5gg": "swsh12pt5gg",  # Zenith Supreme, Galerie Galaroise
    "swsh4.5sv": "swsh45sv",  # Destinees Radieuses, Voute chromatique
    "sm7.5": "sm75",  # Majeste des Dragons
    "sm3.5": "sm35",  # Legendes Brillantes
    "swsh9tg": "swsh9tg",  # Galeries des Dresseurs
    "swsh10tg": "swsh10tg",
    "swsh11tg": "swsh11tg",
    "swsh12tg": "swsh12tg",
    "smp": "smp",  # promos SL, EB, HGSS
    "swshp": "swshp",
    "hgssp": "hsp",
    "2011bw": "mcd11",  # McDonald's
    "2012bw": "mcd12",
    "2016xy": "mcd16",
    "2021swsh": "mcd21",
    "2022swsh": "mcd22",
    "tk-ex-latia": "tk1a",  # kits du Dresseur EX
    "tk-ex-latio": "tk1b",
    "tk-ex-p": "tk2a",
    "tk-ex-m": "tk2b",
    "sve": "sve",  # Energies EV
    "ecard2": "ecard2",  # Aquapolis
    "cel25": "cel25",  # Celebrations
}


def find_card(
    name: str, number: str | None, language: CardLanguage, stamp: CardStamp | None = None
) -> CardInfo | None:
    """Cherche une carte par nom et, si donne, par numero imprime ("4/102" ou "4").

    La recherche se fait dans la langue de la carte : le nom doit etre ecrit dans cette langue
    ("リザードンex" en japonais). Une carte japonaise a les prix de sa fiche Cardmarket japonaise.
    Avec un tampon anniversaire, seules les extensions de ce tampon sont gardees.

    Renvoie la premiere carte qui correspond, avec ses prix du marche (sans estimation selon
    l'etat) ; None si aucune. Leve CardSourceUnavailable si TCGdex est injoignable ou repond en
    erreur.
    """
    with _tcgdex() as http:
        card = _search(http, name, number, language, stamp)
        return _to_card_info(card, language, _image_url(http, card, language)) if card else None


def get_card(card_id: str, language: CardLanguage) -> CardInfo | None:
    """Relit une carte par son id TCGdex ("cel25cc-CC002"), avec ses prix du marche du jour
    (sans estimation selon l'etat) ; None si TCGdex ne la connait pas dans cette langue.

    Leve CardSourceUnavailable si TCGdex est injoignable ou repond en erreur.
    """
    with _tcgdex() as http:
        card = _card_detail(http, card_id, language)
        return _to_card_info(card, language, _image_url(http, card, language)) if card else None


@contextmanager
def _tcgdex() -> Generator[httpx.Client, None, None]:
    """Client HTTP de TCGdex : une erreur reseau ou une reponse en erreur devient
    CardSourceUnavailable."""
    try:
        with httpx.Client(base_url=get_settings().tcgdex_api_url.rstrip("/"), timeout=10) as http:
            yield http
    except httpx.HTTPError as e:
        logger.warning("TCGdex indisponible : %s", e)
        raise CardSourceUnavailable(
            "Le service des cartes est indisponible, réessaie plus tard."
        ) from e


def _search(
    http: httpx.Client,
    name: str,
    number: str | None,
    language: CardLanguage,
    stamp: CardStamp | None,
) -> dict[str, Any] | None:
    """Fiche TCGdex brute de la premiere carte qui correspond ; None si aucune."""
    card_number, set_size = _split_number(number)
    wanted = _normalize(name)

    # TCGdex compare le nom au caractere pres ("Pikachu ex" ne trouve pas "Pikachu-ex") : on
    # cherche large avec un seul mot, puis on compare les noms normalises ici. Le filtre du
    # numero est aussi fait ici : celui de TCGdex n'est pas exact ("4" trouve 14 et 40).
    results = _get(http, f"/{language}/cards", name=_search_word(name))
    candidates = [
        c
        for c in results
        if wanted in _normalize(c["name"])
        and (stamp is None or _set_id(c["id"]) in _STAMP_SETS[stamp])
        and (
            not card_number
            or _is_reprint(c["id"], stamp)
            or _strip_zeros(c["localId"]) == card_number
        )
    ]

    for candidate in candidates[:MAX_CARDS]:
        card = _card_detail(http, candidate["id"], language)
        if card is None or (
            set_size and not _is_reprint(card["id"], stamp) and _set_size(card) != set_size
        ):
            continue
        return card
    return None


def _card_detail(http: httpx.Client, card_id: str, language: CardLanguage) -> dict[str, Any] | None:
    """Fiche complete d'une carte (prix compris) ; None si elle n'existe pas dans cette langue."""
    response = http.get(f"/{language}/cards/{quote(card_id, safe='')}")
    if response.status_code == httpx.codes.NOT_FOUND:
        return None
    return response.raise_for_status().json()


def _image_url(http: httpx.Client, card: dict[str, Any], language: CardLanguage) -> str | None:
    """Adresse de l'image de la carte, prise a la premiere source qui en a une : TCGdex dans la
    langue de la carte, TCGdex en anglais (carte francaise, voir _english_image), puis
    pokemontcg.io (voir _pokemontcg_image). None si aucune."""
    image = card.get("image")
    if not image and language == CardLanguage.FR:
        image = _english_image(http, card["id"])
    if image:
        return f"{image}/high.webp"
    return _pokemontcg_image(card["id"])


def _english_image(http: httpx.Client, card_id: str) -> str | None:
    """Image anglaise d'une carte francaise qui n'a pas la sienne (17 % des cartes FR) : les deux
    langues partagent les memes identifiants ("swsh7-215"). None si la carte n'existe pas en
    anglais ou n'y a pas d'image non plus."""
    card = _card_detail(http, card_id, CardLanguage.EN)
    return card.get("image") if card else None


def _pokemontcg_image(card_id: str) -> str | None:
    """Image (en anglais) sur le CDN de pokemontcg.io d'une carte d'une extension de
    _POKEMONTCG_SETS : "swsh12.5gg-GG01" -> ".../swsh12pt5gg/GG01_hires.png" ; None pour une
    autre extension. Un numero tout en chiffres y perd ses zeros ("sve-001" -> "1"). L'adresse
    est construite sans requete : si le fichier manque quand meme, le front garde son repli."""
    pokemontcg_set = _POKEMONTCG_SETS.get(_set_id(card_id))
    if pokemontcg_set is None:
        return None
    local_id = card_id.rsplit("-", 1)[1]
    number = _strip_zeros(local_id) if local_id.isdigit() else local_id
    base = get_settings().pokemontcg_images_url.rstrip("/")
    return f"{base}/{pokemontcg_set}/{number}_hires.png"


def _get(http: httpx.Client, path: str, **params: str) -> Any:
    """GET sur TCGdex qui renvoie le JSON, ou leve une erreur si la reponse n'est pas 2xx."""
    return http.get(path, params=params).raise_for_status().json()


def _set_id(card_id: str) -> str:
    """Extension d'une carte d'apres son id TCGdex : "cel25cc-CC002" -> "cel25cc"."""
    return card_id.rsplit("-", 1)[0]


def _is_reprint(card_id: str, stamp: CardStamp | None) -> bool:
    """Reedition tamponnee d'une Collection Classique : son numero imprime n'est pas celui de
    TCGdex, seul le nom compte. Jamais sans tampon : un Dracaufeu 4/102 sans tampon reste
    celui du Set de Base."""
    return stamp is not None and _set_id(card_id) in _REPRINT_SETS


def _set_size(card: dict[str, Any]) -> int | None:
    """Nombre officiel de cartes de l'extension : le "102" de "4/102"."""
    return card["set"].get("cardCount", {}).get("official")


def _to_card_info(card: dict[str, Any], language: CardLanguage, image_url: str | None) -> CardInfo:
    total = _set_size(card)
    return CardInfo(
        id=card["id"],
        language=language,
        name=card["name"],
        set_name=card["set"]["name"],
        number=f"{card['localId']}/{total}" if total else card["localId"],
        image_url=image_url,
        price=_to_price(card),
    )


def _to_price(card: dict[str, Any]) -> CardPrice | None:
    cardmarket = (card.get("pricing") or {}).get("cardmarket")
    if not cardmarket:
        return None
    return CardPrice(
        trend=cardmarket.get("trend"),
        low=cardmarket.get("low"),
        average_30_days=cardmarket.get("avg30"),
    )


def _search_word(name: str) -> str:
    """Mot le plus long du nom, accents gardes : "M Dracaufeu-EX" -> "Dracaufeu"."""
    return max(_SEPARATORS.split(name), key=len)


def _normalize(text: str) -> str:
    """ "Pikachu & Zekrom-GX" -> "pikachu et zekrom gx" : sans accents, tirets ni "&"."""
    text = unicodedata.normalize("NFKD", text.lower().replace("&", " et "))
    text = "".join(char for char in text if not unicodedata.combining(char))
    return " ".join(_SEPARATORS.split(text)).strip()


def _split_number(number: str | None) -> tuple[str | None, int | None]:
    """ "4/102" -> ("4", 102) ; "004" -> ("4", None) ; None -> (None, None)."""
    if not number:
        return None, None
    card_number, _, set_size = number.partition("/")
    return _strip_zeros(card_number), int(set_size) if set_size.strip().isdigit() else None


def _strip_zeros(card_number: str) -> str:
    """ "004" -> "4" : les numeros s'ecrivent parfois avec des zeros devant."""
    return card_number.strip().lstrip("0") or "0"
