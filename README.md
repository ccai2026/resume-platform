# 简历管理平台

一个基于 Flask 的简历管理系统，支持简历的创建、编辑、分享和导出功能。

## 功能特性

- ✅ 用户注册和登录（支持顾问和招聘者角色）
- ✅ 简历CRUD操作（创建、查看、编辑、删除）
- ✅ 简历搜索和筛选
- ✅ 简历分享（生成唯一链接）
- ✅ 简历导出（PDF和DOCX格式）
- ✅ 用户权限控制
- ✅ 分页显示
- ✅ 错误处理和日志记录

## 技术栈

- **后端框架**: Flask 3.1.3
- **数据库**: SQLite（开发）/ PostgreSQL（生产推荐）
- **ORM**: SQLAlchemy 2.0.48
- **认证**: Flask-Login
- **表单**: Flask-WTF, WTForms
- **数据库迁移**: Flask-Migrate
- **文档生成**: ReportLab (PDF), python-docx (DOCX)

## 安装和运行

### 1. 克隆项目

```bash
cd "Resume management platform"
```

### 2. 创建虚拟环境

```bash
python -m venv .venv
```

### 3. 激活虚拟环境

Windows:
```bash
.venv\Scripts\activate
```

Linux/Mac:
```bash
source .venv/bin/activate
```

### 4. 安装依赖

```bash
pip install -r requirements.txt
```

### 5. 初始化数据库

```bash
python init_db.py
```

这将创建数据库表并添加示例数据。

### 6. 运行应用

```bash
python run.py
```

应用将在 http://127.0.0.1:5000 启动

## 示例账号

初始化数据库后，可以使用以下账号登录：

- **管理员**: admin@example.com / admin123
- **顾问**: consultant1@example.com / password123
- **招聘者**: recruiter1@example.com / password123

## 运行测试

```bash
python test_app.py
```

## 项目结构

```
Resume management platform/
├── app/
│   ├── auth/              # 认证模块
│   │   ├── forms.py       # 登录/注册表单
│   │   └── views.py       # 认证视图
│   ├── resumes/           # 简历模块
│   │   ├── forms.py       # 简历表单
│   │   └── views.py       # 简历视图
│   ├── templates/         # HTML模板
│   │   ├── auth/          # 认证页面
│   │   ├── resumes/       # 简历页面
│   │   └── errors/        # 错误页面
│   ├── static/            # 静态文件
│   ├── utils/             # 工具函数
│   │   ├── pdf_generator.py  # PDF生成
│   │   └── doc_generator.py  # DOCX生成
│   ├── models.py          # 数据模型
│   ├── routes.py          # 主路由
│   └── __init__.py        # 应用工厂
├── migrations/            # 数据库迁移
├── instance/              # 实例文件夹（数据库）
├── logs/                  # 日志文件
├── config.py              # 配置文件
├── run.py                 # 启动文件
├── init_db.py             # 数据库初始化
├── test_app.py            # 测试脚本
└── requirements.txt       # 依赖列表
```

## 数据库迁移

如果修改了模型，需要创建新的迁移：

```bash
flask db migrate -m "描述信息"
flask db upgrade
```

## 配置

在 `config.py` 中可以配置：

- `SECRET_KEY`: 应用密钥（生产环境必须设置环境变量）
- `SQLALCHEMY_DATABASE_URI`: 数据库连接字符串
- `RESUMES_PER_PAGE`: 每页显示的简历数量

## 环境变量

生产环境建议设置以下环境变量：

```bash
export FLASK_ENV=production
export SECRET_KEY=your-secret-key-here
export DATABASE_URL=postgresql://user:pass@localhost/dbname
```

## 安全特性

- ✅ 密码哈希存储（Werkzeug）
- ✅ CSRF保护（Flask-WTF）
- ✅ 用户权限验证
- ✅ SQL注入防护（SQLAlchemy ORM）
- ✅ Session安全配置
- ✅ 输入验证和清理

## 待改进功能

- [ ] 富文本编辑器
- [ ] 简历模板系统
- [ ] 头像上传
- [ ] 邮箱验证
- [ ] 密码重置
- [ ] 简历版本历史
- [ ] 导出格式自定义
- [ ] 国际化支持
- [ ] API接口

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！
