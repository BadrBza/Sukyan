from typing import Annotated

from authx import TokenPayload
from fastapi import APIRouter, Depends, Response, status
from fastapi.responses import JSONResponse

from app.api.dependencies import optional_refresh_jti
from app.api.rate_limits import login_limit, refresh_limit
from app.api.session_cookie import clear_session_cookies, set_session_cookies
from app.core.exceptions import NotAuthenticated
from app.core.security import auth
from app.schemas import LoginInput, UserRead
from app.services import auth_service

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post(
    "/login",
    response_model=UserRead,
    status_code=status.HTTP_200_OK,
    dependencies=[Depends(login_limit)],
)
def login(data: LoginInput, response: Response) -> UserRead:
    user, tokens = auth_service.login(data)
    set_session_cookies(response, tokens)
    return user


@router.post(
    "/refresh",
    status_code=status.HTTP_204_NO_CONTENT,
    response_model=None,
    dependencies=[Depends(refresh_limit)],
)
def refresh(
    payload: Annotated[TokenPayload, Depends(auth.refresh_token_required)],
    response: Response,
) -> JSONResponse | None:
    """Echange le jeton de renouvellement (cookie) contre une nouvelle paire de jetons.

    401 si le jeton manque, est expire ou revoque, ou a deja servi (vol suppose : la session
    est revoquee). Le front appelle cette route tout seul quand une requete repond 401.
    """
    try:
        tokens = auth_service.refresh(payload.jti, payload.sub)
    except NotAuthenticated as exc:
        # Les cookies ne valent plus rien : on les efface pour que le navigateur arrete de
        # les envoyer. La reponse 401 est construite ici (et pas par le handler d'erreurs) pour
        # porter ces Set-Cookie.
        error = JSONResponse(status_code=status.HTTP_401_UNAUTHORIZED, content={"detail": str(exc)})
        clear_session_cookies(error)
        return error
    if tokens is not None:  # None : un autre onglet vient de renouveler, cookies deja a jour
        set_session_cookies(response, tokens)
    return None


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(
    jti: Annotated[str | None, Depends(optional_refresh_jti)],
    response: Response,
) -> None:
    """Revoque la session en base (le jeton de renouvellement ne servira plus) et efface les
    cookies. Marche aussi si la session a deja expire."""
    auth_service.logout(jti)
    clear_session_cookies(response)
