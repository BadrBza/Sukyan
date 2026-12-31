from typing import Annotated

from pydantic import Field
from pydantic.dataclasses import dataclass

from app.schemas.card.card_language import CardLanguage
from app.schemas.card.card_price import CardPrice


@dataclass
class CardInfo:
    """Carte trouvee, avec ce que le resultat du scan affiche et de quoi la retrouver."""

    id: Annotated[str, Field(description='Identifiant Valo.Data, ex "15680" (portfolio)')]
    language: CardLanguage
    name: str
    set_name: str
    number: str = Field(description='Numero imprime sur la carte, ex "4/102"')
    image_url: str | None = Field(
        default=None,
        description="Image officielle (Valo.Data) ; null si le catalogue n'en a pas.",
    )
    price: CardPrice | None = None
