"""Seul endroit qui appelle l'API TCGdex (cartes Pokemon + prix Cardmarket).

C'est aussi le seul fichier qui connait le format JSON de TCGdex : il le traduit en CardInfo.
"""

import re
import unicodedata
from typing import Any

import httpx

from app.core.config import get_settings
from app.core.exceptions import CardSourceUnavailable
from app.schemas import CardAttack, CardInfo, CardPrice

MAX_CARDS = 5
_SEPARATORS = re.compile(r"[\s\-&'’]+")  # espaces, tirets, "&" et apostrophes


def find_cards(name: str, number: str | None = None) -> list[CardInfo]:
    """Cherche des cartes par nom et, si donne, par numero imprime ("4/102" ou "4").

    Renvoie 5 cartes au plus, avec leurs prix du marche (sans estimation selon l'etat).
    Leve CardSourceUnavailable si TCGdex est injoignable ou repond en erreur.
    """
    try:
        cards = _fetch_cards(name, number)
    except httpx.HTTPError as e:
        raise CardSourceUnavailable(f"TCGdex indisponible : {e}") from e
    return [_to_card_info(card) for card in cards]


def _fetch_cards(name: str, number: str | None) -> list[dict[str, Any]]:
    """Detail TCGdex brut des cartes trouvees (5 au plus)."""
    card_number, set_size = _split_number(number)

    with httpx.Client(base_url=get_settings().tcgdex_api_url, timeout=10) as http:
        # TCGdex compare le nom au caractere pres ("Pikachu ex" ne trouve pas "Pikachu-ex") :
        # on cherche large avec un seul mot, puis on compare les noms normalises ici.
        results = _get(http, "/cards", name=_search_word(name))
        results = [c for c in results if _normalize(name) in _normalize(c["name"])]
        if card_number:
            # Filtre fait ici : celui de TCGdex n'est pas exact ("4" trouve aussi 14 et 40).
            results = [c for c in results if _strip_zeros(c["localId"]) == card_number]
        cards = [_get(http, f"/cards/{c['id']}") for c in results[:MAX_CARDS]]

    if set_size:
        cards = [c for c in cards if c["set"].get("cardCount", {}).get("official") == set_size]
    return cards


def _get(http: httpx.Client, path: str, **params: str) -> Any:
    """GET sur TCGdex qui renvoie le JSON, ou leve une erreur si la reponse n'est pas 2xx."""
    return http.get(path, params=params).raise_for_status().json()


def _to_card_info(card: dict[str, Any]) -> CardInfo:
    card_set = card["set"]
    total = card_set.get("cardCount", {}).get("official")
    return CardInfo(
        id=card["id"],
        name=card["name"],
        set_name=card_set["name"],
        number=f"{card['localId']}/{total}" if total else card["localId"],
        hp=card.get("hp"),
        types=card.get("types", []),
        stage=card.get("stage"),
        evolves_from=card.get("evolveFrom"),
        attacks=[
            CardAttack(
                cost=attack.get("cost", []),
                name=attack.get("name"),
                damage=str(attack["damage"]) if attack.get("damage") is not None else None,
                effect=attack.get("effect"),
            )
            for attack in card.get("attacks", [])
        ],
        weaknesses=[
            f"{w['type']} {w.get('value', '')}".strip() for w in card.get("weaknesses", [])
        ],
        illustrator=card.get("illustrator"),
        image_url=f"{card['image']}/high.webp" if card.get("image") else None,
        price=_to_price(card),
    )


def _to_price(card: dict[str, Any]) -> CardPrice | None:
    cardmarket = (card.get("pricing") or {}).get("cardmarket")
    if not cardmarket:
        return None
    return CardPrice(
        trend=cardmarket.get("trend"),
        average=cardmarket.get("avg"),
        low=cardmarket.get("low"),
        average_7_days=cardmarket.get("avg7"),
        average_30_days=cardmarket.get("avg30"),
        updated=cardmarket.get("updated"),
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
