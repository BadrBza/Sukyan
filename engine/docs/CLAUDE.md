# TcgScanner - backend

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
  - core/ : config, database, exceptions metier (mappees en reponses HTTP dans api/exception_handlers.py, branche par main.py)
  - models/ : modeles ORM, un par fichier, reexportes par models/__init__.py
  - schemas/ : schemas Pydantic, un type par fichier, reexportes par schemas/__init__.py (`from app.schemas import X`)
  - services/<nom>_service.py : logique metier, sans import de FastAPI ni de LangChain
  - repositories/<nom>_repo.py : acces aux donnees (base, API externes comme TCGdex). Seul endroit qui connait le format de la source et ses erreurs : il traduit les erreurs techniques (httpx...) en exceptions metier (CardSourceUnavailable)
  - Ecart assume : card_repo renvoie un schema (CardInfo, prix du marche seuls) plutot qu'un modele metier, faute de couche de modeles separee. Le service ajoute la regle metier (estimation selon l'etat)
  - llm/ : agent LangChain (agent.py), runner.py (seul module qui appelle les agents : les services passent par lui, avec des types simples), prompts (prompt_system/), tools (tools/)
  - utils/ : fonctions pures reutilisables (image.py)
- La logique metier vit dans les services, jamais dans les endpoints
- Service et repository sont des fonctions simples (pas de classes tant qu'elles n'apportent rien)
- Base de donnees en SYNCHRONE (SQLAlchemy + psycopg), tout dans src/app/core/database.py (engine, SessionLocal, Base). Ecart assume avec le skill, qui recommande l'async.
- Session : chaque fonction de service ouvre la sienne avec `with SessionLocal() as session:` et fait le commit ; le repository la recoit en parametre. Pas de Depends ni de yield.
- Une route bloquante (base de donnees, appel au LLM) s'ecrit `def` (pas `async def`) : FastAPI l'execute dans un thread.
- Toute URL ou cle d'API : un champ dans Settings (core/config.py) + une ligne dans .env.example. Jamais en dur (alembic.ini compris).
- CORS : les origines du front autorisees sont dans Settings.cors_origins (CORS_ORIGINS, liste JSON), CORSMiddleware dans main.py.

## LLM (src/app/llm/)
- LangChain 1.x (`create_agent`) + Gemini (`ChatGoogleGenerativeAI`), modele choisi par GEMINI_MODEL.
- Prompt system : llm/prompt_system/system.py (constante SYSTEM_PROMPT, le texte entre les triples guillemets).
- Tools : un tool = un fichier dans llm/tools/ avec son schema d'entree Pydantic (`args_schema`, un `Field(description=...)` par argument), une fonction typee et un docstring ; puis une ligne dans `TOOLS` (llm/tools/__init__.py).
- Entree et sortie du modele structurees dans schemas/ : ChatInput (ce qui entre) et ChatOutput (ce que Gemini doit renvoyer, impose via `response_format` de create_agent et valide par LangChain). Chaque `Field(description=...)` est lu par le modele.

## Etat actuel
- PostgreSQL via SQLAlchemy 2.0 (synchrone, pilote psycopg). Une table : users (id, name, email unique, hashed_password), pas encore de route.
- Routes : GET /api/v1/health, POST /api/v1/model/chat (sans memoire de conversation), POST /api/v1/model/scan (photo d une carte).
- Front : React + TypeScript (Vite) dans ../app, appelle l'API via VITE_API_URL ; types TS ecrits a la main dans app/src/api/<domaine>.ts, a mettre a jour quand un schema Pydantic change.

- Tests : tests/test_card_search.py appelle card_service directement (sans Gemini) sur 3 cartes de chaque extension TCGdex (liste construite par tests/tcgdex_cases.py, hors Pokemon Pocket). Carte non trouvee = echec ; prix absent = liste en fin de run.

## Gotchas
- DATABASE_URL et GOOGLE_API_KEY sont obligatoires dans .env (copier .env.example), sinon l'API refuse de demarrer
- Les tables sont gerees par Alembic, pas de create_all : toute modif d'un modele = une nouvelle migration
- Un nouveau modele doit etre importe dans models/__init__.py (que migrations/env.py importe) pour que l'autogenerate le voie
- Ouvrir le front sur http://localhost:5173 : 127.0.0.1:5173 est une autre origine, bloquee par CORS sauf si on l'ajoute a CORS_ORIGINS
- Tools : LangChain ne transmet pas a Gemini les contraintes Pydantic (ge/le, max_length...). Elles restent verifiees cote serveur (l'erreur est renvoyee au LLM), mais il faut les repeter dans la description du Field pour que le modele les connaisse.
