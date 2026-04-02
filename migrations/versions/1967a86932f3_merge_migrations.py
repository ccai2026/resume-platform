"""merge migrations

Revision ID: 1967a86932f3
Revises: add_password_optimize, add_structured_fields
Create Date: 2026-03-05 22:28:54.887851

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '1967a86932f3'
down_revision = ('add_password_optimize', 'add_structured_fields')
branch_labels = None
depends_on = None


def upgrade():
    pass


def downgrade():
    pass
