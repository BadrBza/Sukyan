from typing import Annotated

from fastapi import APIRouter, File, UploadFile, status

from app.schemas import ChatInput, ChatOutput, ScanInput, ScanOutput
from app.services import chat_service, scan_service
from app.utils.image import MAX_IMAGE_SIZE

router = APIRouter(prefix="/model", tags=["model"])

# Image + enveloppe multipart (separateurs, en-tetes de la partie).
MAX_SCAN_BODY_SIZE = MAX_IMAGE_SIZE + 64 * 1024


@router.post("/chat", response_model=ChatOutput, status_code=status.HTTP_200_OK)
def chat(data: ChatInput) -> ChatOutput:
    return chat_service.ask(data)


@router.post(
    "/scan",
    response_model=ScanOutput,
    status_code=status.HTTP_200_OK,
    # Requete coupee (413) des que son corps depasse la limite, avant d'etre stockee en entier.
    max_body_size=MAX_SCAN_BODY_SIZE,
    # Un seul fichier, aucun autre champ.
    form_limits={"max_files": 1, "max_fields": 0},
)
def scan(
    image: Annotated[UploadFile, File(description="Photo de la carte (JPEG, PNG ou WebP).")],
) -> ScanOutput:
    # Lecture bornee : jamais plus de MAX_IMAGE_SIZE + 1 octets en memoire (le +1 permet au
    # service de voir que le fichier est trop lourd).
    return scan_service.scan(ScanInput(image=image.file.read(MAX_IMAGE_SIZE + 1)))
