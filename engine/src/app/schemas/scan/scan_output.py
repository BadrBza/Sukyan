from pydantic import Field
from pydantic.dataclasses import dataclass

from app.schemas.card.card_info import CardInfo


@dataclass
class ScanOutput:
    """Resultat du scan : la reponse de l'agent et la carte trouvee."""

    answer: str
    card: CardInfo | None = Field(
        default=None,
        description="Carte trouvee par get_card (infos et prix TCGdex) ; null si introuvable.",
    )
