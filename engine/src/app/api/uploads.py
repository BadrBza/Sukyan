"""Lecture des fichiers envoyes en multipart (photo de scan, photo de profil)."""

from fastapi import UploadFile

# Enveloppe multipart autour du fichier (separateurs, en-tetes des parties, champs texte) :
# s'ajoute a la taille max du fichier pour fixer le max_body_size d'une route.
MULTIPART_OVERHEAD = 64 * 1024


def read_upload(file: UploadFile | None, max_size: int) -> bytes | None:
    """Contenu du fichier, None si aucun fichier n'a ete choisi (champ vide).

    Lecture bornee : jamais plus de max_size + 1 octets en memoire. Le +1 permet au service
    (check_image) de voir que le fichier est trop lourd.
    """
    if file is None or not file.filename:
        return None
    return file.file.read(max_size + 1)
