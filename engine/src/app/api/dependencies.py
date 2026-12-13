"""Dependances FastAPI partagees par les routes (a utiliser avec Depends)."""

from authx.exceptions import AuthXException
from fastapi import Request

from app.core.security import auth


async def optional_refresh_jti(request: Request) -> str | None:
    """Identifiant du jeton de renouvellement (cookie) s'il est present et valide, None sinon.
    Sert a la deconnexion, qui doit marcher meme avec une session deja expiree."""
    token = await auth.get_token_from_request(request, type="refresh", optional=True)
    if token is None:
        return None
    try:
        return auth.verify_token(token, verify_csrf=False).jti
    except AuthXException:  # jeton faux ou expire : rien a revoquer
        return None
