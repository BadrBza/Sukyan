from functools import lru_cache

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Configuration lue depuis l'environnement et .env.

    Toute URL ou cle d'API ajoutee ici doit aussi apparaitre dans .env.example.
    """

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "TcgScanner"
    database_url: str
    cors_origins: list[str] = ["http://localhost:5173"]
    google_api_key: SecretStr
    gemini_model: str
    # API TCGdex (cartes Pokemon et prix Cardmarket), langue incluse dans l'URL.
    tcgdex_api_url: str


@lru_cache
def get_settings() -> Settings:
    return Settings()
