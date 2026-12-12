from fastapi import APIRouter

from app.api.v1.endpoints import health, model

# Toutes les routes de la v1 de l'API, sous /api/v1. Nouvel endpoint = un fichier dans
# endpoints/, puis une ligne ici.
api_router = APIRouter(prefix="/api/v1")
api_router.include_router(health.router)
api_router.include_router(model.router)
