from pydantic import BaseModel, ConfigDict, Field, SecretStr

from app.schemas.user.email import Email


# BaseModel (pas une dataclass) : FastAPI le lit comme un formulaire avec Form().
class UserCreate(BaseModel):
    """Champs du formulaire d'inscription (la photo de profil arrive a part, en fichier)."""

    # str_strip_whitespace : retire les espaces autour du pseudo et de l'email.
    model_config = ConfigDict(str_strip_whitespace=True)

    username: str = Field(
        min_length=3,
        max_length=30,
        pattern=r"^[A-Za-z0-9_.-]+$",
        description="Pseudo affiche : 3 a 30 caracteres, lettres, chiffres, _ . -",
    )
    email: Email
    # SecretStr : le mot de passe n'apparait jamais en clair dans les logs ni les erreurs.
    password: SecretStr = Field(min_length=8, max_length=128, description="8 a 128 caracteres.")
