"""Middlewares ASGI de l'API (branches dans main.py) : en-tetes de securite sur toutes les
reponses, et verification de l'origine des requetes qui modifient quelque chose."""

from collections.abc import Iterable

from starlette.datastructures import Headers, MutableHeaders
from starlette.responses import JSONResponse
from starlette.types import ASGIApp, Message, Receive, Scope, Send

# Methodes qui modifient quelque chose (connexion, inscription...) : seules celles-ci sont
# verifiees, une lecture (GET) ne peut rien changer au nom de l'utilisateur.
UNSAFE_METHODS = frozenset({"POST", "PUT", "PATCH", "DELETE"})

SECURITY_HEADERS = {
    # Le navigateur ne devine jamais le type d'une reponse : il suit son Content-Type.
    "X-Content-Type-Options": "nosniff",
    # Aucune page de l'API ne peut etre affichee dans une iframe d'un autre site.
    "X-Frame-Options": "DENY",
    # Les liens suivis depuis l'API (Swagger) n'envoient pas son adresse.
    "Referrer-Policy": "no-referrer",
}


class SecurityHeadersMiddleware:
    """Ajoute SECURITY_HEADERS a chaque reponse, erreurs comprises (sans ecraser un en-tete
    deja fixe par la route)."""

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        async def send_with_headers(message: Message) -> None:
            if message["type"] == "http.response.start":
                headers = MutableHeaders(scope=message)
                for name, value in SECURITY_HEADERS.items():
                    headers.setdefault(name, value)
            await send(message)

        await self.app(scope, receive, send_with_headers)


class OriginCheckMiddleware:
    """Refuse (403) une requete POST, PUT, PATCH ou DELETE envoyee par un navigateur depuis un
    site qui n'est pas le front (recommandation OWASP : verifier l'en-tete Origin).

    Le CORS ne suffit pas : un formulaire (l'inscription est un multipart) part sans
    verification prealable, et le navigateur y joint les cookies. Sans ce controle, un autre
    site pourrait connecter la victime a un compte choisi par l'attaquant.

    Acceptees : les origines de CORS_ORIGINS, et l'API elle-meme (Swagger, /docs). Une requete
    sans Origin passe : elle ne vient pas d'un navigateur (curl, script), qui n'a pas les
    cookies de la victime.
    """

    def __init__(self, app: ASGIApp, allowed_origins: Iterable[str]) -> None:
        self.app = app
        self.allowed_origins = {origin.rstrip("/") for origin in allowed_origins}

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] == "http" and scope["method"] in UNSAFE_METHODS:
            headers = Headers(scope=scope)
            origin = headers.get("origin")
            if origin is not None and not self._is_allowed(origin, scope, headers):
                response = JSONResponse({"detail": "Origine refusée."}, status_code=403)
                await response(scope, receive, send)
                return
        await self.app(scope, receive, send)

    def _is_allowed(self, origin: str, scope: Scope, headers: Headers) -> bool:
        own_origin = f"{scope['scheme']}://{headers.get('host', '')}"
        return origin in self.allowed_origins or origin == own_origin
