from datetime import datetime
from typing import Annotated

from pydantic import Field
from pydantic.dataclasses import dataclass

from app.schemas.card.card_condition import CardCondition
from app.schemas.card.card_language import CardLanguage


@dataclass
class PortfolioCardRead:
    """Carte du portfolio telle que l'API la renvoie : infos et prix du jour de l'ajout."""

    id: Annotated[int, Field(description="Identifiant de l'entree (sert a la retirer).")]
    card_id: Annotated[str, Field(description="Identifiant Valo.Data de la carte.")]
    language: CardLanguage
    name: str
    set_name: str
    number: str
    image_url: str | None
    condition: CardCondition
    price_trend: Annotated[
        float | None, Field(description="Prix tendance Cardmarket le jour de l'ajout.")
    ]
    estimated_price: Annotated[
        float | None,
        Field(description="Prix estime pour l'etat le jour de l'ajout (tendance x coefficient)."),
    ]
    added_at: datetime
