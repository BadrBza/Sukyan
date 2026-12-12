from logging.config import fileConfig

from alembic import context

import app.models  # noqa: F401  (enregistre toutes les tables, voir models/__init__.py)
from app.core.database import Base, engine

# Affiche les messages d'Alembic dans le terminal (reglages dans alembic.ini).
if context.config.config_file_name is not None:
    fileConfig(context.config.config_file_name)

# Alembic compare ces tables a celles de PostgreSQL pour savoir quoi creer ou modifier.
with engine.connect() as connection:
    context.configure(connection=connection, target_metadata=Base.metadata)
    with context.begin_transaction():
        context.run_migrations()
