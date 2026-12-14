"""create portfolio_cards table

Revision ID: c4e8f1a2d6b9
Revises: b7d2e4f6a813
Create Date: 2026-12-14 18:00:00.000000

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

# revision identifiers, used by Alembic.
revision: str = "c4e8f1a2d6b9"
down_revision: str | Sequence[str] | None = "b7d2e4f6a813"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Cree la table portfolio_cards (voir src/app/models/portfolio_card.py)."""
    op.create_table(
        "portfolio_cards",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("card_id", sa.String(length=64), nullable=False),
        sa.Column("language", sa.String(length=8), nullable=False),
        sa.Column("name", sa.String(length=100), nullable=False),
        sa.Column("set_name", sa.String(length=100), nullable=False),
        sa.Column("number", sa.String(length=20), nullable=False),
        sa.Column("image_url", sa.String(length=255), nullable=True),
        sa.Column("condition", sa.String(length=2), nullable=False),
        sa.Column("price_trend", sa.Numeric(precision=10, scale=2), nullable=True),
        sa.Column("estimated_price", sa.Numeric(precision=10, scale=2), nullable=True),
        sa.Column(
            "added_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_portfolio_cards_user_id", "portfolio_cards", ["user_id"])


def downgrade() -> None:
    """Supprime la table portfolio_cards (et son index)."""
    op.drop_index("ix_portfolio_cards_user_id", table_name="portfolio_cards")
    op.drop_table("portfolio_cards")
