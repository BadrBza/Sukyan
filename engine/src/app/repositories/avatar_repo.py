"""Seul endroit qui parle a Cloudinary, ou sont stockees les photos de profil.

Envoi signe, depuis le backend : le secret (CLOUDINARY_URL) ne quitte jamais l'API, et le front
n'envoie rien directement a Cloudinary. Chaque photo est transformee a l'envoi (redressee, 512 px
au plus, reencodee en WebP) : l'image stockee n'a plus de metadonnees EXIF (position GPS,
telephone, date), et un fichier pieges (polyglotte) n'est jamais servi tel quel.
"""

import logging
from dataclasses import dataclass
from functools import lru_cache
from urllib.parse import urlsplit
from uuid import uuid4

import cloudinary.uploader
from cloudinary.exceptions import BadRequest, Error

from app.core.config import get_settings
from app.core.exceptions import AvatarStorageUnavailable, InvalidImage
from app.utils.image import IMAGE_FORMATS

logger = logging.getLogger(__name__)

FOLDER = "sukyan/avatars"
MAX_SIDE = 512  # px
TIMEOUT = 15  # secondes, par appel a Cloudinary

# Transformation appliquee a l'envoi, avant stockage (pas a l'affichage). La conversion en WebP
# doit etre ici (fetch_format) : le parametre format de l'envoi est ignore des qu'il y a une
# transformation, et l'image serait stockee dans son format d'origine.
_INCOMING = {
    "angle": "exif",
    "width": MAX_SIDE,
    "height": MAX_SIDE,
    "crop": "limit",
    "fetch_format": "webp",
}


@dataclass(frozen=True)
class StoredAvatar:
    """Photo enregistree sur Cloudinary : son identifiant (pour la supprimer) et son adresse
    HTTPS publique (pour l'afficher), a garder dans users.avatar_public_id et users.avatar_url."""

    public_id: str
    url: str


def save(image: bytes) -> StoredAvatar:
    """Envoie la photo (deja verifiee par check_image) ; renvoie son identifiant et son adresse.

    Leve InvalidImage si Cloudinary ne peut pas lire l'image, AvatarStorageUnavailable s'il ne
    repond pas.
    """
    try:
        result = cloudinary.uploader.upload(
            image,
            # Nom aleatoire, jamais celui envoye par le client ; ne remplace jamais une photo.
            public_id=f"{FOLDER}/{uuid4().hex}",
            overwrite=False,
            resource_type="image",
            allowed_formats=list(IMAGE_FORMATS.values()),
            transformation=[_INCOMING],
            timeout=TIMEOUT,
            **_account(),
        )
    except BadRequest as e:  # image illisible (corrompue, piegee) ou format refuse
        logger.warning("Photo de profil refusee par Cloudinary : %s", e)
        raise InvalidImage("Image illisible : envoie une autre photo.") from e
    except Error as e:  # reseau, delai depasse, quota, identifiants...
        logger.warning("Cloudinary indisponible : %s", e)
        raise AvatarStorageUnavailable(
            "Impossible d'enregistrer la photo pour le moment, réessaie."
        ) from e
    return StoredAvatar(public_id=result["public_id"], url=result["secure_url"])


def delete(public_id: str) -> None:
    """Supprime une photo (compte non cree apres son envoi). Ne leve rien : appelee pendant le
    traitement d'une autre erreur, qu'elle ne doit pas masquer."""
    try:
        cloudinary.uploader.destroy(public_id, invalidate=True, timeout=TIMEOUT, **_account())
    except Error as e:
        logger.warning("Photo %s non supprimee de Cloudinary : %s", public_id, e)


@lru_cache
def _account() -> dict[str, str]:
    """Identifiants du compte, lus dans CLOUDINARY_URL (cloudinary://<key>:<secret>@<cloud>) et
    passes a chaque appel : rien ne depend d'une variable d'environnement globale du SDK."""
    parts = urlsplit(get_settings().cloudinary_url.get_secret_value())
    return {
        "cloud_name": parts.hostname or "",
        "api_key": parts.username or "",
        "api_secret": parts.password or "",
    }
