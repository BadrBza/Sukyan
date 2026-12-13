from pydantic import Field
from pydantic.dataclasses import dataclass


@dataclass
class ScanInput:
    """Photo d'une carte envoyee au modele. Son format est verifie par le service."""

    image: bytes = Field(description="Contenu du fichier image.")
