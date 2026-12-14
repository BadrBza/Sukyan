from typing import Annotated

from langchain.tools import tool
from pydantic import Field


# Appele a la place de get_card quand la photo montre une carte d'un autre jeu : llm/runner.py
# en fait une erreur CardNotSupported, avec le nom du jeu dans le message. return_direct, comme
# get_card : le scan reste a un seul appel au LLM.
@tool(return_direct=True)
def other_game(
    game: Annotated[
        str,
        Field(
            min_length=1,
            max_length=40,
            description='Nom du jeu de la carte, ex "One Piece", "Yu-Gi-Oh!", "Magic", "Lorcana".',
        ),
    ],
) -> str:
    """Signale une carte a collectionner d'un autre jeu que Pokemon : elle n'est pas prise en
    charge."""
    return game
