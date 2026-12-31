from pydantic import BaseModel, ConfigDict, Field

from app.schemas.card.card_condition import CardCondition
from app.schemas.card.card_language import CardLanguage


class PortfolioCardCreate(BaseModel):
    """Carte a ajouter au portfolio (JSON), d'apres le resultat d'un scan.

    Seulement de quoi la retrouver : le backend relit la carte et son prix sur Valo.Data, il ne
    croit pas des infos envoyees par le front.
    """

    model_config = ConfigDict(str_strip_whitespace=True)

    card_id: str = Field(
        min_length=1,
        max_length=64,
        # Lettres, chiffres, "_", ".", "+" et "-" : l'id finit dans l'URL de Valo.Data.
        pattern=r"^[\w.+-]+$",
        description='Identifiant Valo.Data de la carte (CardInfo.id), ex "15680".',
    )
    language: CardLanguage
    condition: CardCondition
