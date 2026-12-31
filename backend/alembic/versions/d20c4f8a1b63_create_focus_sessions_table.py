"""Create focus sessions table.

Revision ID: d20c4f8a1b63
Revises: f87bf16f5a17
"""
from typing import Sequence, Union

from alembic import context, op
import sqlalchemy as sa


revision: str = "d20c4f8a1b63"
down_revision: Union[str, Sequence[str], None] = "f87bf16f5a17"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    if context.is_offline_mode():
        _create_focus_sessions_table()
        return

    inspector = sa.inspect(op.get_bind())
    if not inspector.has_table("focus_sessions"):
        _create_focus_sessions_table()
        inspector = sa.inspect(op.get_bind())
    else:
        required_columns = {"id", "duration_minutes", "mode", "completed", "created_at", "owner_id"}
        existing_columns = {column["name"] for column in inspector.get_columns("focus_sessions")}
        missing_columns = required_columns - existing_columns
        if missing_columns:
            raise RuntimeError(
                "Existing focus_sessions table is missing required columns: "
                + ", ".join(sorted(missing_columns))
            )

    indexes = {index["name"] for index in inspector.get_indexes("focus_sessions")}
    index_name = op.f("ix_focus_sessions_id")
    if index_name not in indexes:
        op.create_index(index_name, "focus_sessions", ["id"], unique=False)


def _create_focus_sessions_table() -> None:
    op.create_table(
        "focus_sessions",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("duration_minutes", sa.Integer(), nullable=False),
        sa.Column("mode", sa.String(), nullable=True),
        sa.Column("completed", sa.Boolean(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=True),
        sa.Column("owner_id", sa.Integer(), nullable=True),
        sa.ForeignKeyConstraint(["owner_id"], ["users.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_focus_sessions_id"), "focus_sessions", ["id"], unique=False)


def downgrade() -> None:
    op.drop_index(op.f("ix_focus_sessions_id"), table_name="focus_sessions")
    op.drop_table("focus_sessions")
