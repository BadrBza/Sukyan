from datetime import datetime

from sqlalchemy import DateTime, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class User(Base):
    """Compte utilisateur. Le mot de passe n'est jamais stocke en clair (hache en Argon2)."""

    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    username: Mapped[str] = mapped_column(String(30), unique=True)  # pseudo affiche
    email: Mapped[str] = mapped_column(String(255), unique=True)  # toujours en minuscules
    hashed_password: Mapped[str] = mapped_column(String(255))
    # Photo de profil sur Cloudinary : identifiant (public_id, sert a la supprimer) et adresse
    # HTTPS publique (secure_url, renvoyee telle quelle par l'API) ; None sans photo.
    avatar_public_id: Mapped[str | None] = mapped_column(String(128))
    avatar_url: Mapped[str | None] = mapped_column(String(255))
    # Dates remplies par PostgreSQL (server_default), pas par Python.
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )
