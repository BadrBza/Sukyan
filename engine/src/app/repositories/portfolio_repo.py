"""Seul endroit qui lit et ecrit la table portfolio_cards. La session vient du service."""

from collections.abc import Sequence

from sqlalchemy import delete, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.exceptions import NotAuthenticated
from app.models import PortfolioCard


def add(session: Session, card: PortfolioCard) -> PortfolioCard:
    """Insere la carte (sans commit : c'est au service).

    Leve NotAuthenticated si le compte n'existe plus (cle etrangere refusee) : son jeton
    d'acces etait encore valide, mais le compte a ete supprime entre-temps.
    """
    session.add(card)
    try:
        session.flush()  # envoie l'INSERT maintenant, pour voir l'erreur ici
    except IntegrityError as e:
        raise NotAuthenticated() from e
    return card


def list_by_user(session: Session, user_id: int) -> Sequence[PortfolioCard]:
    """Cartes du compte, de la plus recemment ajoutee a la plus ancienne."""
    return session.scalars(
        select(PortfolioCard)
        .where(PortfolioCard.user_id == user_id)
        .order_by(PortfolioCard.added_at.desc(), PortfolioCard.id.desc())
    ).all()


def delete_card(session: Session, user_id: int, entry_id: int) -> bool:
    """Retire une entree du portfolio, seulement si elle appartient a ce compte. Vrai si une
    ligne a ete supprimee."""
    result = session.execute(
        delete(PortfolioCard).where(PortfolioCard.id == entry_id, PortfolioCard.user_id == user_id)
    )
    return result.rowcount > 0
