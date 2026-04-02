# 🚀 简历管理平台部署指南

## 方案一：Railway 部署（推荐 - 最简单）

### 优势
- ✅ 完全免费（每月$5额度）
- ✅ 自动部署，5分钟上线
- ✅ 内置PostgreSQL数据库
- ✅ 自动HTTPS证书
- ✅ 自动重启和监控

### 部署步骤

#### 1. 准备代码仓库
```bash
# 初始化Git（如果还没有）
git init
git add .
git commit -m "Initial commit"

# 推送到GitHub
# 在GitHub创建新仓库，然后：
git remote add origin https://github.com/你的用户名/resume-platform.git
git branch -M main
git push -u origin main
```

#### 2. 部署到Railway

1. **访问 Railway**
   - 打开 https://railway.app/
   - 使用GitHub账号登录

2. **创建新项目**
   - 点击 "New Project"
   - 选择 "Deploy from GitHub repo"
   - 选择你的简历管理平台仓库

3. **添加数据库**
   - 点击 "New" → "Database" → "Add PostgreSQL"
   - Railway会自动创建数据库并设置环境变量

4. **配置环境变量**
   - 点击项目 → "Variables"
   - 添加以下变量：
     ```
     FLASK_ENV=production
     SECRET_KEY=你的随机密钥（至少32位）
     DATABASE_URL=（Railway自动设置）
     ```
   
   生成SECRET_KEY：
   ```python
   python -c "import secrets; print(secrets.token_hex(32))"
   ```

5. **部署**
   - Railway会自动检测到Flask应用
   - 自动运行 `flask db upgrade` 初始化数据库
   - 自动启动应用

6. **获取域名**
   - 点击 "Settings" → "Generate Domain"
   - 你会得到一个免费域名：`your-app.up.railway.app`

7. **初始化数据**
   - 访问Railway控制台
   - 运行命令：`python init_db.py`
   - 或者手动注册第一个用户

### 访问你的网站
- 域名：`https://your-app.up.railway.app`
- 管理员账号：`admin@example.com` / `admin123`

---

## 方案二：Vercel + Supabase（免费）

### 优势
- ✅ 完全免费
- ✅ 全球CDN加速
- ✅ 自动HTTPS

### 限制
- ⚠️ 无服务器架构，需要调整代码
- ⚠️ 文件上传需要使用对象存储

### 部署步骤

1. **安装Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **创建vercel.json**
   ```json
   {
     "version": 2,
     "builds": [
       {
         "src": "run.py",
         "use": "@vercel/python"
       }
     ],
     "routes": [
       {
         "src": "/(.*)",
         "dest": "run.py"
       }
     ]
   }
   ```

3. **部署**
   ```bash
   vercel
   ```

---

## 方案三：云服务器部署（完全控制）

### 适用场景
- 需要完全控制服务器
- 预期流量较大
- 需要自定义配置

### 推荐服务商
- 阿里云（国内）：¥99/年
- 腾讯云（国内）：¥95/年
- DigitalOcean（国外）：$6/月
- Vultr（国外）：$6/月

### 部署步骤

#### 1. 购买服务器
- 选择Ubuntu 22.04 LTS
- 最低配置：1核2GB内存

#### 2. 连接服务器
```bash
ssh root@你的服务器IP
```

#### 3. 安装依赖
```bash
# 更新系统
apt update && apt upgrade -y

# 安装Python和必要工具
apt install -y python3.11 python3.11-venv python3-pip nginx git

# 安装PostgreSQL
apt install -y postgresql postgresql-contrib
```

#### 4. 创建数据库
```bash
sudo -u postgres psql
CREATE DATABASE resume_db;
CREATE USER resume_user WITH PASSWORD '你的密码';
GRANT ALL PRIVILEGES ON DATABASE resume_db TO resume_user;
\q
```

#### 5. 部署应用
```bash
# 创建应用目录
mkdir -p /var/www/resume-platform
cd /var/www/resume-platform

# 克隆代码
git clone https://github.com/你的用户名/resume-platform.git .

# 创建虚拟环境
python3.11 -m venv venv
source venv/bin/activate

# 安装依赖
pip install -r requirements.txt

# 配置环境变量
cat > .env << EOF
FLASK_ENV=production
SECRET_KEY=$(python -c "import secrets; print(secrets.token_hex(32))")
DATABASE_URL=postgresql://resume_user:你的密码@localhost/resume_db
EOF

# 初始化数据库
flask db upgrade
python init_db.py
```

#### 6. 配置Gunicorn
```bash
# 创建systemd服务
cat > /etc/systemd/system/resume-platform.service << EOF
[Unit]
Description=Resume Platform
After=network.target

[Service]
User=www-data
WorkingDirectory=/var/www/resume-platform
Environment="PATH=/var/www/resume-platform/venv/bin"
ExecStart=/var/www/resume-platform/venv/bin/gunicorn -w 4 -b 127.0.0.1:8000 run:app

[Install]
WantedBy=multi-user.target
EOF

# 启动服务
systemctl daemon-reload
systemctl start resume-platform
systemctl enable resume-platform
```

#### 7. 配置Nginx
```bash
cat > /etc/nginx/sites-available/resume-platform << EOF
server {
    listen 80;
    server_name 你的域名或IP;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }

    location /static {
        alias /var/www/resume-platform/app/static;
        expires 30d;
    }

    client_max_body_size 50M;
}
EOF

# 启用站点
ln -s /etc/nginx/sites-available/resume-platform /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

#### 8. 配置HTTPS（可选但推荐）
```bash
# 安装Certbot
apt install -y certbot python3-certbot-nginx

# 获取SSL证书
certbot --nginx -d 你的域名
```

---

## 方案四：Docker部署（专业方案）

### 优势
- ✅ 环境一致性
- ✅ 易于扩展
- ✅ 易于迁移

### 部署步骤

#### 1. 创建Dockerfile
```dockerfile
FROM python:3.11-slim

WORKDIR /app

# 安装系统依赖
RUN apt-get update && apt-get install -y \
    gcc \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# 复制依赖文件
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 复制应用代码
COPY . .

# 创建必要的目录
RUN mkdir -p instance logs app/static/uploads

# 暴露端口
EXPOSE 8000

# 启动命令
CMD ["gunicorn", "-w", "4", "-b", "0.0.0.0:8000", "run:app"]
```

#### 2. 创建docker-compose.yml
```yaml
version: '3.8'

services:
  web:
    build: .
    ports:
      - "8000:8000"
    environment:
      - FLASK_ENV=production
      - SECRET_KEY=${SECRET_KEY}
      - DATABASE_URL=postgresql://resume_user:resume_pass@db:5432/resume_db
    depends_on:
      - db
    volumes:
      - ./app/static/uploads:/app/app/static/uploads
      - ./logs:/app/logs

  db:
    image: postgres:15
    environment:
      - POSTGRES_DB=resume_db
      - POSTGRES_USER=resume_user
      - POSTGRES_PASSWORD=resume_pass
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

#### 3. 部署
```bash
# 构建并启动
docker-compose up -d

# 初始化数据库
docker-compose exec web flask db upgrade
docker-compose exec web python init_db.py
```

---

## 🔒 安全建议

### 必须做的事情

1. **修改默认密码**
   ```bash
   # 登录后立即修改admin账号密码
   ```

2. **设置强密钥**
   ```python
   # 生成随机SECRET_KEY
   python -c "import secrets; print(secrets.token_hex(32))"
   ```

3. **启用HTTPS**
   - Railway/Vercel自动提供
   - 云服务器使用Let's Encrypt

4. **配置防火墙**
   ```bash
   # Ubuntu UFW
   ufw allow 22/tcp
   ufw allow 80/tcp
   ufw allow 443/tcp
   ufw enable
   ```

5. **定期备份数据库**
   ```bash
   # PostgreSQL备份
   pg_dump resume_db > backup_$(date +%Y%m%d).sql
   ```

### 推荐做的事情

1. **配置日志监控**
2. **设置错误告警**
3. **限制上传文件大小**
4. **添加验证码防止恶意注册**
5. **配置CDN加速静态资源**

---

## 📊 性能优化

### 数据库优化
```python
# config.py
SQLALCHEMY_POOL_SIZE = 10
SQLALCHEMY_POOL_RECYCLE = 3600
```

### 静态资源CDN
- 使用阿里云OSS或腾讯云COS
- 配置CDN加速

### 缓存配置
```python
# 安装Redis
pip install flask-caching redis

# 配置缓存
from flask_caching import Cache
cache = Cache(app, config={'CACHE_TYPE': 'redis'})
```

---

## 🐛 常见问题

### 1. 数据库连接失败
```bash
# 检查DATABASE_URL环境变量
echo $DATABASE_URL

# 测试数据库连接
psql $DATABASE_URL
```

### 2. 静态文件404
```bash
# 检查Nginx配置
nginx -t

# 检查文件权限
ls -la /var/www/resume-platform/app/static
```

### 3. 应用无法启动
```bash
# 查看日志
journalctl -u resume-platform -f

# 或Docker日志
docker-compose logs -f web
```

---

## 📞 获取帮助

- GitHub Issues: 提交问题
- 文档: 查看详细文档
- 社区: 加入讨论群

---

## 🎉 部署成功后

1. 访问你的网站
2. 使用管理员账号登录
3. 修改默认密码
4. 开始使用！

祝你部署顺利！🚀
