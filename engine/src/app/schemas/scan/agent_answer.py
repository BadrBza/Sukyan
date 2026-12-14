from pydantic import Field
from pydantic.dataclasses import dataclass


# Reponse finale de l'agent qui cherche la carte lue (llm/agent.py, response_format) : Gemini doit
# respecter ce schema, puis LangChain le valide. Le docstring et la description du champ sont
# envoyes au modele : ils lui disent quoi ecrire.
@dataclass
class AgentAnswer:
    """Reponse de l'assistant."""

    answer: str = Field(
        description="En francais, 2 phrases au plus : nom, extension et prix estime selon l'etat."
    )
