"""Tout ce qui concerne la connexion a PostgreSQL."""

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.core.config import get_settings

# La connexion a PostgreSQL : creee une seule fois, partagee par toute l'application.
engine = create_engine(get_settings().database_url)

# Fabrique de sessions. Utilisation dans un service :
#
#     with SessionLocal() as session:
#         session.add(user)
#         session.commit()
SessionLocal = sessionmaker(engine)


class Base(DeclarativeBase):
    """Classe mere de tous les modeles : `class User(Base)` declare une table."""
