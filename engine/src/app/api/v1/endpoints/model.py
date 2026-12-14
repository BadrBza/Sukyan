from typing import Annotated

from fastapi import APIRouter, Depends, File, UploadFile, status

from app.api.dependencies import current_user_id
from app.api.rate_limits import scan_limit
from app.api.uploads import MULTIPART_OVERHEAD, read_upload
from app.schemas import ScanInput, ScanOutput
from app.services import scan_service
from app.utils.image import FORMATS_LABEL, MAX_IMAGE_SIZE

router = APIRouter(prefix="/model", tags=["model"])

MAX_SCAN_BODY_SIZE = MAX_IMAGE_SIZE + MULTIPART_OVERHEAD


@router.post(
    "/scan",
    response_model=ScanOutput,
    status_code=status.HTTP_200_OK,
    # Requete coupee (413) des que son corps depasse la limite, avant d'etre stockee en entier.
    max_body_size=MAX_SCAN_BODY_SIZE,
    # Un seul fichier, aucun autre champ.
    form_limits={"max_files": 1, "max_fields": 0},
    # Reserve aux comptes connectes (401 sinon) : chaque scan consomme le quota Gemini.
    dependencies=[Depends(current_user_id), Depends(scan_limit)],
)
def scan(
    image: Annotated[UploadFile, File(description=f"Photo de la carte ({FORMATS_LABEL}).")],
) -> ScanOutput:
    """Lit la photo d'une carte et renvoie ses infos et son prix ; 401 sans jeton d'acces."""
    return scan_service.scan(ScanInput(image=read_upload(image, MAX_IMAGE_SIZE) or b""))
