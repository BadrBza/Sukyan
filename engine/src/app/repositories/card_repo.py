"""Seul endroit qui appelle l'API TCGdex (cartes Pokemon dans leur langue + prix Cardmarket).

C'est aussi le seul fichier qui connait le format JSON de TCGdex : il le traduit en CardInfo.
"""

import re
import time
import unicodedata
from typing import Any

import httpx

from app.core.config import get_settings
from app.core.exceptions import CardSourceUnavailable
from app.schemas import CardInfo, CardLanguage, CardPrice

MAX_CARDS = 5
_SEPARATORS = re.compile(r"[\s\-&'’]+")  # espaces, tirets, "&" et apostrophes


def find_cards(name: str, number: str | None, language: CardLanguage) -> list[CardInfo]:
    """Cherche des cartes par nom et, si donne, par numero imprime ("4/102" ou "4").

    La recherche se fait dans la langue de la carte : le nom doit etre ecrit dans cette langue
    ("リザードンex" en japonais). Une carte japonaise a les prix de sa fiche Cardmarket japonaise.

    Renvoie 5 cartes au plus, avec leurs prix du marche (sans estimation selon l'etat).
    Leve CardSourceUnavailable si TCGdex est injoignable ou repond en erreur.
    """
    try:
        cards = _fetch_cards(name, number, language)
    except httpx.HTTPError as e:
        raise CardSourceUnavailable(f"TCGdex indisponible : {e}") from e
    return [_to_card_info(card) for card in cards]


def _fetch_cards(name: str, number: str | None, language: CardLanguage) -> list[dict[str, Any]]:
    """Detail TCGdex brut des cartes trouvees (5 au plus)."""
    card_number, set_size = _split_number(number)

    with httpx.Client(base_url=get_settings().tcgdex_api_url.rstrip("/"), timeout=10) as http:
        # TCGdex compare le nom au caractere pres ("Pikachu ex" ne trouve pas "Pikachu-ex") :
        # on cherche large avec un seul mot, puis on compare les noms normalises ici.
        word = _search_word(name)
        step = time.perf_counter()
        results = _get(http, f"/{language}/cards", name=word)
        print(
            f'[tcgdex] recherche "{word}" ({language}) : '
            f"{time.perf_counter() - step:.2f} s, {len(results)} resultats"
        )
        results = [c for c in results if _normalize(name) in _normalize(c["name"])]
        if card_number:
            # Filtre fait ici : celui de TCGdex n'est pas exact ("4" trouve aussi 14 et 40).
            results = [c for c in results if _strip_zeros(c["localId"]) == card_number]
        step = time.perf_counter()
        cards = [_get(http, f"/{language}/cards/{c['id']}") for c in results[:MAX_CARDS]]
        print(f"[tcgdex] detail de {len(cards)} carte(s) : {time.perf_counter() - step:.2f} s")

        if set_size:
            cards = [c for c in cards if c["set"].get("cardCount", {}).get("official") == set_size]
        if language == CardLanguage.FR:
            for card in cards:
                card["image"] = card.get("image") or _english_image(http, card["id"])
    return cards


def _english_image(http: httpx.Client, card_id: str) -> str | None:
    """Image anglaise d'une carte francaise qui n'a pas la sienne (17 % des cartes FR) : les deux
    langues partagent les memes identifiants ("swsh7-215"). None si la carte n'existe pas en
    anglais ou n'y a pas d'image non plus."""
    response = http.get(f"/en/cards/{card_id}")
    if response.status_code == httpx.codes.NOT_FOUND:
        return None
    return response.raise_for_status().json().get("image")


def _get(http: httpx.Client, path: str, **params: str) -> Any:
    """GET sur TCGdex qui renvoie le JSON, ou leve une erreur si la reponse n'est pas 2xx."""
    return http.get(path, params=params).raise_for_status().json()


def _to_card_info(card: dict[str, Any]) -> CardInfo:
    card_set = card["set"]
    total = card_set.get("cardCount", {}).get("official")
    return CardInfo(
        name=card["name"],
        set_name=card_set["name"],
        number=f"{card['localId']}/{total}" if total else card["localId"],
        image_url=f"{card['image']}/high.webp" if card.get("image") else None,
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
