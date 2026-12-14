import time

from app.core.exceptions import CardUnreadable
from app.llm import runner
from app.schemas import ScanInput, ScanOutput
from app.utils.image import MAX_IMAGE_SIZE, check_image


def scan(data: ScanInput) -> ScanOutput:
    """Lit la photo d'une carte (haut puis bas), puis cherche ses infos et son prix."""
    start = step = time.perf_counter()
    mime_type = check_image(data.image, MAX_IMAGE_SIZE)
    print(f"[scan] verification image : {time.perf_counter() - step:.2f} s")

    step = time.perf_counter()
    reading = runner.read_card(data.image, mime_type)
    print(f"[scan] etape 1 - lecture photo (Gemini) : {time.perf_counter() - step:.2f} s")
    print(
        f'[scan] lu par Gemini : nom "{reading.name}", type {reading.card_type}, '
        f"numero {reading.number}, extension {reading.set_code}, langue {reading.language}, "
        f"etat {reading.condition}"
    )
    if not reading.name:
        raise CardUnreadable("Je n'ai pas pu lire la carte, reprends la photo.")

    step = time.perf_counter()
    answer, card = runner.search_card(reading)
    print(f"[scan] etape 2 - recherche (agent + TCGdex) : {time.perf_counter() - step:.2f} s")
    print(f"[scan] total : {time.perf_counter() - start:.2f} s")
    return ScanOutput(answer=answer, card=card)
