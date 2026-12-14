from pydantic import Field
from pydantic.dataclasses import dataclass

from app.schemas.portfolio.portfolio_card_read import PortfolioCardRead


@dataclass
class PortfolioRead:
    """Portfolio d'un compte : ses cartes (la plus recente d'abord) et leur valeur totale."""

    cards: list[PortfolioCardRead]
    total_value: float = Field(
        description="Somme des prix estimes connus, en euros (une carte sans prix compte 0)."
    )
