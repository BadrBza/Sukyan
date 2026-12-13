"""store avatars on cloudinary

Revision ID: 5e7a3c9d1f20
Revises: 8c1f4d2a9b3e
Create Date: 2026-12-13 00:30:00.000000

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

# revision identifiers, used by Alembic.
revision: str = "5e7a3c9d1f20"
down_revision: str | Sequence[str] | None = "8c1f4d2a9b3e"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """La photo de profil n'est plus un fichier local mais une image Cloudinary : la colonne
    garde son identifiant (public_id, ex. "sukyan/avatars/<uuid>"), plus long qu'un nom de
    fichier. Les valeurs existantes ne sont pas converties ici : les photos deja envoyees sont
    a migrer a part (envoi sur Cloudinary, puis mise a jour de la colonne)."""
    with op.batch_alter_table("users") as batch:
        batch.alter_column(
            "avatar_filename",
            new_column_name="avatar_public_id",
            existing_type=sa.String(length=64),
            type_=sa.String(length=128),
            existing_nullable=True,
        )


def downgrade() -> None:
    """Revient au nom de fichier local (les valeurs ne sont pas reconverties)."""
    with op.batch_alter_table("users") as batch:
        batch.alter_column(
            "avatar_public_id",
            new_column_name="avatar_filename",
            existing_type=sa.String(length=128),
            type_=sa.String(length=64),
            existing_nullable=True,
        )
