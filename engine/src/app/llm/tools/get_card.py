import logging
from typing import Annotated

from langchain.tools import tool
from pydantic import Field, TypeAdapter

from app.core.exceptions import CardSourceUnavailable
from app.schemas import CardCondition, CardInfo, CardLanguage
from app.services.card_service import search_cards

logger = logging.getLogger(__name__)

# Format JSON des cartes renvoyees au LLM (relu par llm/runner.py pour en extraire la carte).
CARDS_JSON = TypeAdapter(list[CardInfo])


@tool
def get_card(
    name: Annotated[
        str,
        Field(
            min_length=1,
            description="Nom de la carte exactement tel qu'imprime, dans sa langue.",
        ),
    ],
    number: Annotated[
        str | None, Field(description='Numero imprime en bas de la carte, ex "4/102".')
    ] = None,
    condition: Annotated[
        CardCondition, Field(description="Etat de la carte, echelle Cardmarket.")
    ] = CardCondition.NM,
    language: Annotated[
        CardLanguage, Field(description="Langue imprimee sur la carte.")
    ] = CardLanguage.FR,
) -> str:
    """Donne le nom, l'extension et le numero d'une carte Pokemon, et son prix Cardmarket.

    Renvoie une liste JSON de cartes ; vide si aucune ne correspond. Le champ
    price.estimated_for_condition est une estimation selon l'etat : presente-le comme tel.
    """
    try:
        cards = search_cards(name, number, condition, language)
    except CardSourceUnavailable as e:
        logger.warning("%s", e)
        return "Service de cartes indisponible pour le moment."
    return CARDS_JSON.dump_json(cards, exclude_none=True).decode()
