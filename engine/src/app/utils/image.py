MAX_IMAGE_SIZE = 10 * 1024 * 1024  # 10 Mo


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
