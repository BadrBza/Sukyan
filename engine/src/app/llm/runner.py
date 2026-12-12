"""Seul endroit qui fait tourner les agents LangChain (agent.py) : les services l'appellent avec
des types simples et ne voient jamais LangChain."""

import base64
import logging
from collections.abc import Generator
from contextlib import contextmanager

from langchain.agents.structured_output import StructuredOutputError
from langchain_core.exceptions import ModelAPIError, ModelRateLimitError
from langchain_core.messages import AnyMessage, ToolMessage
from langgraph.errors import GraphRecursionError
from pydantic import ValidationError

from app.core.exceptions import ModelNoAnswer, ModelUnavailable
from app.llm.agent import agent, card_reader
from app.llm.prompt_system.scan import SCAN_PROMPT, describe_reading
from app.llm.tools.get_card import CARDS_JSON, get_card
from app.schemas import CardInfo, CardReading

logger = logging.getLogger(__name__)


def answer(question: str) -> str:
    """Reponse de l'agent a une question ecrite."""
    text, _ = _run_agent(question)
    return text


def read_card(image: bytes, mime_type: str) -> CardReading:
    """Scan, etape 1 : le modele recopie ce qui est imprime en haut et en bas de la carte."""
    message = {
        "role": "user",
        "content": [
            {"type": "text", "text": SCAN_PROMPT},
            {"type": "image", "base64": base64.b64encode(image).decode(), "mime_type": mime_type},
        ],
    }
    with _llm_errors():
        result = card_reader.invoke({"messages": [message]})
    return result["structured_response"]


def search_card(reading: CardReading) -> tuple[str, CardInfo | None]:
    """Scan, etape 2 : l'agent cherche la carte lue avec get_card.

    Renvoie sa reponse, et la carte trouvee (None si introuvable).
    """
    text, messages = _run_agent(describe_reading(reading))
    return text, _found_card(messages)


def _run_agent(content: str) -> tuple[str, list[AnyMessage]]:
    """Envoie un message texte a l'agent. Renvoie sa reponse et l'historique de l'echange."""
    with _llm_errors():
        result = agent.invoke({"messages": [{"role": "user", "content": content}]})
    return result["structured_response"].answer, result["messages"]


def _found_card(messages: list[AnyMessage]) -> CardInfo | None:
    """Carte renvoyee par le dernier appel de get_card qui a trouve quelque chose.

    Les chiffres viennent du tool (donc de TCGdex), pas du texte ecrit par le modele.
    """
    for message in reversed(messages):
        if not (isinstance(message, ToolMessage) and message.name == get_card.name):
            continue
        try:
            cards = CARDS_JSON.validate_json(message.text)
        except ValidationError:  # le tool a renvoye un message d'erreur, pas du JSON
            continue
        if cards:
            return cards[0]
    return None


@contextmanager
def _llm_errors() -> Generator[None]:
    """Transforme les erreurs de LangChain en erreurs metier (reponses 503 et 502, main.py)."""
    try:
        yield
    except (ModelRateLimitError, ModelAPIError) as e:  # quota, surcharge, panne reseau
        logger.warning("LLM indisponible : %s", e)
        raise ModelUnavailable("Le modele est indisponible, reessaie plus tard.") from e
    except (GraphRecursionError, StructuredOutputError) as e:  # boucle de tools, JSON invalide
        logger.warning("LLM sans reponse exploitable : %s", e)
        raise ModelNoAnswer("L'assistant n'a pas pu repondre, reessaie.") from e
