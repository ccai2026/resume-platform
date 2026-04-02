"""add structured resume fields

Revision ID: add_structured_fields
Revises: 
Create Date: 2026-03-05

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'add_structured_fields'
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    # 添加新字段（不使用 batch_alter_table 避免循环依赖）
    op.add_column('resume', sa.Column('structured_data', sa.Text(), nullable=True))
    op.add_column('resume', sa.Column('photo_path', sa.String(length=255), nullable=True))
    op.add_column('resume', sa.Column('certificates', sa.Text(), nullable=True))
    op.add_column('resume', sa.Column('version', sa.Integer(), nullable=True, server_default='1'))
    op.add_column('resume', sa.Column('parent_id', sa.Integer(), nullable=True))
    
    # 创建外键（SQLite 需要特殊处理）
    try:
        op.create_foreign_key('fk_resume_parent', 'resume', 'resume', ['parent_id'], ['id'])
    except:
        pass  # SQLite 可能不支持添加外键


def downgrade():
    # 删除新字段
    op.drop_column('resume', 'parent_id')
    op.drop_column('resume', 'version')
    op.drop_column('resume', 'certificates')
    op.drop_column('resume', 'photo_path')
    op.drop_column('resume', 'structured_data')
