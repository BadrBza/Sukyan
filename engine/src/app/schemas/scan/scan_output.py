from pydantic import Field
from pydantic.dataclasses import dataclass

from app.schemas.card.card_info import CardInfo
from app.schemas.card.card_reading import CardReading


@dataclass
class ScanOutput:
    """Resultat du scan : ce qui a ete lu sur la carte, la carte trouvee, puis la reponse."""

    reading: CardReading
    answer: str
    card: CardInfo | None = Field(
        default=None,
        description="Carte trouvee par get_card (infos et prix TCGdex) ; null si introuvable.",
    )
