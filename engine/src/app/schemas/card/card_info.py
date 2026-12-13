from pydantic import Field
from pydantic.dataclasses import dataclass

from app.schemas.card.card_attack import CardAttack
from app.schemas.card.card_price import CardPrice


@dataclass
class CardInfo:
    id: str
    name: str
    set_name: str
    number: str = Field(description='Numero imprime sur la carte, ex "4/102"')
    hp: int | None = None
    types: list[str] = Field(default_factory=list)
    stage: str | None = None
    evolves_from: str | None = None
    attacks: list[CardAttack] = Field(default_factory=list)
    weaknesses: list[str] = Field(default_factory=list)
    illustrator: str | None = None
    image_url: str | None = None
    price: CardPrice | None = None
