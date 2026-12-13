from typing import Literal

from pydantic import Field
from pydantic.dataclasses import dataclass

from app.schemas.card.card_condition import CardCondition


# Ce que le modele lit sur la photo. Les descriptions lui disent ou regarder sur la carte.
@dataclass
class CardReading:
    """Texte lu sur la photo d'une carte Pokemon, recopie tel qu'imprime."""

    name: str | None = Field(
        description="EN HAUT de la carte : nom imprime, recopie lettre par lettre en francais "
        'comme sur la carte (ex "Mewtwo-ex de la Team Rocket"), JAMAIS traduit en anglais. '
        "Avec sa mention s'il y en a une (ex, V, VMAX, GX, obscur...). Pour une carte Dresseur "
        "ou Energie, son nom. null si illisible ou si ce n'est pas une carte Pokemon."
    )
    card_type: Literal["pokemon", "dresseur", "energie"] | None = Field(
        description="EN HAUT de la carte : type de carte (un Pokemon a ses PV en haut a droite)."
    )
    number: str | None = Field(
        description='EN BAS de la carte : numero imprime, ex "4/102" ou "033/198". '
        "null si illisible."
    )
    set_code: str | None = Field(
        description='EN BAS de la carte : code d\'extension imprime pres du numero, ex "SVI". '
        "null s'il n'y en a pas (anciennes cartes)."
    )
    condition: CardCondition = Field(
        description="Etat estime d'apres la photo (coins, bords, rayures), echelle Cardmarket."
    )
