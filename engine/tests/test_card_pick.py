"""Choix du candidat parmi ceux de l'identification Valo.Data (sans reseau).

Les candidats reprennent des reponses reelles de /data/v1/analysis/identify (decembre 2026).
"""

from app.repositories.card_repo import _pick
from app.schemas import CardStamp


def candidate(card_id: int, name: str, number: str, edition: str, score: float) -> dict:
    return {
        "score": score,
        "card": {
            "card_id": card_id,
            "name": name,
            "printed_number": number,
            "edition": {"code": edition},
        },
    }


LUGIA = [
    candidate(15833, "Lugia", "149", "AQ", 0.95),
    candidate(17347, "Sulfura", "149", "SV", 0.65),
    candidate(1531190, "Lugia", "121", "30C", 0.55),
    candidate(1531234, "Lugia AQ", "149", "30C", 0.55),
]
CHARIZARD = [
    candidate(79652, "Charizard (Black Dot Error)", "4", "BS", 0.82),
    candidate(79325, "Charizard", "4", "BS2", 0.81),
    candidate(79721, "Charizard", "4", "BSS", 0.81),
    candidate(60709, "Charizard", "4", "CCC", 0.66),
]


def picked(candidates: list[dict], name: str, number: str | None, stamp=None) -> int | None:
    card = _pick(candidates, name, number, stamp)
    return card["card_id"] if card else None


def test_gold_star_whatever_the_star() -> None:
    rayquaza = [
        candidate(15680, "Rayquaza ☆", "107", "DX", 0.92),
        candidate(11270, "Wattouat", "107", "SVP", 0.65),
    ]
    for read in (
        "Rayquaza star",
        "Rayquaza ⭐️",
        "Rayquaza 🌟",
        "Rayquaza ⟡",
        "Rayquaza ≛",
        "Rayquaza",
    ):
        assert picked(rayquaza, read, "107/107") == 15680


def test_star_missing_from_catalogue_name() -> None:
    # Pyroli ☆ est nomme "Pyroli" chez Valo.Data : l'etoile lue ne doit pas l'exclure.
    assert picked([candidate(15968, "Pyroli", "100", "PK", 0.8)], "Pyroli ☆", "100/101") == 15968


def test_reprint_with_stamp() -> None:
    assert picked(LUGIA, "Lugia", "149/147", CardStamp.YEARS_30) == 1531234
    # Tampon lu "25" au lieu de "30" : la reedition 30 ans passe quand meme avant l'original.
    assert picked(LUGIA, "Lugia", "149/147", CardStamp.YEARS_25) == 1531234


def test_original_without_stamp() -> None:
    assert picked(LUGIA, "Lugia", "149/147") == 15833


def test_prefers_name_without_annotation() -> None:
    assert picked(CHARIZARD, "Charizard", "4/102") in {79325, 79721}
    assert picked(CHARIZARD, "Charizard", "4/102", CardStamp.YEARS_25) == 60709


def test_wrong_number_or_name() -> None:
    assert picked(LUGIA, "Lugia", "150/147") is None
    assert picked(LUGIA, "Mewtwo", "149/147") is None
    assert picked(LUGIA, "Lugia", None) == 15833  # sans numero : le nom suffit


def test_exact_name_first_without_number() -> None:
    # Relance sans numero : "Lugia" (30 ans, tampon lu) avant "Lugia ex", meme mieux note.
    lugias = [candidate(54798, "Lugia ex", "82", "PRE", 0.6), *LUGIA]
    assert picked(lugias, "Lugia", None, CardStamp.YEARS_30) in {1531190, 1531234}
    assert picked(lugias, "Lugia", None) == 15833


def test_nidoran_symbols_kept() -> None:
    nidorans = [
        candidate(1, "Nidoran♀", "55", "BS", 0.9),
        candidate(2, "Nidoran♂", "55", "JU", 0.9),
    ]
    assert picked(nidorans, "Nidoran♂", "55/64") == 2


def test_catalogue_number_with_total() -> None:
    # Collection Classique 30 ans en anglais : numero enregistre "149/147", barre comprise.
    lugias = [
        candidate(78166, "Lugia", "149", "AQ", 0.95),
        candidate(1433146, "Lugia", "149/147", "30C", 0.95),
    ]
    assert picked(lugias, "Lugia", "149/147", CardStamp.YEARS_30) == 1433146
    assert picked(lugias, "Lugia", "149/147") == 78166
