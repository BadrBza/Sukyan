from pydantic import ConfigDict, Field
from pydantic.dataclasses import dataclass


# str_strip_whitespace : retire les espaces autour de la question avant de verifier sa longueur.
@dataclass(config=ConfigDict(str_strip_whitespace=True))
class ChatInput:
    """Ce qui entre dans le modele."""

    message: str = Field(
        min_length=1, max_length=2000, description="La question posee a l'assistant."
    )
