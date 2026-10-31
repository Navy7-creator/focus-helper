"""Create fleeting notes table.

Revision ID: 8f2b6c4d91a7
Revises: 1c7ef82d54df
Create Date: 2026-10-12

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "8f2b6c4d91a7"
down_revision: Union[str, Sequence[str], None] = "1c7ef82d54df"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Create the fleeting notes table."""
    op.create_table(
        "fleeting_notes",
        sa.Column("id", sa.Integer(), primary_key=True, nullable=False),
        sa.Column("content", sa.Text(), nullable=False),
        sa.Column("is_processed", sa.Boolean(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("owner_id", sa.Integer(), nullable=True),
        sa.ForeignKeyConstraint(["owner_id"], ["users.id"]),
    )


def downgrade() -> None:
    """Drop the fleeting notes table."""
    op.drop_table("fleeting_notes")
