from datetime import datetime

from pydantic import Field
from pydantic.dataclasses import dataclass


@dataclass
class UserRead:
    """Compte tel que l'API le renvoie : jamais le mot de passe, meme hache."""

    id: int
    username: str
    email: str
    created_at: datetime
    avatar_url: str | None = Field(
        description="Adresse HTTPS de la photo de profil (Cloudinary) ; null sans photo."
    )
