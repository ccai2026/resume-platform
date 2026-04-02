@echo off
chcp 65001 >nul
echo ========================================
echo 🚀 简历管理平台 - 快速启动
echo ========================================
echo.

echo 📋 检查环境...
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ 未找到 Python，请先安装 Python 3.8+
    pause
    exit /b 1
)

echo ✅ Python 已安装
echo.

echo 📦 检查依赖...
pip show flask >nul 2>&1
if errorlevel 1 (
    echo ⚠️  Flask 未安装，正在安装依赖...
    pip install -r requirements.txt
    if errorlevel 1 (
        echo ❌ 依赖安装失败
        pause
        exit /b 1
    )
)

echo ✅ 依赖已就绪
echo.

echo 🗄️  检查数据库...
if not exist "instance\resume_management.db" (
    echo ⚠️  数据库不存在，正在初始化...
    python init_db.py
    if errorlevel 1 (
        echo ❌ 数据库初始化失败
        pause
        exit /b 1
    )
)

echo ✅ 数据库已就绪
echo.

echo ========================================
echo 🎉 启动应用...
echo ========================================
echo.
echo 📍 访问地址: http://127.0.0.1:5000
echo 📍 按 Ctrl+C 停止服务器
echo.

python run.py
