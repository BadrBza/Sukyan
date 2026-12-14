"""Dependances FastAPI partagees par les routes (a utiliser avec Depends)."""

from typing import Annotated

from authx import TokenPayload
from authx.exceptions import AuthXException
from fastapi import Depends, Request

from app.core.security import auth


def current_user_id(
    payload: Annotated[TokenPayload, Depends(auth.access_token_required)],
) -> int:
    """Id du compte connecte, lu dans le jeton d'acces (cookie) ; 401 sans jeton valide, et le
    front renouvelle alors ses jetons avant de reessayer."""
    return int(payload.sub)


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
