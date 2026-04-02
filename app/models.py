from datetime import datetime
from app import db
from flask_login import UserMixin
from werkzeug.security import generate_password_hash, check_password_hash

class User(UserMixin, db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), unique=True, nullable=False, index=True)
    email = db.Column(db.String(100), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False)  # consultant/recruiter
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    resumes = db.relationship('Resume', backref='user', lazy='dynamic', cascade='all, delete-orphan')
    
    def set_password(self, password):
        """设置密码哈希"""
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        """验证密码"""
        return check_password_hash(self.password_hash, password)

class Resume(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False, index=True)
    title = db.Column(db.String(100), nullable=False, index=True)  # 添加索引用于搜索
    content = db.Column(db.Text, nullable=False)  # 简化为纯文本
    
    # 结构化数据（JSON格式）
    structured_data = db.Column(db.Text)  # 存储结构化简历数据
    
    # 文件上传
    photo_path = db.Column(db.String(255))  # 职业照路径
    certificates = db.Column(db.Text)  # 证书文件路径列表（JSON）
    
    # 模板选择
    template = db.Column(db.String(50), default='professional')  # 模板类型: professional, modern, creative
    
    # 版本控制
    version = db.Column(db.Integer, default=1)
    parent_id = db.Column(db.Integer, db.ForeignKey('resume.id'))  # 父版本ID
    
    # 其他字段
    is_public = db.Column(db.Boolean, default=False, index=True)
    share_link = db.Column(db.String(32), unique=True, index=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, index=True)  # 添加索引用于排序
    
    # 关系
    versions = db.relationship('Resume', backref=db.backref('parent', remote_side=[id]), lazy='dynamic')
    
    # 复合索引优化常见查询
    __table_args__ = (
        db.Index('idx_user_created', 'user_id', 'created_at'),  # 用户的简历按创建时间排序
        db.Index('idx_user_updated', 'user_id', 'updated_at'),  # 用户的简历按更新时间排序
        db.Index('idx_public_created', 'is_public', 'created_at'),  # 公开简历按创建时间排序
    )
    
    def __repr__(self):
        return f'<Resume {self.title}>'