from app.core.exceptions import CardUnreadable, InvalidImage
from app.llm import runner
from app.schemas import ScanInput, ScanOutput
from app.utils.image import MAX_IMAGE_SIZE, image_type


def scan(data: ScanInput) -> ScanOutput:
    """Lit la photo d'une carte (haut puis bas), puis cherche ses infos et son prix."""
    if len(data.image) > MAX_IMAGE_SIZE:
        raise InvalidImage("Image trop lourde (10 Mo maximum).")
    mime_type = image_type(data.image)
    if mime_type is None:
        raise InvalidImage("Format non gere : envoie une photo JPEG, PNG ou WebP.")

    reading = runner.read_card(data.image, mime_type)
    if not reading.name:
        raise CardUnreadable("Je n'ai pas pu lire la carte, reprends la photo.")

    answer, card = runner.search_card(reading)
    return ScanOutput(reading=reading, answer=answer, card=card)
