from pydantic import BaseModel, ConfigDict, Field, SecretStr

from app.schemas.user.email import Email


class LoginInput(BaseModel):
    """Identifiants envoyes pour se connecter (JSON)."""

    model_config = ConfigDict(str_strip_whitespace=True)

    # Meme regle qu'a l'inscription : "Badr@Mail.com" retrouve "badr@mail.com".
    email: Email
    # SecretStr : jamais en clair dans les logs ni les erreurs.
    password: SecretStr = Field(min_length=1, max_length=128)
