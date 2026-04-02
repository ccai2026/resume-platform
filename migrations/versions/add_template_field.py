"""add template field to resume

Revision ID: add_template_field
Revises: 88cebadbd306
Create Date: 2024-03-08 10:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'add_template_field'
down_revision = '88cebadbd306'
branch_labels = None
depends_on = None


def upgrade():
    # 添加模板字段，默认为 'professional'
    op.add_column('resume', sa.Column('template', sa.String(50), nullable=True, server_default='professional'))


def downgrade():
    op.drop_column('resume', 'template')
