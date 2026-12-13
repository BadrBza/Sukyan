from pydantic import Field
from pydantic.dataclasses import dataclass


@dataclass
class CardAttack:
    cost: list[str] = Field(description="Energies necessaires")
    name: str | None = None  # parfois absent des donnees TCGdex (traduction manquante)
    damage: str | None = None
    effect: str | None = None
