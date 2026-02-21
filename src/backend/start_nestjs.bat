@echo off
echo ========================================
echo   法拍房AI平台 - NestJS 后端服务
echo ========================================

cd /d "%~dp0nestjs"

echo.
echo [1/4] 检查Node.js环境...
node --version
if errorlevel 1 (
    echo 错误: 未安装Node.js
    pause
    exit /b 1
)

echo.
echo [2/4] 检查并安装依赖...
if not exist node_modules (
    echo 正在安装依赖，请稍候...
    call npm install
)

echo.
echo [3/4] 复制环境配置文件...
if not exist .env (
    copy .env.example .env
    echo 已创建 .env 配置文件，请根据需要修改配置
)

echo.
echo [4/4] 启动NestJS服务...
echo.
echo 服务地址: http://localhost:3000
echo API前缀: /api
echo.

npm run start:dev

pause
