@echo off
echo ========================================
echo   法拍房AI平台 - FastAPI AI服务
echo ========================================

cd /d "%~dp0fastapi"

echo.
echo [1/4] 检查Python环境...
python --version
if errorlevel 1 (
    echo 错误: 未安装Python
    pause
    exit /b 1
)

echo.
echo [2/4] 检查并安装依赖...
if not exist venv (
    echo 正在创建虚拟环境...
    python -m venv venv
)

echo.
echo 正在安装Python依赖，请稍候...
call venv\Scripts\pip install -r requirements.txt
if errorlevel 1 (
    echo 依赖安装失败，请检查网络连接
    pause
    exit /b 1
)

echo.
echo [3/4] 检查环境变量配置...
if not exist .env (
    echo AI_SERVICE_URL=http://localhost:3000 > .env
    echo 已创建 .env 配置文件
)

echo.
echo [4/4] 启动FastAPI服务...
echo.
echo 服务地址: http://localhost:8000
echo API文档: http://localhost:8000/docs
echo.

call venv\Scripts\python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

pause
