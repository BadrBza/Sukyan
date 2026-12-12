from pydantic import Field
from pydantic.dataclasses import dataclass


# Ce qui sort du modele : Gemini doit respecter ce schema, puis LangChain le valide.
# Le docstring et chaque description de champ sont envoyes au modele : ils lui disent
# quoi mettre dans chaque champ. Pour enrichir la reponse, ajouter un champ ici.
@dataclass
class ChatOutput:
    """Reponse de l'assistant."""

    answer: str = Field(description="La reponse a la question, en francais, claire et concise.")
