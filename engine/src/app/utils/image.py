from app.core.exceptions import InvalidImage

MAX_IMAGE_SIZE = 10 * 1024 * 1024  # 10 Mo : photo d'une carte a scanner
MAX_AVATAR_SIZE = 2 * 1024 * 1024  # 2 Mo : photo de profil

# Formats acceptes (type MIME -> nom du format chez Cloudinary) et leur libelle pour les messages.
# Un nouveau format : une ligne ici, et sa signature dans image_type.
IMAGE_FORMATS = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}
FORMATS_LABEL = "JPEG, PNG ou WebP"


def image_type(image: bytes) -> str | None:
    """Vrai format de l'image, lu dans ses premiers octets (sa signature) ; None si non gere.

    On ne se fie pas au Content-Type d'une requete : le client peut y mettre n'importe quoi.
    """
    if image.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if image.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if image[:4] == b"RIFF" and image[8:12] == b"WEBP":
        return "image/webp"
    return None


def check_image(image: bytes, max_size: int) -> str:
    """Verifie la taille puis le vrai format d'une image envoyee ; renvoie son type MIME.

    Leve InvalidImage (reponse 400) si elle est trop lourde ou n'est ni JPEG, ni PNG, ni WebP.
    Utilisee pour le scan et pour la photo de profil.
    """
    if len(image) > max_size:
        raise InvalidImage(f"Image trop lourde ({max_size // (1024 * 1024)} Mo maximum).")
    mime_type = image_type(image)
    if mime_type is None:
        raise InvalidImage(f"Format non gere : envoie une photo {FORMATS_LABEL}.")
    return mime_type
