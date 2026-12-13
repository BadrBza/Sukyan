from app.core.database import SessionLocal
from app.core.exceptions import UserAlreadyExists
from app.core.security import hash_password
from app.models import User
from app.repositories import avatar_repo, user_repo
from app.schemas import UserCreate, UserRead
from app.utils.image import MAX_AVATAR_SIZE, check_image


def register(data: UserCreate, avatar: bytes | None = None) -> UserRead:
    """Cree un compte. La photo de profil est facultative ; elle passe par la meme
    verification (taille, vrai format) que les photos de scan, puis part sur Cloudinary.

    Leve UserAlreadyExists si l'email ou le pseudo est pris, InvalidImage si la photo est refusee,
    AvatarStorageUnavailable si Cloudinary ne repond pas.
    """
    if avatar is not None:
        check_image(avatar, MAX_AVATAR_SIZE)

    with SessionLocal() as session:
        if user_repo.get_by_email(session, data.email):
            raise UserAlreadyExists("Cet email est déjà utilisé.")
        if user_repo.get_by_username(session, data.username):
            raise UserAlreadyExists("Ce pseudo est déjà pris.")

        user = User(
            username=data.username,
            email=data.email,
            hashed_password=hash_password(data.password.get_secret_value()),
        )
        if avatar is not None:
            stored = avatar_repo.save(avatar)
            user.avatar_public_id, user.avatar_url = stored.public_id, stored.url

        try:
            user_repo.add(session, user)
            session.commit()
        except Exception:
            # Compte non cree (la sortie du with annule la transaction) : on ne garde pas sa
            # photo sur Cloudinary.
            if user.avatar_public_id:
                avatar_repo.delete(user.avatar_public_id)
            raise
        session.refresh(user)  # relit created_at, rempli par PostgreSQL
        return to_user_read(user)


def to_user_read(user: User) -> UserRead:
    """Compte tel que l'API le renvoie (sans le mot de passe), aussi utilise par auth_service."""
    return UserRead(
        id=user.id,
        username=user.username,
        email=user.email,
        avatar_url=user.avatar_url,
        created_at=user.created_at,
    )
