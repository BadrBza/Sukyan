"""Seul endroit qui lit et ecrit la table users. La session vient du service."""

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.exceptions import UserAlreadyExists
from app.models import User


def get_by_id(session: Session, user_id: int) -> User | None:
    return session.get(User, user_id)


def get_by_email(session: Session, email: str) -> User | None:
    return session.scalar(select(User).where(User.email == email))


def get_by_username(session: Session, username: str) -> User | None:
    return session.scalar(select(User).where(User.username == username))


def add(session: Session, user: User) -> User:
    """Insere l'utilisateur (sans commit ni rollback : la transaction appartient au service).

    Leve UserAlreadyExists si PostgreSQL refuse l'email ou le pseudo (contrainte unique) :
    cas de deux inscriptions identiques au meme moment, apres les verifications du service.
    """
    session.add(user)
    try:
        session.flush()  # envoie l'INSERT maintenant, pour voir l'erreur ici
    except IntegrityError as e:
        raise UserAlreadyExists("Cet email ou ce pseudo est déjà utilisé.") from e
    return user
