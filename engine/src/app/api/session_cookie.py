"""Cookies de session : poses a la connexion, a l'inscription et au renouvellement, effaces a la
deconnexion. Les reglages (HttpOnly, SameSite=Lax, chemins, Secure) sont dans core/security.py."""

from fastapi import Response

from app.core.security import ACCESS_TOKEN_TTL, REFRESH_TOKEN_TTL, SessionTokens, auth

# Ancien cookie (un seul jeton de 7 jours) : efface a la deconnexion s'il traine encore.
_LEGACY_COOKIE = "sukyan_session"


def set_session_cookies(response: Response, tokens: SessionTokens) -> None:
    """Pose les deux cookies. Chaque cookie disparait du navigateur en meme temps que son
    jeton expire."""
    auth.set_access_cookies(tokens.access, response, max_age=int(ACCESS_TOKEN_TTL.total_seconds()))
    auth.set_refresh_cookies(
        tokens.refresh, response, max_age=int(REFRESH_TOKEN_TTL.total_seconds())
    )


def clear_session_cookies(response: Response) -> None:
    auth.unset_cookies(response)
    response.delete_cookie(_LEGACY_COOKIE, httponly=True, samesite="lax")
