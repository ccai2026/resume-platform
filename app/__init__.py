from flask import Flask, render_template
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_login import LoginManager
from config import config
import logging
from logging.handlers import RotatingFileHandler
import os
import json

db = SQLAlchemy()
migrate = Migrate()
login_manager = LoginManager()

def create_app(config_name='default'):
    """应用工厂函数"""
    app = Flask(__name__)
    app.config.from_object(config[config_name])
    
    # 初始化扩展
    db.init_app(app)
    migrate.init_app(app, db)
    login_manager.init_app(app)
    
    login_manager.login_view = 'auth.login'
    login_manager.login_message = '请先登录以访问此页面'
    login_manager.login_message_category = 'info'
    
    # 注册自定义过滤器
    @app.template_filter('from_json')
    def from_json_filter(value):
        """将JSON字符串转换为Python对象"""
        if not value:
            return []
        try:
            return json.loads(value)
        except (json.JSONDecodeError, TypeError):
            return []
    
    # 注册蓝图
    from app.resumes import bp as resumes_bp
    app.register_blueprint(resumes_bp, url_prefix='/resumes')
    
    from app.auth import bp as auth_bp
    app.register_blueprint(auth_bp, url_prefix='/auth')
    
    # 注册主路由
    @app.route('/')
    def index():
        from app.models import Resume, User
        stats = {
            'total_resumes': Resume.query.count(),
            'public_resumes': Resume.query.filter_by(is_public=True).count(),
            'total_users': User.query.count()
        }
        return render_template('index.html', stats=stats)
    
    @app.route('/about')
    def about():
        return render_template('about.html')
    
    @app.route('/test-toast')
    def test_toast():
        return render_template('test_toast.html')
    
    # 注册错误处理器
    register_error_handlers(app)
    
    # 配置日志
    if not app.debug and not app.testing:
        setup_logging(app)
    
    # User loader
    from app.models import User
    
    @login_manager.user_loader
    def load_user(user_id):
        return User.query.get(int(user_id))
    
    return app

def register_error_handlers(app):
    """注册错误处理器"""
    
    @app.errorhandler(403)
    def forbidden(e):
        return render_template('errors/403.html'), 403
    
    @app.errorhandler(404)
    def not_found(e):
        return render_template('errors/404.html'), 404
    
    @app.errorhandler(500)
    def internal_error(e):
        db.session.rollback()
        return render_template('errors/500.html'), 500

def setup_logging(app):
    """配置日志系统"""
    if not os.path.exists('logs'):
        os.mkdir('logs')
    
    file_handler = RotatingFileHandler(
        'logs/resume_platform.log',
        maxBytes=10240000,
        backupCount=10
    )
    file_handler.setFormatter(logging.Formatter(
        '%(asctime)s %(levelname)s: %(message)s [in %(pathname)s:%(lineno)d]'
    ))
    file_handler.setLevel(logging.INFO)
    app.logger.addHandler(file_handler)
    app.logger.setLevel(logging.INFO)
    app.logger.info('简历管理平台启动')

# 创建应用实例（用于命令行和直接运行）
app = create_app(os.getenv('FLASK_ENV', 'development'))