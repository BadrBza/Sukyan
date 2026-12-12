from app.llm import runner
from app.schemas import ChatInput, ChatOutput


def ask(data: ChatInput) -> ChatOutput:
    """Pose une question ecrite a l'assistant."""
    return ChatOutput(answer=runner.answer(data.message))
