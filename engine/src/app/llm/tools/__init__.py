from app.llm.tools.get_card import get_card
from app.llm.tools.other_game import other_game

# Tools donnes au LLM. Nouveau tool = un fichier dans ce dossier
# (entrees typees + docstring), puis une ligne ici.
# Pas de {"google_search": {}} (recherche Google integree) : sur l'offre gratuite de l'API
# elle renvoie un 429 immediat, meme si AI Studio l'autorise (son quota est separe).
TOOLS = [get_card, other_game]
