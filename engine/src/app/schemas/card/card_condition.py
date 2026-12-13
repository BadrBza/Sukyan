from enum import StrEnum


class CardCondition(StrEnum):
    """Etat d'une carte, echelle Cardmarket (du meilleur au pire)."""

    MT = "MT"  # Mint
    NM = "NM"  # Near Mint
    EX = "EX"  # Excellent
    GD = "GD"  # Good
    LP = "LP"  # Light Played
    PL = "PL"  # Played
    PO = "PO"  # Poor
