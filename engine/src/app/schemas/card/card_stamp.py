from enum import StrEnum


class CardStamp(StrEnum):
    """Tampon anniversaire imprime sur la carte : tete de Pikachu avec un chiffre sur chaque joue
    ("2" "5" ou "3" "0"), souvent sur le bord gauche, a cheval sur le bas de l'illustration.

    Les extensions anniversaire reeditent d'anciennes cartes avec leur numero d'origine : sans le
    tampon, une reedition se confond avec la carte d'origine (et son prix).
    """

    YEARS_25 = "25"  # 25 ans (2021)
    YEARS_30 = "30"  # 30 ans (2026)
