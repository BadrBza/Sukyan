"""Seul endroit qui lit et ecrit la table refresh_tokens. La session vient du service."""

from datetime import datetime

from sqlalchemy import delete, select, update
from sqlalchemy.orm import Session

from app.models import RefreshToken


def add(
    session: Session, *, jti: str, family_id: str, user_id: int, expires_at: datetime
) -> RefreshToken:
    """Enregistre un jeton qui vient d'etre delivre (sans commit : c'est au service)."""
    token = RefreshToken(jti=jti, family_id=family_id, user_id=user_id, expires_at=expires_at)
    session.add(token)
    session.flush()
    return token


def get_by_jti(session: Session, jti: str) -> RefreshToken | None:
    # with_for_update : deux renouvellements simultanes du meme jeton ne peuvent pas le
    # consommer tous les deux (le second attend le commit du premier, puis le voit utilise).
    return session.scalar(select(RefreshToken).where(RefreshToken.jti == jti).with_for_update())


def mark_used(token: RefreshToken, at: datetime) -> None:
    token.used_at = at


def revoke_family(session: Session, family_id: str, at: datetime) -> None:
    """Revoque tous les jetons encore actifs de la famille (une connexion entiere)."""
    session.execute(
        update(RefreshToken)
        .where(RefreshToken.family_id == family_id, RefreshToken.revoked_at.is_(None))
        .values(revoked_at=at)
    )


def delete_expired(session: Session, user_id: int, now: datetime) -> None:
    """Supprime les jetons expires du compte. Ils ne servent plus, meme a detecter un vol :
    AuthX refuse un jeton expire avant qu'il n'arrive jusqu'a la base."""
    session.execute(
        delete(RefreshToken).where(RefreshToken.user_id == user_id, RefreshToken.expires_at < now)
    )
