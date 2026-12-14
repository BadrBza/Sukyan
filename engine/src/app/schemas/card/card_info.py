from pydantic import Field
from pydantic.dataclasses import dataclass

from app.schemas.card.card_price import CardPrice


@dataclass
class CardInfo:
    """Carte trouvee, avec seulement ce que le resultat du scan affiche."""

    name: str
    set_name: str
    number: str = Field(description='Numero imprime sur la carte, ex "4/102"')
    image_url: str | None = Field(
        default=None,
        description="Image officielle (TCGdex), en anglais si la carte francaise n'en a pas ; "
        "null si aucune.",
    )
    price: CardPrice | None = None
