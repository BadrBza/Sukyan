"""Recherche de cartes sur quelques cartes de chaque extension TCGdex (hors Pokemon Pocket).

Simule une lecture parfaite de la photo : le nom et le numero sont ceux de TCGdex. Le test
echoue si la carte n'est pas retrouvee. Un prix absent est seulement liste a la fin.
"""

import pytest
from tcgdex_cases import CardCase

from app.services.card_service import search_cards

pytestmark = pytest.mark.tcgdex


def test_card_found(card_case: CardCase, missing_prices: list[CardCase]) -> None:
    cards = search_cards(card_case.name, card_case.number)

    found = next((card for card in cards if card.id == card_case.card_id), None)
    assert found is not None, (
        f'"{card_case.name}" {card_case.number} : attendu {card_case.card_id}, '
        f"trouve {[card.id for card in cards]}"
    )
    if found.price is None or found.price.trend is None:
        missing_prices.append(card_case)
