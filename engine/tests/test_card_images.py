"""Adresse de l'image pokemontcg.io des cartes que TCGdex n'illustre pas (sans reseau)."""

import pytest

from app.core.config import get_settings
from app.repositories.card_repo import _pokemontcg_image


@pytest.mark.parametrize(
    ("card_id", "path"),
    [
        ("swsh12.5gg-GG01", "swsh12pt5gg/GG01_hires.png"),  # id different, numero avec lettres
        ("sve-001", "sve/1_hires.png"),  # numero tout en chiffres : sans les zeros devant
        ("2021swsh-3", "mcd21/3_hires.png"),
        ("tk-ex-latia-1", "tk1a/1_hires.png"),  # tiret dans l'id de l'extension
    ],
)
def test_pokemontcg_image(card_id: str, path: str) -> None:
    base = get_settings().pokemontcg_images_url.rstrip("/")
    assert _pokemontcg_image(card_id) == f"{base}/{path}"


def test_pokemontcg_image_unknown_set() -> None:
    # Extension absente de pokemontcg.io (kit du Dresseur XY) ou qui a deja ses images sur TCGdex.
    assert _pokemontcg_image("tk-xy-n-1") is None
    assert _pokemontcg_image("swsh12.5-001") is None
