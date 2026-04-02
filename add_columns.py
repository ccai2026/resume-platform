"""添加新数据库字段"""
from app import create_app, db
from sqlalchemy import text

app = create_app()

with app.app_context():
    try:
        # 添加新字段
        db.session.execute(text('ALTER TABLE resume ADD COLUMN structured_data TEXT'))
        print('✓ 添加 structured_data 字段')
    except Exception as e:
        print(f'structured_data 字段可能已存在: {e}')
    
    try:
        db.session.execute(text('ALTER TABLE resume ADD COLUMN photo_path VARCHAR(255)'))
        print('✓ 添加 photo_path 字段')
    except Exception as e:
        print(f'photo_path 字段可能已存在: {e}')
    
    try:
        db.session.execute(text('ALTER TABLE resume ADD COLUMN certificates TEXT'))
        print('✓ 添加 certificates 字段')
    except Exception as e:
        print(f'certificates 字段可能已存在: {e}')
    
    try:
        db.session.execute(text('ALTER TABLE resume ADD COLUMN version INTEGER DEFAULT 1'))
        print('✓ 添加 version 字段')
    except Exception as e:
        print(f'version 字段可能已存在: {e}')
    
    try:
        db.session.execute(text('ALTER TABLE resume ADD COLUMN parent_id INTEGER'))
        print('✓ 添加 parent_id 字段')
    except Exception as e:
        print(f'parent_id 字段可能已存在: {e}')
    
    try:
        db.session.commit()
        print('\n✓ 所有字段添加成功！')
    except Exception as e:
        db.session.rollback()
        print(f'\n✗ 提交失败: {e}')
