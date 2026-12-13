from pydantic import Field
from pydantic.dataclasses import dataclass

from app.schemas.card.card_condition import CardCondition


@dataclass
class CardPrice:
    """Prix Cardmarket en euros (guide des prix, tous etats confondus)."""

    trend: float | None
    average: float | None
    low: float | None
    average_7_days: float | None
    average_30_days: float | None
    updated: str | None
    condition: CardCondition | None = None
    estimated_for_condition: float | None = Field(
        default=None,
        description="Estimation : prix tendance x coefficient de l'etat, pas un prix Cardmarket",
    )
    currency: str = "EUR"
