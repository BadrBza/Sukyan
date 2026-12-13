# Sukyan - backend

Backend FastAPI + PostgreSQL (SQLAlchemy 2.0, migrations Alembic) + assistant LLM Gemini (LangChain).
Conventions dans `docs/fastapi-backend-SKILL.md`.

## Demarrer

```bash
uv sync
cp .env.example .env          # puis remplir DATABASE_URL, GOOGLE_API_KEY, CLOUDINARY_URL
                              # et AUTH_SECRET_KEY (commande de generation dans .env.example)
# creer le role et la base si besoin (voir "Base de donnees" ci-dessous)
uv run alembic upgrade head   # cree les tables
uv run uvicorn app.main:app --reload --app-dir src
```

API sur http://127.0.0.1:8000, routes sous `/api/v1` : `GET /api/v1/health` pour verifier,
`POST /api/v1/model/scan` pour scanner une carte en photo, `POST /api/v1/users` pour creer un
compte (avec photo de profil facultative, stockee sur Cloudinary). Docs interactives sur `/docs`.

## Base de donnees

L'API se connecte avec un role dedie, `sukyan`, proprietaire de la base mais sans aucun droit
d'administration : si l'API etait compromise, l'attaquant n'aurait pas la main sur le serveur
PostgreSQL (`postgres` ne sert qu'a l'administration). Pour une nouvelle installation :

```bash
psql -U postgres -c "CREATE ROLE sukyan LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE PASSWORD 'mot_de_passe_long';"
psql -U postgres -c "CREATE DATABASE tcgscanner OWNER sukyan;"
```

puis `DATABASE_URL=postgresql+psycopg://sukyan:mot_de_passe_long@localhost:5432/tcgscanner`.
Etant proprietaire de la base, `sukyan` peut creer les tables (`alembic upgrade head`).

## Photos de profil (Cloudinary)

Les photos de profil sont envoyees sur Cloudinary par le backend (`repositories/avatar_repo.py`,
envoi signe : le secret ne quitte jamais l'API). A l'envoi, Cloudinary les redresse, les reduit a
512 px et les reencode en WebP : l'image stockee n'a plus de metadonnees (EXIF : position GPS,
telephone, date). La table `users` garde leur identifiant (`avatar_public_id`, pour les
supprimer) et leur adresse HTTPS (`avatar_url`, renvoyee telle quelle par l'API).

`CLOUDINARY_URL` (console Cloudinary, page API Keys) : `cloudinary://<API Key>:<API Secret>@<Cloud name>`.
Sur le compte Cloudinary, activer la double authentification et les "strict transformations"
(Settings > Security) : sans elles, n'importe qui peut demander par URL des variantes d'une
image (`w_4000`...) et consommer les credits du compte. L'app sert l'image stockee telle quelle,
elle n'en a pas besoin.

## Connexion

`POST /api/v1/auth/login` (ou l'inscription, qui connecte directement) pose deux cookies
HttpOnly, SameSite=Lax, geres par [AuthX](https://authx.yezz.me) :

| Cookie | Jeton | Duree | Envoye a |
|---|---|---|---|
| `sukyan_access` | jeton d'acces (JWT) | `AUTH_ACCESS_TOKEN_MINUTES` (15 min) | toute l'API |
| `sukyan_refresh` | jeton de renouvellement (JWT) | `AUTH_REFRESH_TOKEN_DAYS` (7 j) | `/api/v1/auth` seulement |

- `GET /api/v1/users/me` : le compte connecte, ou 401.
- `POST /api/v1/auth/refresh` : echange le jeton de renouvellement contre une nouvelle paire.
  Le front l'appelle tout seul quand une requete repond 401.
- `POST /api/v1/auth/logout` : revoque la session en base et efface les cookies.

**Rotation et detection du vol** (`services/auth_service.py`, table `refresh_tokens`) :
- un jeton de renouvellement ne sert qu'une fois ;
- si un jeton deja consomme revient, il a ete copie : toute la session (la "famille" de jetons
  nee a la connexion) est revoquee ;
- exception : moins de 10 s apres sa consommation, c'est un autre onglet qui renouvelle en meme
  temps, la requete est simplement ignoree (204).

Pas de jeton CSRF : SameSite=Lax empeche deja un autre site d'envoyer ces cookies avec un POST,
et l'API refuse les POST venus d'un autre site (voir "Securite").
En production (HTTPS), passer `AUTH_COOKIE_SECURE=true`.

Le front React est dans `../app`. Le backend l'autorise via CORS : origines dans `CORS_ORIGINS`
(`.env`, liste JSON ; par defaut `["http://localhost:5173"]`, le serveur de dev Vite). Ne jamais y mettre `"*"` :
avec les cookies, n'importe quel site pourrait appeler l'API au nom de l'utilisateur connecte.

## Securite

- **Limites de debit** (`api/rate_limits.py`, `RateLimiter` d'AuthX), par adresse IP : connexion
  10 essais par minute, inscription 5 par 10 minutes, renouvellement 30 par minute. Au-dela :
  429 "Trop de tentatives. Reessaie dans X min." avec l'en-tete `Retry-After`. Le scan n'est pas
  limite (choix assume, voir plus bas).
- **Origine verifiee** (`api/middlewares.py`) : un POST, PUT, PATCH ou DELETE envoye par un
  navigateur depuis un autre site que le front (`CORS_ORIGINS`) ou que l'API elle-meme (Swagger)
  recoit 403 "Origine refusée.". Sans ce controle, un autre site pourrait soumettre le formulaire
  d'inscription et connecter la victime a un compte choisi par l'attaquant.
- **En-tetes de securite** sur toutes les reponses : `X-Content-Type-Options: nosniff`,
  `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`.
- **Jetons de renouvellement expires** supprimes a chaque connexion du compte.

Risques acceptes, sans protection pour l'instant :
- le scan est ouvert a tous et illimite : un script peut vider le quota Gemini ;
- l'inscription dit si un email ou un pseudo est deja pris (ergonomie), freinee par sa limite ;
- un jeton d'acces vole reste valable 15 minutes au plus, meme apres la deconnexion (principe
  d'un JWT court) ;
- la photo de scan part chez Gemini avec ses metadonnees (GPS) ; elle n'est pas stockee ;
- en developpement, `/docs` est public ;
- `orjson` 3.13.0 (dependance indirecte de langsmith et langgraph-sdk) a des failles connues sans
  correctif publie (decembre 2026). Il ne sert ni au traçage LangSmith tant qu'il est desactive
  (pas de variable `LANGSMITH_*`), ni au SDK du serveur LangGraph, que l'app n'utilise pas.
  Relancer l'audit des dependances de temps en temps :
  `uv export --format requirements-txt --no-hashes --no-emit-project > req.txt` puis
  `uvx pip-audit -r req.txt --disable-pip --no-deps`.

## Avant la mise en production

- HTTPS partout : `AUTH_COOKIE_SECURE=true`, HSTS, et une politique CSP sur l'hebergement du front.
- Derriere un proxy (Nginx, hebergeur...) : lancer uvicorn avec
  `--proxy-headers --forwarded-allow-ips=<IP du proxy>`, sinon les limites de debit voient tout
  le monde avec l'IP du proxy, et la verification d'origine ne reconnait pas l'adresse publique.
- Avec plusieurs workers ou plusieurs serveurs : stocker les compteurs des limites dans Redis
  (backend du `RateLimiter` d'AuthX). Ils sont aujourd'hui en memoire, propres a chaque processus.
- Couper `/docs`, `/redoc` et `/openapi.json` (`FastAPI(docs_url=None, ...)`).
- Mots de passe forts pour `postgres` et `sukyan` ; `listen_addresses = 'localhost'` dans
  `postgresql.conf` si la base est sur la meme machine que l'API.

## Structure

Decoupage par couche : une requete descend `api/` -> `services/` -> `repositories/`.

```
src/app/
  main.py               # creation de l'app : middlewares, CORS, routes, handlers d'erreurs
  api/
    exception_handlers.py  # erreurs metier -> reponses HTTP {"detail": ...} (et 429)
    rate_limits.py      # limites de debit des routes de connexion (AuthX)
    middlewares.py      # en-tetes de securite, verification de l'origine
  api/v1/
    router.py           # regroupe les endpoints sous /api/v1
    endpoints/          # routes HTTP, un fichier par ressource (health, model, users, auth)
  api/session_cookie.py # pose / efface les cookies de session (via AuthX)
  api/dependencies.py   # dependances FastAPI partagees (Depends)
  api/uploads.py        # lecture bornee des fichiers envoyes (scan, photo de profil)
  core/                 # transverse : config (Settings), database, security (hachage des mots
                        # de passe, config AuthX des jetons), exceptions
  models/               # modeles ORM (tables), un par fichier (user.py, refresh_token.py)
  schemas/              # schemas Pydantic d'entree/sortie, un type par fichier, par domaine :
                        # auth/, card/, scan/, user/ (import : from app.schemas import X)
  services/             # logique metier, un fichier par cas d usage (scan, card, user,
                        # auth : connexion, rotation des jetons, deconnexion)
  repositories/         # acces aux donnees : base (user_repo.py, refresh_token_repo.py),
                        # Cloudinary (avatar_repo.py : photos de profil),
                        # API externes (card_repo.py : TCGdex -> CardInfo)
  llm/                  # agent Gemini : agent.py (construction), runner.py (seul a l appeler),
                        # prompts (prompt_system/), tools (tools/)
  utils/                # fonctions pures reutilisables (image.py : format et taille max)
migrations/             # migrations Alembic (alembic.ini a la racine)
tests/                  # pytest (tests/tcgdex_cases.py : cartes a tester, tirees de TCGdex)
```

## Tests

```bash
uv run pytest                 # toutes les extensions (~550 cartes, environ 2-3 min)
uv run pytest -k "ex/ex8"     # une seule extension (bloc/extension)
```

Les tests appellent TCGdex en ligne (Internet requis). Pour 3 cartes par extension (premiere,
milieu, derniere officielle) de chaque bloc, sauf Pokemon Pocket, ils verifient que la recherche
retrouve la carte a partir de son nom et de son numero. Une carte sans prix Cardmarket ne fait pas
echouer le test : elle est listee a la fin, section "Prix absents (TCGdex)".
