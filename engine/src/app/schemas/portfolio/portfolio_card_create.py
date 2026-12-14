from pydantic import BaseModel, ConfigDict, Field

from app.schemas.card.card_condition import CardCondition
from app.schemas.card.card_language import CardLanguage


class PortfolioCardCreate(BaseModel):
    """Carte a ajouter au portfolio (JSON), d'apres le resultat d'un scan.

    Seulement de quoi la retrouver : le backend relit la carte et son prix sur TCGdex, il ne
    croit pas des infos envoyees par le front.
    """

    model_config = ConfigDict(str_strip_whitespace=True)

    card_id: str = Field(
        min_length=1,
        max_length=64,
        # Lettres, chiffres, "_", ".", "+" et "-" : l'id finit dans l'URL de TCGdex.
        pattern=r"^[\w.+-]+$",
        description='Identifiant TCGdex de la carte (CardInfo.id), ex "cel25cc-CC002".',
    )
    language: CardLanguage
    condition: CardCondition
