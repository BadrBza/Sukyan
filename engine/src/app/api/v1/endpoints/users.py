from typing import Annotated

from authx import TokenPayload
from fastapi import APIRouter, Depends, File, Form, Response, UploadFile, status

from app.api.rate_limits import register_limit
from app.api.session_cookie import set_session_cookies
from app.api.uploads import MULTIPART_OVERHEAD, read_upload
from app.core.security import auth
from app.schemas import UserCreate, UserRead
from app.services import auth_service, user_service
from app.utils.image import FORMATS_LABEL, MAX_AVATAR_SIZE

router = APIRouter(prefix="/users", tags=["users"])

MAX_REGISTER_BODY_SIZE = MAX_AVATAR_SIZE + MULTIPART_OVERHEAD


@router.post(
    "",
    response_model=UserRead,
    status_code=status.HTTP_201_CREATED,
    # Requete coupee (413) des que son corps depasse la limite, avant d'etre stockee en entier.
    max_body_size=MAX_REGISTER_BODY_SIZE,
    # Une photo au plus, et les 3 champs du formulaire (pseudo, email, mot de passe).
    form_limits={"max_files": 1, "max_fields": 3},
    dependencies=[Depends(register_limit)],
)
def register(
    data: Annotated[UserCreate, Form()],
    response: Response,
    avatar: Annotated[
        UploadFile | None, File(description=f"Photo de profil ({FORMATS_LABEL}, 2 Mo max).")
    ] = None,
) -> UserRead:
    user = user_service.register(data, read_upload(avatar, MAX_AVATAR_SIZE))
    # Connecte directement apres l'inscription.
    set_session_cookies(response, auth_service.start_session(user.id))
    return user


@router.get("/me", response_model=UserRead, status_code=status.HTTP_200_OK)
def me(payload: Annotated[TokenPayload, Depends(auth.access_token_required)]) -> UserRead:
    """Compte connecte (jeton d'acces du cookie) ; 401 sinon, et le front renouvelle alors
    ses jetons (POST /auth/refresh) avant de reessayer."""
    return auth_service.current_user(payload.sub)
