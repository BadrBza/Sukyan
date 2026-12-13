# Sukyan

Application qui reconnait une carte a collectionner (TCG) a partir d'une photo et affiche
ses informations et son prix.

| Dossier   | Contenu                                                               |
| --------- | --------------------------------------------------------------------- |
| `app/`    | Front React + TypeScript (Vite, Tailwind CSS, React Router)           |
| `engine/` | Backend FastAPI (SQLAlchemy + Alembic, LangChain + Modèle LLM, AuthX) |

Services externes : PostgreSQL (comptes), modèle LLM , TCGdex (cartes et
prix), Cloudinary (photos de profil).

## Prerequis

- Python 3.12+ et [uv](https://docs.astral.sh/uv/)
- Node.js 20.19+ ou 22.12+ et npm
- PostgreSQL
- Une cle d'API de LLM et un compte Cloudinary

## Installation

### Base de donnees

L'API se connecte avec un role dedie, sans droits d'administration :

```bash
psql -U postgres -c "CREATE ROLE sukyan LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE PASSWORD 'mot_de_passe_long';"
psql -U postgres -c "CREATE DATABASE tcgscanner OWNER sukyan;"
```

### Backend

```bash
cd engine
uv sync
cp .env.example .env        # remplir les valeurs (explications dans le fichier)
uv run alembic upgrade head # cree les tables
uv run uvicorn app.main:app --reload --app-dir src
```

API sur http://localhost:8000, routes sous `/api/v1`, documentation sur `/docs`.

### Front

```bash
cd app
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:8000
npm run dev
```

Ouvrir http://localhost:5173, et pas `127.0.0.1` : c'est une autre origine, refusee par le CORS
et par les cookies de connexion.

## Commandes utiles

```bash
# engine/
uv run ruff check src && uv run ruff format --check src
uv run alembic revision -m "..."   # nouvelle migration (ecrite a la main)

# app/
npm run lint
npm run build
```
