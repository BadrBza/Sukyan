from app.core.exceptions import CardUnreadable
from app.llm import runner
from app.schemas import ScanInput, ScanOutput
from app.utils.image import MAX_IMAGE_SIZE, check_image


def scan(data: ScanInput) -> ScanOutput:
    """Lit la photo d'une carte (haut puis bas), puis cherche ses infos et son prix."""
    mime_type = check_image(data.image, MAX_IMAGE_SIZE)

    reading = runner.read_card(data.image, mime_type)
    if not reading.name:
        raise CardUnreadable("Je n'ai pas pu lire la carte, reprends la photo.")

    answer, card = runner.search_card(reading)
    return ScanOutput(reading=reading, answer=answer, card=card)
