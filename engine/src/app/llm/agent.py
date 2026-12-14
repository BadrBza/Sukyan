from langchain.agents import create_agent
from langchain_google_genai import ChatGoogleGenerativeAI

from app.core.config import get_settings
from app.llm.prompt_system.system import SYSTEM_PROMPT
from app.llm.tools import TOOLS

settings = get_settings()

llm = ChatGoogleGenerativeAI(
    model=settings.gemini_model,
    api_key=settings.google_api_key,
    max_retries=3,
    thinking_level="low",
)

# Agent du scan : il lit la photo et appelle get_card avec ce qu'il a lu (other_game pour une
# carte d'un autre jeu). Les deux tools sont return_direct : l'agent s'arrete des que le tool a
# repondu (modele -> tool -> fin), un seul appel au LLM. Sans appel de tool (photo illisible),
# il s'arrete apres sa reponse.
agent = create_agent(model=llm, tools=TOOLS, system_prompt=SYSTEM_PROMPT)
