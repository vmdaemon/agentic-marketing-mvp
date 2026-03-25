"""add campaign sent_at

Revision ID: 9a4f6aa1ce21
Revises: 6b2f1a9c2c12
Create Date: 2026-03-25

"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op


revision: str = "9a4f6aa1ce21"
down_revision: Union[str, Sequence[str], None] = "6b2f1a9c2c12"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "campaigns",
        sa.Column("sent_at", sa.DateTime(timezone=True), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("campaigns", "sent_at")
