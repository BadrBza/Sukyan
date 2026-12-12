"""Liste des cartes a tester : quelques cartes de chaque extension de chaque bloc TCGdex."""

from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
from typing import Any

import httpx

from app.core.config import get_settings

# Pokemon Pocket : cartes numeriques, jamais vendues sur Cardmarket.
EXCLUDED_SERIES = {"tcgp"}


@dataclass(frozen=True)
class CardCase:
    series_id: str
    set_id: str
    card_id: str
    name: str
    number: str  # tel qu'imprime en bas de la carte : "107/107"

    @property
    def test_id(self) -> str:
        return f"{self.series_id}/{self.set_id}/{self.number}-{self.name}"


def load_cases() -> list[CardCase]:
    """Premiere, milieu et derniere carte officielle de chaque extension."""
    with httpx.Client(base_url=get_settings().tcgdex_api_url, timeout=30) as http:
        series_ids = [s["id"] for s in _get(http, "/series") if s["id"] not in EXCLUDED_SERIES]
        with ThreadPoolExecutor(max_workers=8) as pool:
            all_series = list(pool.map(lambda sid: _get(http, f"/series/{sid}"), series_ids))
            set_refs = [(s["id"], ref["id"]) for s in all_series for ref in s.get("sets", [])]
            sets = list(pool.map(lambda ref: _get(http, f"/sets/{ref[1]}"), set_refs))

    cases = []
    for (series_id, _), card_set in zip(set_refs, sets, strict=True):
        cases += _cases_for_set(series_id, card_set)
    return cases


def _cases_for_set(series_id: str, card_set: dict[str, Any]) -> list[CardCase]:
    official = (card_set.get("cardCount") or {}).get("official")
    cards = card_set.get("cards") or []
    if official:
        cards = cards[:official]
    if not cards:
        return []
    picked = {0: cards[0], len(cards) // 2: cards[len(cards) // 2], -1: cards[-1]}
    unique = {card["id"]: card for card in picked.values()}.values()
    return [
        CardCase(
            series_id=series_id,
            set_id=card_set["id"],
            card_id=card["id"],
            name=card["name"],
            number=f"{card['localId']}/{official}" if official else card["localId"],
        )
        for card in unique
    ]


def _get(http: httpx.Client, path: str) -> Any:
    return http.get(path).raise_for_status().json()
