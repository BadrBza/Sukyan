"""Connexion, renouvellement des jetons (rotation, detection du vol) et deconnexion.

Chaque connexion ouvre une "famille" de jetons de renouvellement. Un jeton ne sert qu'une fois :
le renouvellement le consomme et en delivre un nouveau dans la meme famille. Si un jeton deja
consomme revient, deux personnes l'ont (l'utilisateur et un voleur) : toute la famille est
revoquee, les deux sont deconnectes, et seul celui qui connait le mot de passe peut revenir.
"""

import logging
import uuid
from datetime import UTC, datetime, timedelta

from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.core.exceptions import InvalidCredentials, NotAuthenticated
from app.core.security import (
    REFRESH_TOKEN_TTL,
    SessionTokens,
    create_session_tokens,
    dummy_password_hash,
    verify_password,
)
from app.repositories import refresh_token_repo, user_repo
from app.schemas import LoginInput, UserRead
from app.services.user_service import to_user_read

logger = logging.getLogger(__name__)

# Deux onglets qui renouvellent au meme moment envoient le meme jeton : le second arrive juste
# apres que le premier l'a consomme. En deca de ce delai, ce n'est pas un vol : le navigateur a
# deja recu les nouveaux cookies grace au premier onglet.
REUSE_GRACE = timedelta(seconds=10)


def login(data: LoginInput) -> tuple[UserRead, SessionTokens]:
    """Verifie email et mot de passe ; renvoie le compte et ses jetons de session.

    Leve InvalidCredentials, avec le meme message, que l'email soit inconnu ou le mot de passe
    faux : on ne revele pas quels emails ont un compte.
    """
    password = data.password.get_secret_value()
    with SessionLocal() as session:
        user = user_repo.get_by_email(session, data.email)
        # Email inconnu : on verifie quand meme un hachage (bidon), pour le meme temps de reponse.
        hashed_password = user.hashed_password if user else dummy_password_hash()
        if not verify_password(password, hashed_password) or user is None:
            raise InvalidCredentials("Email ou mot de passe incorrect.")
        user_read = to_user_read(user)
    return user_read, start_session(user_read.id)


def start_session(user_id: int) -> SessionTokens:
    """Ouvre une nouvelle famille de jetons (connexion, ou inscription : on est connecte
    directement). Supprime au passage les jetons expires du compte."""
    with SessionLocal() as session:
        refresh_token_repo.delete_expired(session, user_id, datetime.now(UTC))
        tokens = _issue_tokens(session, user_id, family_id=uuid.uuid4().hex)
        session.commit()
    return tokens


def refresh(jti: str | None, user_id: str) -> SessionTokens | None:
    """Consomme un jeton de renouvellement (deja verifie par AuthX : signature, type,
    expiration) et delivre la paire suivante.

    Renvoie None si le jeton vient d'etre consomme par un autre onglet (rien a faire, le
    navigateur a deja les nouveaux cookies). Leve NotAuthenticated si le jeton est inconnu ou
    revoque, ou s'il est rejoue plus tard (vol suppose : toute la famille est revoquee).
    """
    now = datetime.now(UTC)
    with SessionLocal() as session:
        token = refresh_token_repo.get_by_jti(session, jti) if jti else None
        if token is None or token.revoked_at is not None or str(token.user_id) != user_id:
            raise NotAuthenticated()
        if token.used_at is not None:
            if now - _aware(token.used_at) <= REUSE_GRACE:
                return None
            refresh_token_repo.revoke_family(session, token.family_id, now)
            session.commit()
            logger.warning(
                "Jeton de renouvellement rejoue (compte %s) : session revoquee.", token.user_id
            )
            raise NotAuthenticated()
        refresh_token_repo.mark_used(token, now)
        tokens = _issue_tokens(session, token.user_id, family_id=token.family_id)
        session.commit()
    return tokens


def logout(jti: str | None) -> None:
    """Revoque la famille du jeton de renouvellement : ni lui ni ses successeurs ne
    serviront plus. Rien a faire si le jeton est absent ou inconnu."""
    if not jti:
        return
    with SessionLocal() as session:
        token = refresh_token_repo.get_by_jti(session, jti)
        if token is not None:
            refresh_token_repo.revoke_family(session, token.family_id, datetime.now(UTC))
            session.commit()


def current_user(user_id: str) -> UserRead:
    """Compte connecte, d'apres l'id lu dans le jeton d'acces (deja verifie par AuthX).

    Leve NotAuthenticated si le compte n'existe plus.
    """
    with SessionLocal() as session:
        user = user_repo.get_by_id(session, int(user_id)) if user_id.isdigit() else None
        if user is None:
            raise NotAuthenticated()
        return to_user_read(user)


def _issue_tokens(session: Session, user_id: int, family_id: str) -> SessionTokens:
    """Cree un jeton d'acces et un jeton de renouvellement, et enregistre ce dernier."""
    jti = uuid.uuid4().hex
    refresh_token_repo.add(
        session,
        jti=jti,
        family_id=family_id,
        user_id=user_id,
        expires_at=datetime.now(UTC) + REFRESH_TOKEN_TTL,
    )
    return create_session_tokens(user_id, jti)


def _aware(moment: datetime) -> datetime:
    """Date avec fuseau (PostgreSQL en renvoie ; SQLite, utilise pour les tests, non)."""
    return moment if moment.tzinfo else moment.replace(tzinfo=UTC)
