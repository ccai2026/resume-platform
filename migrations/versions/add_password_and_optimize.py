"""Add password field and optimize schema

Revision ID: add_password_optimize
Revises: 8bfbac4629d2
Create Date: 2026-03-04 22:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'add_password_optimize'
down_revision = '8bfbac4629d2'
branch_labels = None
depends_on = None


def upgrade():
    # 删除未使用的表
    op.drop_table('resume_skill')
    op.drop_table('skill')
    
    # 修改user表
    with op.batch_alter_table('user', schema=None) as batch_op:
        batch_op.add_column(sa.Column('password_hash', sa.String(length=255), nullable=True))
        batch_op.create_index('ix_user_email', ['email'], unique=False)
        batch_op.create_index('ix_user_username', ['username'], unique=False)
    
    # 修改resume表
    with op.batch_alter_table('resume', schema=None) as batch_op:
        # 先添加新的text列
        batch_op.add_column(sa.Column('content_text', sa.Text(), nullable=True))
        batch_op.create_index('ix_resume_user_id', ['user_id'], unique=False)
        batch_op.create_index('ix_resume_is_public', ['is_public'], unique=False)
        batch_op.create_index('ix_resume_share_link', ['share_link'], unique=False)
        batch_op.create_index('ix_resume_created_at', ['created_at'], unique=False)
        batch_op.alter_column('share_link', type_=sa.String(length=32))
    
    # 迁移数据：将JSON content转换为纯文本
    connection = op.get_bind()
    connection.execute(sa.text("""
        UPDATE resume 
        SET content_text = json_extract(content, '$.text')
        WHERE content_text IS NULL
    """))
    
    # 删除旧的content列，重命名新列
    with op.batch_alter_table('resume', schema=None) as batch_op:
        batch_op.drop_column('content')
    
    # 重命名列
    with op.batch_alter_table('resume', schema=None) as batch_op:
        batch_op.alter_column('content_text', new_column_name='content', nullable=False)


def downgrade():
    # 恢复resume表
    with op.batch_alter_table('resume', schema=None) as batch_op:
        batch_op.add_column(sa.Column('content_json', sa.JSON(), nullable=True))
        batch_op.drop_index('ix_resume_created_at')
        batch_op.drop_index('ix_resume_share_link')
        batch_op.drop_index('ix_resume_is_public')
        batch_op.drop_index('ix_resume_user_id')
        batch_op.alter_column('share_link', type_=sa.String(length=100))
    
    # 迁移数据回JSON格式
    connection = op.get_bind()
    connection.execute(sa.text("""
        UPDATE resume 
        SET content_json = json_object('text', content)
    """))
    
    with op.batch_alter_table('resume', schema=None) as batch_op:
        batch_op.drop_column('content')
        batch_op.alter_column('content_json', new_column_name='content', nullable=False)
    
    # 恢复user表
    with op.batch_alter_table('user', schema=None) as batch_op:
        batch_op.drop_index('ix_user_username')
        batch_op.drop_index('ix_user_email')
        batch_op.drop_column('password_hash')
    
    # 恢复skill表
    op.create_table('skill',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('name', sa.String(length=50), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('name')
    )
    
    op.create_table('resume_skill',
        sa.Column('resume_id', sa.Integer(), nullable=False),
        sa.Column('skill_id', sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(['resume_id'], ['resume.id'], ),
        sa.ForeignKeyConstraint(['skill_id'], ['skill.id'], ),
        sa.PrimaryKeyConstraint('resume_id', 'skill_id')
    )
