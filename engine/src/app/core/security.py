"""Mots de passe (hachage Argon2, via pwdlib) et jetons de session (JWT en cookies, via AuthX).

Deux jetons, chacun dans un cookie HttpOnly (le JavaScript de la page ne peut pas les lire) :
- jeton d'acces : court (AUTH_ACCESS_TOKEN_MINUTES), envoye a chaque requete ;
- jeton de renouvellement : long (AUTH_REFRESH_TOKEN_DAYS), envoye seulement aux routes
  /api/v1/auth, a usage unique (rotation et detection du vol : services/auth_service.py).
"""

from dataclasses import dataclass
from datetime import timedelta
from functools import lru_cache

from authx import AuthX, AuthXConfig
from pwdlib import PasswordHash

from app.core.config import get_settings

# Reglages recommandes par pwdlib (Argon2id) ; le hachage contient son propre sel.
_password_hash = PasswordHash.recommended()

ACCESS_COOKIE = "sukyan_access"
REFRESH_COOKIE = "sukyan_refresh"
# Le jeton de renouvellement n'est envoye qu'a /auth/refresh et /auth/logout : il ne voyage
# pas avec les autres requetes.
REFRESH_COOKIE_PATH = "/api/v1/auth"

# Durees de vie des jetons (et de leurs cookies), lues une fois dans les reglages.
ACCESS_TOKEN_TTL = timedelta(minutes=get_settings().auth_access_token_minutes)
REFRESH_TOKEN_TTL = timedelta(days=get_settings().auth_refresh_token_days)


@dataclass(frozen=True)
class SessionTokens:
    """Les deux jetons d'une session, poses en cookies par la couche api."""

    access: str
    refresh: str


def hash_password(password: str) -> str:
    """Hache un mot de passe pour le stocker : "$argon2id$..."."""
    return _password_hash.hash(password)


def verify_password(password: str, hashed_password: str) -> bool:
    """Vrai si le mot de passe correspond au hachage stocke."""
    return _password_hash.verify(password, hashed_password)


@lru_cache
def dummy_password_hash() -> str:
    """Hachage d'un mot de passe bidon. A la connexion avec un email inconnu, on le verifie
    quand meme : la reponse prend le meme temps, et ne revele pas si l'email existe."""
    return hash_password("mot-de-passe-qui-ne-sert-a-rien")


def _auth_config() -> AuthXConfig:
    settings = get_settings()
    return AuthXConfig(
        JWT_SECRET_KEY=settings.auth_secret_key.get_secret_value(),
        JWT_ALGORITHM="HS256",
        JWT_ACCESS_TOKEN_EXPIRES=ACCESS_TOKEN_TTL,
        JWT_REFRESH_TOKEN_EXPIRES=REFRESH_TOKEN_TTL,
        JWT_TOKEN_LOCATION=["cookies"],
        JWT_ACCESS_COOKIE_NAME=ACCESS_COOKIE,
        JWT_ACCESS_COOKIE_PATH="/",
        JWT_REFRESH_COOKIE_NAME=REFRESH_COOKIE,
        JWT_REFRESH_COOKIE_PATH=REFRESH_COOKIE_PATH,
        JWT_COOKIE_HTTP_ONLY=True,
        JWT_COOKIE_SAMESITE="lax",
        JWT_COOKIE_SECURE=settings.auth_cookie_secure,
        # Pas de jeton CSRF en plus : SameSite=Lax empeche deja un autre site d'envoyer nos
        # cookies avec un POST, et l'API n'accepte que du JSON ou des formulaires du front.
        JWT_COOKIE_CSRF_PROTECT=False,
    )


# Pose et efface les cookies, et fournit les dependances FastAPI qui exigent un jeton valide
# (signature, type, expiration) : auth.access_token_required, etc.
auth = AuthX(config=_auth_config())


def create_session_tokens(user_id: int, refresh_jti: str) -> SessionTokens:
    """Signe un jeton d'acces et un jeton de renouvellement pour ce compte.

    refresh_jti identifie le jeton de renouvellement : c'est lui que la base enregistre.
    """
    uid = str(user_id)
    return SessionTokens(
        access=auth.create_access_token(uid=uid),
        refresh=auth.create_refresh_token(uid=uid, data={"jti": refresh_jti}),
    )
