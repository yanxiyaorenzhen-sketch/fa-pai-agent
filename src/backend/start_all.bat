@echo off
echo ========================================
echo   法拍房AI平台 - 后端服务启动
echo ========================================

set "SCRIPT_DIR=%~dp0"

echo.
echo 请选择启动模式:
echo   [1] 启动全部服务 (NestJS + FastAPI)
echo   [2] 仅启动 NestJS 业务API
echo   [3] 仅启动 FastAPI AI服务
echo   [4] 启动开发环境 (双服务热重载)
echo   [0] 退出
echo.

set /p choice=请输入选项 (0-4): 

if "%choice%"=="1" (
    echo.
    echo 启动全部服务...
    start "NestJS API" cmd /k "cd /d "%SCRIPT_DIR%nestjs" && npm run start:dev"
    timeout /t 3 /nobreak >nul
    start "FastAPI AI" cmd /k "cd /d "%SCRIPT_DIR%fastapi" && call venv\Scripts\python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"
    echo.
    echo 已启动:
    echo   - NestJS: http://localhost:3000
    echo   - FastAPI: http://localhost:8000
    echo.
    echo 按任意键打开浏览器...
    pause >nul
    start http://localhost:3000
    start http://localhost:8000/docs
) else if "%choice%"=="2" (
    echo.
    echo 启动NestJS服务...
    cd /d "%SCRIPT_DIR%nestjs"
    call npm run start:dev
) else if "%choice%"=="3" (
    echo.
    echo 启动FastAPI服务...
    cd /d "%SCRIPT_DIR%fastapi"
    call venv\Scripts\python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
) else if "%choice%"=="4" (
    echo.
    echo 启动开发环境...
    start "NestJS Dev" cmd /k "cd /d "%SCRIPT_DIR%nestjs" && npm run start:dev"
    timeout /t 3 /nobreak >nul
    start "FastAPI Dev" cmd /k "cd /d "%SCRIPT_DIR%fastapi" && call venv\Scripts\python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"
    echo.
    echo 开发环境已启动:
    echo   - NestJS: http://localhost:3000 (热重载)
    echo   - FastAPI: http://localhost:8000 (热重载)
    echo.
    pause
) else (
    echo 退出
    exit /b 0
)
