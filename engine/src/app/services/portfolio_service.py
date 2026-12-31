"""Portfolio d'un compte : les cartes qu'il a ajoutees apres un scan."""

from app.core.database import SessionLocal
from app.core.exceptions import CardNotFound, PortfolioCardNotFound
from app.models import PortfolioCard
from app.repositories import portfolio_repo
from app.schemas import (
    CardCondition,
    CardLanguage,
    PortfolioCardCreate,
    PortfolioCardRead,
    PortfolioRead,
)
from app.services import card_service


def get_portfolio(user_id: int) -> PortfolioRead:
    """Cartes du compte (la plus recente d'abord) et leur valeur totale estimee."""
    with SessionLocal() as session:
        cards = [_to_read(card) for card in portfolio_repo.list_by_user(session, user_id)]
    total = sum(card.estimated_price or 0 for card in cards)
    return PortfolioRead(cards=cards, total_value=round(total, 2))


def add_card(user_id: int, data: PortfolioCardCreate) -> PortfolioCardRead:
    """Ajoute une carte au portfolio. Ses infos et son prix sont relus sur Valo.Data (le front
    n'envoie que de quoi la retrouver), puis gardes tels quels.

    Leve CardNotFound si Valo.Data ne connait pas la carte, CardSourceUnavailable s'il est
    injoignable, NotAuthenticated si le compte n'existe plus.
    """
    card = card_service.get_card(data.card_id, data.language, data.condition)
    if card is None:
        raise CardNotFound("Cette carte est introuvable.")

    with SessionLocal() as session:
        entry = PortfolioCard(
            user_id=user_id,
            card_id=card.id,
            language=card.language,
            name=card.name,
            set_name=card.set_name,
            number=card.number,
            image_url=card.image_url,
            condition=data.condition,
            price_trend=card.price.trend if card.price else None,
            estimated_price=card.price.estimated_for_condition if card.price else None,
        )
        portfolio_repo.add(session, entry)
        session.commit()
        session.refresh(entry)  # relit added_at, rempli par PostgreSQL
        return _to_read(entry)


def remove_card(user_id: int, entry_id: int) -> None:
    """Retire une carte du portfolio.

    Leve PortfolioCardNotFound si l'entree n'existe pas ou appartient a un autre compte (meme
    erreur : on ne revele pas les entrees des autres).
    """
    with SessionLocal() as session:
        if not portfolio_repo.delete_card(session, user_id, entry_id):
            raise PortfolioCardNotFound("Cette carte n'est pas dans ton portfolio.")
        session.commit()


def _to_read(card: PortfolioCard) -> PortfolioCardRead:
    return PortfolioCardRead(
        id=card.id,
        card_id=card.card_id,
        language=CardLanguage(card.language),
        name=card.name,
        set_name=card.set_name,
        number=card.number,
        image_url=card.image_url,
        condition=CardCondition(card.condition),
        price_trend=card.price_trend,
        estimated_price=card.estimated_price,
        added_at=card.added_at,
    )
