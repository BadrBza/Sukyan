from langchain.agents import create_agent
from langchain.agents.middleware import ToolCallLimitMiddleware
from langchain_google_genai import ChatGoogleGenerativeAI

from app.core.config import get_settings
from app.llm.prompt_system.system import SYSTEM_PROMPT
from app.llm.tools import TOOLS
from app.schemas import AgentAnswer, CardReading

settings = get_settings()

MAX_TOOL_CALLS_PER_QUESTION = 3
MAX_AGENT_STEPS = 25

llm = ChatGoogleGenerativeAI(
    model=settings.gemini_model,
    api_key=settings.google_api_key,
    max_retries=3,
    thinking_level="low",
)


agent = create_agent(
    model=llm,
    tools=TOOLS,
    system_prompt=SYSTEM_PROMPT,
    response_format=AgentAnswer,
    middleware=[ToolCallLimitMiddleware(run_limit=MAX_TOOL_CALLS_PER_QUESTION)],
).with_config(recursion_limit=MAX_AGENT_STEPS)

# Lit la photo d'une carte et renvoie un CardReading : un seul appel au LLM, sans tool.
# (create_agent plutot que llm.with_structured_output, qui n'accepte pas les dataclasses.)
card_reader = create_agent(model=llm, response_format=CardReading)
