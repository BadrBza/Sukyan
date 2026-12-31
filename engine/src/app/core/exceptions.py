class ModelUnavailable(Exception):
    """Le LLM ne peut pas repondre pour l'instant (quota atteint, surcharge, panne reseau)."""


class InvalidImage(Exception):
    """L'image envoyee n'est pas acceptee (format non gere ou fichier trop lourd)."""


class CardUnreadable(Exception):
    """Aucun nom de carte n'a pu etre lu sur la photo (pas une carte, floue, mal cadree)."""


class CardNotSupported(Exception):
    """La photo montre une carte d'un autre jeu que Pokemon (One Piece, Magic...)."""


class UserAlreadyExists(Exception):
    """L'email ou le pseudo choisi a l'inscription appartient deja a un autre compte."""


class InvalidCredentials(Exception):
    """Connexion refusee : email inconnu ou mauvais mot de passe (meme message pour les deux)."""


class NotAuthenticated(Exception):
    """Aucune session valide : pas de cookie, jeton faux ou expire, ou compte supprime."""

    def __init__(self, message: str = "Tu n'es pas connecté.") -> None:
        super().__init__(message)


class AvatarStorageUnavailable(Exception):
    """Le stockage des photos de profil (Cloudinary) ne repond pas ou refuse l'envoi."""


class CardSourceUnavailable(Exception):
    """La source des cartes et des prix (Valo.Data) est injoignable, repond en erreur ou la limite
    du forfait est atteinte."""


class CardNotFound(Exception):
    """Aucune carte ne porte cet identifiant Valo.Data."""


class PortfolioCardNotFound(Exception):
    """L'entree du portfolio n'existe pas, ou appartient a un autre compte (meme reponse)."""
