---
name: fastapi-backend
description: Conventions d'architecture et de clean code pour un backend Python/FastAPI avec SQLAlchemy, Pydantic et uv. À lire avant d'écrire ou de relire du code FastAPI (routers, services, schémas, accès données).
---

# Backend FastAPI — architecture & clean code

Ces règles priment sur les réflexes par défaut. En cas de conflit avec une convention déjà en place dans le repo, suivre le repo et le signaler.

## Découpage par domaine, pas par type

Organiser le code par fonctionnalité métier, pas par nature technique. Éviter un dossier `routers/` global qui grossit sans fin.

```
src/
  app/
    main.py              # création de l'app, montage des routers, handlers d'exceptions
    core/                # config, sécurité, dépendances transverses
    db/                  # session, base ORM, migrations
    <domaine>/           # ex: users, orders, auth
      router.py          # endpoints HTTP (couche mince)
      schemas.py         # contrats Pydantic (entrée/sortie API)
      models.py          # modèles ORM
      service.py         # logique métier
      repository.py      # accès aux données
      exceptions.py      # erreurs métier du domaine
```

Chaque domaine est autonome. Une dépendance entre domaines passe par la couche service de l'autre domaine, jamais par ses modèles ORM directement.

## Trois couches, responsabilités strictes

- **Router** : traduit HTTP ↔ métier. Il lit la requête, appelle un service, renvoie un schéma. Aucune logique métier, aucune requête DB directe. Déclare toujours `response_model` et le `status_code`.
- **Service** : toute la logique métier. **Doit rester agnostique du framework** : il n'importe ni `fastapi`, ni `Request`/`Response`, ni `HTTPException`. Il lève des exceptions métier (`exceptions.py`). C'est ce qui le rend testable sans client HTTP.
- **Repository** : seul endroit qui parle à la base. Renvoie des modèles ORM ou des types simples, jamais des schémas Pydantic.

Si une fonction de service doit lever une `HTTPException`, c'est le signe que la logique est au mauvais endroit.

## Schémas Pydantic ≠ modèles ORM

Ne jamais renvoyer un modèle ORM depuis un endpoint. Toujours passer par un schéma de sortie. Séparer les schémas par intention : `UserCreate`, `UserUpdate`, `UserRead` — ne pas réutiliser un seul schéma fourre-tout pour l'entrée et la sortie (fuite de champs comme `hashed_password`, `is_admin`).

## SQLAlchemy (style 2.0, async)

- Style 2.0 uniquement : `DeclarativeBase`, colonnes typées `Mapped[...]` + `mapped_column()`, requêtes via `select()`. Pas d'API legacy `session.query(...)`.
- Async de bout en bout : `create_async_engine` + driver async (ex. `asyncpg`), `async_sessionmaker(expire_on_commit=False)`, `AsyncSession` fournie par dépendance et fermée en fin de requête.
- Le lazy loading ne fonctionne pas sous async : charger les relations explicitement avec `selectinload`/`joinedload`. Traquer les N+1.
- Une transaction = une requête HTTP (unit of work). Le `commit` se fait à la frontière du service, pas dispersé dans le repository.
- Les requêtes vivent dans le repository, jamais dans un router ou un service.

## Pydantic v2

- API v2 : `model_validate` / `model_dump`, `ConfigDict`, `field_validator` / `model_validator`. Pas de `.dict()`, `.parse_obj()` ni `class Config` (v1).
- Construire un schéma de sortie depuis un ORM via `model_config = ConfigDict(from_attributes=True)`.
- Valider au bord avec `Field(...)` (contraintes `gt`, `max_length`, etc.) et des types annotés (`EmailStr`, `Annotated[...]`), plutôt que des vérifications manuelles dans le service.

## Éviter les duplications (DRY)

- Repository CRUD générique paramétré par le modèle (`BaseRepository[Model]`) ; chaque domaine n'écrit que ses requêtes spécifiques.
- Schémas de base factorisés (`OrmBase` avec `from_attributes`, `TimestampSchema`) dont héritent les schémas concrets.
- Dépendances réutilisables pour ce qui revient partout : paramètres de pagination, utilisateur courant, session DB.
- Avant d'écrire une requête ou une validation, vérifier qu'une version générique n'existe pas déjà. Factoriser dès la 2ᵉ répétition, pas avant (pas d'abstraction prématurée).

## Lisibilité : syntaxe claire et simple

Le code est lu bien plus souvent qu'écrit. Toujours choisir la version la plus simple qui résout le problème.

- Préférer une forme explicite à une astuce dense : pas de compréhension imbriquée, de one-liner clever ni de ternaire à rallonge si une version un peu plus longue se lit mieux d'un coup d'œil.
- Nommer explicitement variables et fonctions, sans abréviations. Un bon nom économise un commentaire.
- Fonctions courtes à responsabilité unique. Utiliser l'*early return* (`guard clauses`) pour aplatir l'imbrication de `if`/`else` plutôt que d'enfoncer la logique.
- Type hints partout : ils documentent l'intention et servent de garde-fou.
- Commenter le *pourquoi* (une décision non évidente), jamais le *quoi* que le code dit déjà.
- Éviter la magie implicite : pas de `*args`/`**kwargs` fourre-tout, d'imports en étoile ni de métaprogrammation quand une approche directe suffit.

## Gestion des erreurs centralisée

Les services lèvent des exceptions métier typées. Les mapper vers des réponses HTTP via des `exception_handler` enregistrés dans `main.py`, pas avec des `try/except HTTPException` éparpillés. Renvoyer une enveloppe d'erreur cohérente (code, message) sur tout le projet.

```python
class UserNotFound(Exception):
    def __init__(self, user_id: int):
        self.user_id = user_id


@app.exception_handler(UserNotFound)
async def _(request, exc):
    return JSONResponse(status_code=404, content={"detail": f"user {exc.user_id} introuvable"})
```

## Injection de dépendances

Session DB, utilisateur courant, settings : toujours via `Depends`, jamais en global importé au niveau module. Ça rend chaque dépendance remplaçable dans les tests via `app.dependency_overrides`.

## Discipline async

Une route `async def` ne doit jamais bloquer l'event loop. Soit tout le chemin est async (driver DB async, client HTTP async), soit on isole l'appel bloquant avec `run_in_threadpool`. Ne pas mélanger un driver synchrone dans une route async sans l'isoler. Ne pas rendre une route `async` si elle n'attend rien d'asynchrone.

## Environnement & dépendances avec uv

- Gérer l'environnement et les dépendances avec **uv** : `uv init`, `uv add fastapi sqlalchemy ...`, outils de dev dans un groupe à part (`uv add --dev pytest ruff`). Committer `pyproject.toml` **et** `uv.lock`.
- Figer la version de Python avec `uv python pin` (fichier `.python-version`).
- Lancer les commandes via `uv run` (`uv run uvicorn app.main:app --reload`, `uv run pytest`) et documenter ces commandes dans `CLAUDE.md`.
- Config applicative : une seule classe `Settings(BaseSettings)` (pydantic-settings) qui lit l'environnement, injectée via `Depends`. Aucun `os.environ[...]` dispersé dans le code. Aucun secret ni valeur par défaut sensible en dur ; `.env` hors du dépôt.

## Tests

Comme le service est agnostique du framework, le tester en direct (appels de fonctions) pour la logique métier. Réserver `TestClient`/`httpx.AsyncClient` aux tests d'intégration des routes. Surcharger les dépendances (DB, auth) plutôt que de monkeypatcher.

## Signaux de revue

À signaler en priorité : logique métier dans un router, modèle ORM renvoyé tel quel, `HTTPException` dans un service, `response_model` absent, accès DB hors repository, API SQLAlchemy legacy (`session.query`) ou Pydantic v1 (`.dict()`, `class Config`), lazy loading sous async / N+1, requête ou validation dupliquée au lieu d'être factorisée, syntaxe inutilement dense ou imbriquée, nom obscur, secret en dur, route `async` qui bloque. Ignorer le style pur.
