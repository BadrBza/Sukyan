from enum import StrEnum


class CardStamp(StrEnum):
    """Tampon anniversaire imprime sur la carte : tete de Pikachu avec "25" ou "30" sur les joues.

    Les extensions anniversaire reeditent d'anciennes cartes avec leur numero d'origine : sans le
    tampon, une reedition se confond avec la carte d'origine (et son prix).
    """

    YEARS_25 = "25"  # 25 ans (2021)
    YEARS_30 = "30"  # 30 ans (2026)
