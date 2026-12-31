from typing import Annotated

from fastapi import APIRouter, Depends, status

from app.api.dependencies import current_user_id
from app.schemas import PortfolioCardCreate, PortfolioCardRead, PortfolioRead
from app.services import portfolio_service

# Portfolio du compte connecte : toutes les routes exigent un jeton d'acces (401 sinon).
router = APIRouter(prefix="/portfolio", tags=["portfolio"])

UserId = Annotated[int, Depends(current_user_id)]


@router.get("", response_model=PortfolioRead, status_code=status.HTTP_200_OK)
def get_portfolio(user_id: UserId) -> PortfolioRead:
    return portfolio_service.get_portfolio(user_id)


@router.post("/cards", response_model=PortfolioCardRead, status_code=status.HTTP_201_CREATED)
def add_card(data: PortfolioCardCreate, user_id: UserId) -> PortfolioCardRead:
    """Ajoute une carte scannee ; 404 si Valo.Data ne la connait pas, 503 s'il est
    injoignable."""
    return portfolio_service.add_card(user_id, data)


@router.delete("/cards/{entry_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_card(entry_id: int, user_id: UserId) -> None:
    """Retire une carte ; 404 si elle n'est pas dans le portfolio de ce compte."""
    portfolio_service.remove_card(user_id, entry_id)
