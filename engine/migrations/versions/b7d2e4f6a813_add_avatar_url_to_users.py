"""add avatar_url to users

Revision ID: b7d2e4f6a813
Revises: 5e7a3c9d1f20
Create Date: 2026-12-13 00:50:00.000000

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

# revision identifiers, used by Alembic.
revision: str = "b7d2e4f6a813"
down_revision: str | Sequence[str] | None = "5e7a3c9d1f20"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Garde aussi l'adresse HTTPS de la photo de profil (secure_url de Cloudinary), a cote de son
    identifiant. Les comptes qui ont deja une photo sont a completer a part (l'adresse vient de
    Cloudinary)."""
    op.add_column("users", sa.Column("avatar_url", sa.String(length=255), nullable=True))


def downgrade() -> None:
    """Supprime la colonne avatar_url."""
    op.drop_column("users", "avatar_url")
