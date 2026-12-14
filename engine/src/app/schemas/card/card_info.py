from pydantic import Field
from pydantic.dataclasses import dataclass

from app.schemas.card.card_price import CardPrice


@dataclass
class CardInfo:
    """Carte trouvee, avec seulement ce que le resultat du scan affiche."""

    name: str
    set_name: str
    number: str = Field(description='Numero imprime sur la carte, ex "4/102"')
    price: CardPrice | None = None
