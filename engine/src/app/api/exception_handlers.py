"""Traduit les erreurs metier (core/exceptions.py) en reponses HTTP {"detail": "..."}."""

import math

from authx.exceptions import AuthXException, RateLimitExceeded
from fastapi import FastAPI, Request, status
from fastapi.encoders import jsonable_encoder
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from app.api.rate_limits import MINUTE
from app.core.exceptions import (
    AvatarStorageUnavailable,
    CardNotFound,
    CardNotSupported,
    CardSourceUnavailable,
    CardUnreadable,
    InvalidCredentials,
    InvalidImage,
    ModelUnavailable,
    NotAuthenticated,
    PortfolioCardNotFound,
    UserAlreadyExists,
)

# Code HTTP de chaque erreur metier ; la reponse porte le message de l'exception.
STATUS_CODES: dict[type[Exception], int] = {
    InvalidImage: status.HTTP_400_BAD_REQUEST,
    InvalidCredentials: status.HTTP_401_UNAUTHORIZED,
    NotAuthenticated: status.HTTP_401_UNAUTHORIZED,
    CardNotFound: status.HTTP_404_NOT_FOUND,
    PortfolioCardNotFound: status.HTTP_404_NOT_FOUND,
    UserAlreadyExists: status.HTTP_409_CONFLICT,
    CardUnreadable: status.HTTP_422_UNPROCESSABLE_CONTENT,
    CardNotSupported: status.HTTP_422_UNPROCESSABLE_CONTENT,
    ModelUnavailable: status.HTTP_503_SERVICE_UNAVAILABLE,
    CardSourceUnavailable: status.HTTP_503_SERVICE_UNAVAILABLE,
    AvatarStorageUnavailable: status.HTTP_503_SERVICE_UNAVAILABLE,
}


async def business_error_handler(request: Request, exc: Exception) -> JSONResponse:
    # isinstance plutot que type(exc) : une sous-classe garde le code de sa classe mere.
    code = next(code for kind, code in STATUS_CODES.items() if isinstance(exc, kind))
    return JSONResponse(status_code=code, content={"detail": str(exc)})


async def token_error_handler(request: Request, exc: AuthXException) -> JSONResponse:
    """Jeton refuse par AuthX (absent, faux, expire, mauvais type) : meme reponse que
    NotAuthenticated. Le detail technique (anglais) ne sort pas de l'API."""
    return await business_error_handler(request, NotAuthenticated())


async def rate_limit_handler(request: Request, exc: RateLimitExceeded) -> JSONResponse:
    """Trop de requetes depuis cette IP (api/rate_limits.py) : 429, avec le delai a attendre
    (en-tete Retry-After, en secondes). Enregistre a part : sans lui, le handler AuthXException
    (classe mere) repondrait 401."""
    minutes = math.ceil(exc.retry_after / MINUTE)
    return JSONResponse(
        status_code=status.HTTP_429_TOO_MANY_REQUESTS,
        content={"detail": f"Trop de tentatives. Réessaie dans {minutes} min."},
        headers={"Retry-After": str(exc.retry_after)},
    )


async def validation_error_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    """Comme la reponse 422 de FastAPI, mais sans la valeur envoyee ("input") : un mot de passe
    refuse (trop court...) ne doit jamais revenir en clair dans la reponse."""
    errors = [
        {key: value for key, value in error.items() if key != "input"} for error in exc.errors()
    ]
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
        content={"detail": jsonable_encoder(errors)},
    )


def register_exception_handlers(app: FastAPI) -> None:
    """Branche les handlers sur l'app (appele par main.py)."""
    for exception in STATUS_CODES:
        app.add_exception_handler(exception, business_error_handler)
    app.add_exception_handler(AuthXException, token_error_handler)
    app.add_exception_handler(RateLimitExceeded, rate_limit_handler)
    app.add_exception_handler(RequestValidationError, validation_error_handler)
