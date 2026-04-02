import os
from app import app, db
from app.models import User, Resume

@app.shell_context_processor
def make_shell_context():
    """为Flask shell添加上下文"""
    return {'db': db, 'User': User, 'Resume': Resume}

if __name__ == '__main__':
    # 确保instance文件夹存在
    instance_path = os.path.join(os.path.dirname(__file__), 'instance')
    if not os.path.exists(instance_path):
        os.makedirs(instance_path)
    
    # 确保上传文件夹存在
    upload_path = os.path.join(os.path.dirname(__file__), 'app', 'static', 'uploads')
    if not os.path.exists(upload_path):
        os.makedirs(upload_path)
    
    app.run(debug=True, host='127.0.0.1', port=5000)