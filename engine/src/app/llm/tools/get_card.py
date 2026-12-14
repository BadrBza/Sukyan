from typing import Annotated

from langchain.tools import tool
from pydantic import Field

from app.schemas import CardCondition, CardInfo, CardLanguage, CardStamp
from app.services.card_service import search_card


# Les arguments sont la lecture de la photo : le modele les remplit en lisant la carte, et
# chaque description lui dit ou regarder. return_direct : l'agent s'arrete des que le tool a
# repondu (un seul appel au LLM par scan), aucun modele ne lit donc le texte renvoye.
# content_and_artifact : la carte trouvee (CardInfo ou None) est renvoyee telle quelle dans
# ToolMessage.artifact, pour llm/runner.py.
# CardSourceUnavailable (TCGdex injoignable) n'est pas attrapee : elle remonte jusqu'a la route.
@tool(return_direct=True, response_format="content_and_artifact")
def get_card(
    name: Annotated[
        str,
        Field(
            min_length=1,
            description="EN HAUT de la carte : nom imprime, recopie caractere par caractere dans "
            'la langue de la carte (ex "Mewtwo-ex de la Team Rocket", "Charizard ex", '
            '"リザードンex", "皮卡丘ex"), JAMAIS traduit. Avec sa mention s\'il y en a une (ex, V, '
            "VMAX, GX, obscur...). Pour une carte Dresseur ou Energie, son nom.",
        ),
    ],
    number: Annotated[
        str | None,
        Field(
            description='EN BAS de la carte : numero imprime, ex "4/102" ou "033/198". '
            "null si illisible."
        ),
    ] = None,
    language: Annotated[
        CardLanguage,
        Field(
            description="Langue du texte imprime : fr (francais), en (anglais), ja (japonais : "
            "hiragana et katakana, ex リザードン), zh-cn (chinois simplifie : sinogrammes seuls, "
            "sans kana)."
        ),
    ] = CardLanguage.FR,
    condition: Annotated[
        CardCondition,
        Field(
            description="Etat estime d'apres la photo (coins, bords, rayures), echelle Cardmarket."
        ),
    ] = CardCondition.NM,
    stamp: Annotated[
        CardStamp | None,
        Field(
            description='Tampon anniversaire : petite tete de Pikachu jaune avec "25" ou "30" en '
            "rouge sur les joues, souvent a mi-hauteur sur le bord gauche ou droit de la carte. "
            "null si la carte n'en a pas."
        ),
    ] = None,
) -> tuple[str, CardInfo | None]:
    """Donne le nom, l'extension et le numero d'une carte Pokemon, et son prix Cardmarket."""
    card = search_card(name, number, condition, language, stamp)
    return (f"{card.name} ({card.set_name})" if card else "Aucune carte trouvee."), card
