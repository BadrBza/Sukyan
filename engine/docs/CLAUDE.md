# Sukyan - backend

## Commandes (uv)
- Installer : uv sync
- Lancer l'API : uv run uvicorn app.main:app --reload --app-dir src
- Appliquer les migrations : uv run alembic upgrade head
- Nouvelle migration apres modif d'un modele : uv run alembic revision --autogenerate -m "description"
- Lint : uv run ruff check src tests
- Tests : uv run pytest (appelle TCGdex en ligne, ~2-3 min ; une extension : -k "ex/ex8")

## Conventions
- Clean code : voir docs/fastapi-backend-SKILL.md. Ecart assume : decoupage par COUCHE (pas par domaine, comme le recommande le skill) :
  - api/v1/endpoints/ : routes HTTP (un fichier par ressource), regroupees sous /api/v1 par api/v1/router.py
  - api/ (hors v1) : exception_handlers.py (table STATUS_CODES exception metier -> code HTTP, un seul handler generique ; plus rate_limit_handler -> 429), rate_limits.py (RateLimiter AuthX par IP, branches avec dependencies=[Depends(...)] sur login, inscription, refresh), middlewares.py (SecurityHeadersMiddleware, OriginCheckMiddleware), session_cookie.py (cookies de session), dependencies.py (Depends partages), uploads.py (read_upload : lecture bornee d'un fichier multipart, MULTIPART_OVERHEAD)
  - core/ : config, database, security (hachage Argon2 des mots de passe avec pwdlib ; objet `auth` AuthX : config des jetons et cookies, dependances auth.access_token_required / auth.refresh_token_required ; ACCESS_TOKEN_TTL / REFRESH_TOKEN_TTL et create_session_tokens : seul endroit qui calcule les durees et signe les jetons, les services n'appellent jamais AuthX), exceptions metier (mappees en reponses HTTP dans api/exception_handlers.py, branche par main.py)
  - models/ : modeles ORM, un par fichier, reexportes par models/__init__.py
  - schemas/ : schemas Pydantic, un type par fichier, ranges par domaine (auth/, card/, scan/, user/) et tous reexportes par schemas/__init__.py : on importe toujours `from app.schemas import X`, jamais le chemin du fichier (sauf entre schemas, pour eviter les imports circulaires)
  - services/<nom>_service.py : logique metier, sans import de FastAPI ni de LangChain
  - repositories/<nom>_repo.py : acces aux donnees (base, API externes comme TCGdex, Cloudinary). Seul endroit qui connait le format de la source et ses erreurs : il traduit les erreurs techniques (httpx, cloudinary...) en exceptions metier (CardSourceUnavailable, AvatarStorageUnavailable)
  - Ecart assume : card_repo renvoie un schema (CardInfo, prix du marche seuls) plutot qu'un modele metier, faute de couche de modeles separee. Le service ajoute la regle metier (estimation selon l'etat)
  - llm/ : agent LangChain (agent.py), runner.py (seul module qui appelle les agents : les services passent par lui, avec des types simples), prompts (prompt_system/), tools (tools/)
  - utils/ : fonctions pures reutilisables (image.py : check_image(image, max_size) verifie taille et vrai format, pour le scan ET la photo de profil ; IMAGE_FORMATS et FORMATS_LABEL, seule liste des formats acceptes cote backend)
- La logique metier vit dans les services, jamais dans les endpoints
- Nouvelle erreur metier : une classe dans core/exceptions.py + une ligne dans STATUS_CODES (api/exception_handlers.py)
- Repository : ni commit ni rollback, la transaction appartient au service (la sortie du `with SessionLocal()` annule ce qui n'est pas commite)
- Service et repository sont des fonctions simples (pas de classes tant qu'elles n'apportent rien)
- Base de donnees en SYNCHRONE (SQLAlchemy + psycopg), tout dans src/app/core/database.py (engine, SessionLocal, Base). Ecart assume avec le skill, qui recommande l'async.
- Session : chaque fonction de service ouvre la sienne avec `with SessionLocal() as session:` et fait le commit ; le repository la recoit en parametre. Pas de Depends ni de yield.
- Une route bloquante (base de donnees, appel au LLM) s'ecrit `def` (pas `async def`) : FastAPI l'execute dans un thread.
- Toute URL ou cle d'API : un champ dans Settings (core/config.py) + une ligne dans .env.example. Jamais en dur (alembic.ini compris).
- CORS : les origines du front autorisees sont dans Settings.cors_origins (CORS_ORIGINS, liste JSON), CORSMiddleware dans main.py. Les memes origines (plus celle de l'API) sont les seules acceptees pour un POST/PUT/PATCH/DELETE qui porte un en-tete Origin (OriginCheckMiddleware, 403 sinon).
- Ordre des middlewares (main.py) : le dernier ajoute enveloppe les autres. SecurityHeaders (dehors) > CORS > OriginCheck > routes.

## LLM (src/app/llm/)
- LangChain 1.x (`create_agent`) + Gemini (`ChatGoogleGenerativeAI`), modele choisi par GEMINI_MODEL.
- Prompt system : llm/prompt_system/system.py (constante SYSTEM_PROMPT, le texte entre les triples guillemets).
- Tools : un tool = un fichier dans llm/tools/ avec une fonction typee (chaque argument en `Annotated[type, Field(description=...)]`) et un docstring ; puis une ligne dans `TOOLS` (llm/tools/__init__.py).
- Scan en un seul appel au LLM : l'agent (llm/agent.py) recoit la photo et appelle get_card avec ce qu'il lit. Entree structuree = les arguments types de get_card (nom, numero, langue, etat, tampon anniversaire 25/30), valides par Pydantic ; chaque `Field(description=...)` est lu par le modele et lui dit ou regarder sur la carte. get_card est `return_direct` (l'agent s'arrete des qu'il a repondu) et `content_and_artifact` : runner.py lit la carte trouvee (`CardInfo | None`) dans `ToolMessage.artifact` (sortie structuree), puis le service renvoie ScanOutput. Carte d'un autre jeu (One Piece, Magic...) : l'agent appelle other_game (nom du jeu, return_direct lui aussi) a la place de get_card, et runner.py leve CardNotSupported (422, "Carte One Piece : Sukyan ne reconnaît que les cartes Pokémon pour l'instant."). Aucun tool appele = carte illisible (CardUnreadable, 422). Les relances (sans le tampon, puis sans le numero) sont faites par card_service, pas par le LLM. Avec un tampon, card_repo ne garde que les extensions anniversaire de ce tampon ; dans les Collections Classiques (reeditions au numero d'origine), seul le nom est compare.
- Pas de route de question libre au LLM (l'ancienne /model/chat a ete supprimee : ouverte a tous, elle consommait le quota Gemini sans servir au front).

## Etat actuel
- PostgreSQL via SQLAlchemy 2.0 (synchrone, pilote psycopg). Tables :
  - users (id, username unique, email unique en minuscules, hashed_password Argon2, avatar_public_id, avatar_url, created_at/updated_at remplis par PostgreSQL). Migrations 297ea86cb40c, 5e7a3c9d1f20 (avatar_filename -> avatar_public_id, String(128)) puis b7d2e4f6a813 (avatar_url, String(255)).
  - refresh_tokens (jti unique, family_id, user_id -> users ON DELETE CASCADE, expires_at, used_at, revoked_at, created_at). Le jeton lui-meme n'est jamais stocke, seulement son jti. Migration 8c1f4d2a9b3e.
- Photos de profil : sur Cloudinary (CLOUDINARY_URL), envoyees uniquement par repositories/avatar_repo.py (envoi signe depuis le backend, identifiants lus dans CLOUDINARY_URL par avatar_repo._account et passes a chaque appel ; pas de config globale du SDK). public_id aleatoire sukyan/avatars/<uuid>, allowed_formats jpg/png/webp, transformation a l'envoi (angle exif, 512x512 crop limit, fetch_format webp DANS la transformation : le parametre format de l'envoi est ignore quand il y a une transformation ; plus d'EXIF dans l'image stockee), timeout 15 s. BadRequest de Cloudinary -> InvalidImage (400), autre erreur -> AvatarStorageUnavailable (503). avatar_repo.save renvoie StoredAvatar(public_id, url) : la table garde les deux (public_id pour destroy, url = secure_url de Cloudinary, renvoyee telle quelle dans UserRead.avatar_url). Si le compte n'est pas cree apres l'envoi, user_service supprime la photo (avatar_repo.delete ne leve jamais). L'API ne sert plus aucun fichier (plus de /media).
- Base : l'API se connecte avec le role sukyan (NOSUPERUSER NOCREATEDB NOCREATEROLE), proprietaire de la base et des tables ; postgres ne sert qu'a l'administration.
- Routes : POST /api/v1/model/scan (photo d'une carte ; 400 image refusee, 422 carte illisible ou d'un autre jeu, 429 apres 10 scans par minute par IP, 503 LLM ou TCGdex indisponible), POST /api/v1/users (inscription, multipart : username, email, password, avatar facultatif ; 201 UserRead + cookies de session, 400 photo refusee, 409 email/pseudo pris, 422 champ invalide, 429 apres 5 inscriptions en 10 min par IP, 503 Cloudinary indisponible), GET /api/v1/users/me (401 sans jeton d'acces valide), POST /api/v1/auth/login (JSON LoginInput ; 401 meme message si email inconnu ou mauvais mot de passe ; 429 apres 10 essais par minute par IP), POST /api/v1/auth/refresh (204 ; 429 apres 30 par minute), POST /api/v1/auth/logout (204).
- Sessions (AuthX + services/auth_service.py) : jeton d'acces JWT court (AUTH_ACCESS_TOKEN_MINUTES, cookie sukyan_access, Path=/) et jeton de renouvellement JWT (AUTH_REFRESH_TOKEN_DAYS, cookie sukyan_refresh, Path=/api/v1/auth), HttpOnly, SameSite=Lax, CSRF AuthX desactive. Rotation : chaque refresh consomme le jeton (used_at) et en cree un dans la meme famille ; un jeton deja consomme rejoue apres REUSE_GRACE (10 s) = vol suppose, toute la famille est revoquee (logger.warning). Logout revoque la famille. Les erreurs de jeton d'AuthX (AuthXException) deviennent des 401 "Tu n'es pas connecté." (api/exception_handlers.py).
- Front : React + TypeScript (Vite) dans ../app, appelle l'API via VITE_API_URL ; types TS ecrits a la main dans app/src/features/<domaine>/ (api/ et types.ts), a mettre a jour quand un schema Pydantic change. VITE_API_URL doit etre http://localhost:8000 (meme site que le front, sinon le navigateur bloque les cookies de session).

- Tests : tests/test_card_search.py appelle card_service directement (sans Gemini) sur 3 cartes de chaque extension TCGdex (liste construite par tests/tcgdex_cases.py, hors Pokemon Pocket). Carte non trouvee = echec ; prix absent = liste en fin de run.

## Gotchas
- DATABASE_URL, GOOGLE_API_KEY, CLOUDINARY_URL (URL complete cloudinary://key:secret@cloud) et AUTH_SECRET_KEY sont obligatoires dans .env (copier .env.example), sinon l'API refuse de demarrer. Leur contenu n'est pas verifie (pas de validateur) : une CLOUDINARY_URL incomplete ne se voit qu'au premier envoi de photo (503). Settings a hide_input_in_errors=True : une valeur refusee n'apparait jamais dans l'erreur.
- Les reponses 422 n'incluent pas la valeur envoyee ("input") : handler RequestValidationError dans api/exception_handlers.py, pour qu'un mot de passe refuse ne revienne jamais en clair
- AUTH_SECRET_KEY : longue et aleatoire (commande dans .env.example) ; rien n'empeche de demarrer avec une cle faible. Changer la cle deconnecte tout le monde.
- Limites de debit en memoire (InMemoryBackend d'AuthX) : propres a chaque processus, remises a zero au redemarrage. Cle = request.client.host : derriere un proxy, lancer uvicorn avec --proxy-headers --forwarded-allow-ips. RateLimitExceeded herite d'AuthXException : son handler (429) doit rester enregistre a part, sinon il deviendrait un 401.
- Un corps JSON illisible est refuse (422) avant les dependances, donc avant la limite de debit : sans consequence, aucun mot de passe n'est verifie.
- La route /auth/refresh construit elle-meme sa reponse 401 (JSONResponse) : une exception passee au handler perdrait les Set-Cookie qui effacent les cookies.
- Les migrations ont ete ecrites a la main (alembic revision sans --autogenerate ne se connecte pas a la base) ; verifier ensuite avec uv run alembic check
- Les tables sont gerees par Alembic, pas de create_all : toute modif d'un modele = une nouvelle migration
- Un nouveau modele doit etre importe dans models/__init__.py (que migrations/env.py importe) pour que l'autogenerate le voie
- Ouvrir le front sur http://localhost:5173 : 127.0.0.1:5173 est une autre origine, bloquee par CORS sauf si on l'ajoute a CORS_ORIGINS
- Tools : LangChain ne transmet pas a Gemini les contraintes Pydantic (ge/le, max_length...). Elles restent verifiees cote serveur (l'erreur est renvoyee au LLM), mais il faut les repeter dans la description du Field pour que le modele les connaisse.
