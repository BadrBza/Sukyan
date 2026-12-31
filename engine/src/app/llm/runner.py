"""Seul endroit qui fait tourner l'agent LangChain (agent.py) : les services l'appellent avec
des types simples et ne voient jamais LangChain."""

import base64
import logging

from langchain_core.exceptions import ModelAPIError, ModelRateLimitError
from langchain_core.messages import AnyMessage, ToolMessage

from app.core.exceptions import CardNotSupported, CardUnreadable, ModelUnavailable
from app.llm.agent import agent
from app.llm.tools.other_game import other_game
from app.schemas import CardInfo

logger = logging.getLogger(__name__)


def scan_card(image: bytes, mime_type: str) -> CardInfo | None:
    """L'agent lit la photo et cherche la carte avec get_card : un seul appel au LLM.

    Renvoie la carte trouvee (infos et prix de Valo.Data), None si aucune ne correspond.
    Leve CardNotSupported si c'est une carte d'un autre jeu (l'agent a appele other_game),
    CardUnreadable si l'agent n'a pas pu lire la carte (il n'a appele aucun tool), et
    ModelUnavailable (reponse 503) si le LLM ne repond pas.
    """
    message = {
        "role": "user",
        "content": [
            {"type": "image", "base64": base64.b64encode(image).decode(), "mime_type": mime_type}
        ],
    }
    try:
        result = agent.invoke({"messages": [message]})
    except (ModelRateLimitError, ModelAPIError) as e:  # quota, surcharge, panne reseau
        logger.warning("LLM indisponible : %s", e)
        raise ModelUnavailable("Le modele est indisponible, reessaie plus tard.") from e
    tool_message = _tool_result(result["messages"])
    if tool_message is None:
        raise CardUnreadable("Je n'ai pas pu lire la carte, reprends la photo.")
    if tool_message.name == other_game.name:
        raise CardNotSupported(
            f"Carte {tool_message.content} : Sukyan ne reconnaît que les cartes Pokémon "
            "pour l'instant."
        )
    return tool_message.artifact


def _tool_result(messages: list[AnyMessage]) -> ToolMessage | None:
    """Reponse du tool appele (get_card ou other_game, tous deux return_direct : un seul est
    appele) ; None si aucun ne l'a ete ou s'il a refuse ses arguments (nom vide...)."""
    for message in messages:
        if isinstance(message, ToolMessage) and message.status == "success":
            return message
    return None
