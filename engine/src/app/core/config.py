from functools import lru_cache

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Configuration lue depuis l'environnement et .env.

    Toute URL ou cle d'API ajoutee ici doit aussi apparaitre dans .env.example.
    """

    # hide_input_in_errors : une valeur refusee (mauvais type...) n'est pas recopiee dans le
    # message d'erreur, donc pas dans les logs (elle peut contenir un secret).
    model_config = SettingsConfigDict(env_file=".env", extra="ignore", hide_input_in_errors=True)

    app_name: str = "Sukyan"
    database_url: str
    cors_origins: list[str] = ["http://localhost:5173"]
    google_api_key: SecretStr
    gemini_model: str
    # API TCGdex (cartes Pokemon et prix Cardmarket), SANS la langue : le code est ajoute a
    # chaque recherche selon la langue de la carte (fr, en, ja, zh-cn).
    tcgdex_api_url: str
    # CDN d'images de pokemontcg.io (sans cle) : seconde source pour les cartes que TCGdex
    # n'illustre dans aucune langue (Galerie Galaroise, Voute chromatique... voir card_repo).
    pokemontcg_images_url: str
    # Compte Cloudinary ou sont stockees les photos de profil (secret : contient la cle d'API).
    cloudinary_url: SecretStr
    # Connexion : cle qui signe les jetons (secrete), duree du jeton d'acces (court : s'il est
    # vole, il ne sert pas longtemps), duree du jeton de renouvellement (on reste connecte tant
    # qu'on revient avant ce delai), et cookies "Secure" (envoyes seulement en HTTPS : a passer
    # a true en production).
    auth_secret_key: SecretStr
    auth_access_token_minutes: int = 15
    auth_refresh_token_days: int = 7
    auth_cookie_secure: bool = False


@lru_cache
def get_settings() -> Settings:
    return Settings()
