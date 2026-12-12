"""Traduit les erreurs metier (core/exceptions.py) en reponses HTTP {"detail": "..."}."""

from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse

from app.core.exceptions import (
    CardUnreadable,
    InvalidImage,
    ModelNoAnswer,
    ModelUnavailable,
)


async def model_unavailable_handler(request: Request, exc: ModelUnavailable) -> JSONResponse:
    return JSONResponse(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE, content={"detail": str(exc)}
    )


async def invalid_image_handler(request: Request, exc: InvalidImage) -> JSONResponse:
    return JSONResponse(status_code=status.HTTP_400_BAD_REQUEST, content={"detail": str(exc)})


async def card_unreadable_handler(request: Request, exc: CardUnreadable) -> JSONResponse:
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_CONTENT, content={"detail": str(exc)}
    )


async def model_no_answer_handler(request: Request, exc: ModelNoAnswer) -> JSONResponse:
    return JSONResponse(status_code=status.HTTP_502_BAD_GATEWAY, content={"detail": str(exc)})


def register_exception_handlers(app: FastAPI) -> None:
    """Branche les handlers sur l'app. CardSourceUnavailable n'en a pas : le tool get_card
    l'attrape et le dit au LLM, elle n'arrive jamais jusqu'a une route."""
    app.add_exception_handler(ModelUnavailable, model_unavailable_handler)
    app.add_exception_handler(InvalidImage, invalid_image_handler)
    app.add_exception_handler(CardUnreadable, card_unreadable_handler)
    app.add_exception_handler(ModelNoAnswer, model_no_answer_handler)
