# TcgScanner - backend

Backend FastAPI + PostgreSQL (SQLAlchemy 2.0, migrations Alembic) + assistant LLM Gemini (LangChain).
Conventions dans `docs/fastapi-backend-SKILL.md`.

## Demarrer

```bash
uv sync
cp .env.example .env          # puis remplir DATABASE_URL (mot de passe Postgres) et GOOGLE_API_KEY
# creer la base si besoin :   psql -U postgres -c "CREATE DATABASE tcgscanner;"
uv run alembic upgrade head   # cree les tables
uv run uvicorn app.main:app --reload --app-dir src
```

API sur http://127.0.0.1:8000, routes sous `/api/v1` : `GET /api/v1/health` pour verifier,
`POST /api/v1/model/chat` pour parler a l assistant, `POST /api/v1/model/scan` pour scanner une
carte en photo. Docs interactives sur `/docs`.

Le front React est dans `../app`. Le backend l'autorise via CORS : origines dans `CORS_ORIGINS`
(`.env`, liste JSON ; par defaut `["http://localhost:5173"]`, le serveur de dev Vite).

## Structure

Decoupage par couche : une requete descend `api/` -> `services/` -> `repositories/`.

```
src/app/
  main.py               # creation de l'app : CORS, montage de l'API et des handlers d'erreurs
  api/
    exception_handlers.py  # erreurs metier -> reponses HTTP {"detail": ...}
  api/v1/
    router.py           # regroupe les endpoints sous /api/v1
    endpoints/          # routes HTTP, un fichier par ressource (health.py, model.py)
  core/                 # transverse : config (Settings), database, exceptions metier
  models/               # modeles ORM (tables), un par fichier (user.py)
  schemas/              # schemas Pydantic d'entree/sortie, un type par fichier
  services/             # logique metier, un fichier par cas d usage (chat, scan, card)
  repositories/         # acces aux donnees : base, API externes (card_repo.py : TCGdex -> CardInfo)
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
