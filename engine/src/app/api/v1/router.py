from fastapi import APIRouter

from app.api.v1.endpoints import auth, model, portfolio, users

# Toutes les routes de la v1 de l'API, sous /api/v1. Nouvel endpoint = un fichier dans
# endpoints/, puis une ligne ici.
api_router = APIRouter(prefix="/api/v1")
api_router.include_router(auth.router)
api_router.include_router(model.router)
api_router.include_router(portfolio.router)
api_router.include_router(users.router)
