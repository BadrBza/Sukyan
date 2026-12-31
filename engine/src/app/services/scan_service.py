from app.llm import runner
from app.schemas import ScanInput, ScanOutput
from app.utils.image import MAX_IMAGE_SIZE, check_image


def scan(data: ScanInput) -> ScanOutput:
    """Lit la photo d'une carte et cherche ses infos et son prix (un seul appel au LLM).

    Leve CardUnreadable si la carte n'a pas pu etre lue, CardNotSupported si c'est une carte
    d'un autre jeu que Pokemon, CardSourceUnavailable si Valo.Data est injoignable
    ou si la limite du forfait est atteinte.
    """
    mime_type = check_image(data.image, MAX_IMAGE_SIZE)
    return ScanOutput(card=runner.scan_card(data.image, mime_type))
