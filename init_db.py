"""
数据库初始化脚本
用于创建数据库表和初始数据
运行: python init_db.py
"""
import os
from app import app, db
from app.models import User, Resume

def init_database():
    """初始化数据库"""
    with app.app_context():
        print("正在创建数据库表...")
        db.create_all()
        print("✓ 数据库表创建成功")
        
        # 检查是否已有用户
        if User.query.count() == 0:
            print("\n正在创建示例用户...")
            
            # 创建示例用户
            admin = User(
                username='admin',
                email='admin@example.com',
                role='consultant'
            )
            admin.set_password('admin123')
            
            user1 = User(
                username='consultant1',
                email='consultant1@example.com',
                role='consultant'
            )
            user1.set_password('password123')
            
            user2 = User(
                username='recruiter1',
                email='recruiter1@example.com',
                role='recruiter'
            )
            user2.set_password('password123')
            
            db.session.add_all([admin, user1, user2])
            db.session.commit()
            
            print("✓ 示例用户创建成功")
            print("\n示例账号信息：")
            print("  管理员: admin@example.com / admin123")
            print("  顾问: consultant1@example.com / password123")
            print("  招聘者: recruiter1@example.com / password123")
            
            # 创建示例简历
            print("\n正在创建示例简历...")
            
            resume1 = Resume(
                title='高级Python开发工程师简历',
                content='''个人信息：
姓名：张三
联系方式：13800138000
邮箱：zhangsan@example.com

工作经验：
2020-至今 ABC科技公司 - 高级Python开发工程师
- 负责后端API开发和维护
- 使用Flask/Django框架开发Web应用
- 优化数据库查询性能，提升系统响应速度30%

2018-2020 XYZ互联网公司 - Python开发工程师
- 参与电商平台后端开发
- 实现用户认证、订单管理等核心功能

技能：
- Python, Flask, Django, FastAPI
- MySQL, PostgreSQL, Redis
- Docker, Git, Linux
- RESTful API设计

教育背景：
2014-2018 某大学 计算机科学与技术 本科''',
                is_public=True,
                user_id=user1.id
            )
            
            resume2 = Resume(
                title='前端开发工程师简历',
                content='''个人信息：
姓名：李四
联系方式：13900139000
邮箱：lisi@example.com

工作经验：
2019-至今 DEF科技公司 - 前端开发工程师
- 负责公司官网和管理后台的前端开发
- 使用React/Vue.js构建单页应用
- 优化页面加载速度，提升用户体验

技能：
- HTML5, CSS3, JavaScript, TypeScript
- React, Vue.js, Angular
- Webpack, Vite
- 响应式设计, 移动端适配

教育背景：
2015-2019 某大学 软件工程 本科''',
                is_public=False,
                user_id=user1.id
            )
            
            resume3 = Resume(
                title='全栈工程师简历',
                content='''个人信息：
姓名：王五
联系方式：13700137000

工作经验：
2017-至今 GHI科技公司 - 全栈工程师
- 独立完成多个项目的前后端开发
- 负责系统架构设计和技术选型

技能：
- 前端: React, Vue.js, TypeScript
- 后端: Node.js, Python, Java
- 数据库: MySQL, MongoDB
- 云服务: AWS, 阿里云''',
                is_public=True,
                user_id=user2.id
            )
            
            db.session.add_all([resume1, resume2, resume3])
            db.session.commit()
            
            print("✓ 示例简历创建成功")
            print(f"  共创建 {Resume.query.count()} 份简历")
        else:
            print("\n数据库中已有用户数据，跳过示例数据创建")
        
        print("\n" + "=" * 50)
        print("数据库初始化完成！")
        print("=" * 50)

if __name__ == '__main__':
    init_database()
