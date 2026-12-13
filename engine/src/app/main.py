from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse

from app.api.exception_handlers import register_exception_handlers
from app.api.middlewares import OriginCheckMiddleware, SecurityHeadersMiddleware
from app.api.v1.router import api_router
from app.core.config import get_settings

settings = get_settings()

# max_body_size : toute requete de plus de 1 Mo est refusee (413), sauf les routes qui fixent
# leur propre limite (POST /api/v1/model/scan et POST /api/v1/users, pour les photos).
app = FastAPI(title=settings.app_name, max_body_size=1024 * 1024)

# Ordre : le dernier ajoute enveloppe les autres. Les en-tetes de securite s'appliquent donc a
# tout (meme aux reponses CORS), et l'origine est verifiee apres le CORS.
app.add_middleware(OriginCheckMiddleware, allowed_origins=settings.cors_origins)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    # Le navigateur envoie le cookie de session au backend (front et API sur des ports differents).
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(SecurityHeadersMiddleware)

app.include_router(api_router)
register_exception_handlers(app)


# La racine renvoie vers Swagger (/docs). Cachee de la doc : ce n'est pas une vraie route.
@app.get("/", include_in_schema=False)
def root() -> RedirectResponse:
    return RedirectResponse(url="/docs")
