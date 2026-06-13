@echo off
chcp 65001 >nul
title AudioConvert Pro - 上线部署

cd /d "E:\audio-convert-pro"

echo.
echo   ╔══════════════════════════════════════════╗
echo   ║   AudioConvert Pro — 部署到 Firebase      ║
echo   ╚══════════════════════════════════════════╝
echo.

:: ── Step 1: Check Firebase CLI ──
where firebase >nul 2>&1
if %errorlevel% neq 0 (
    echo [!] 正在安装 Firebase CLI...
    call npm install -g firebase-tools
    if %errorlevel% neq 0 (
        echo [X] 安装失败，请检查 Node.js 环境
        pause
        exit /b 1
    )
)
echo [OK] Firebase CLI v
firebase --version

:: ── Step 2: Login ──
echo.
echo   ───────────────────────────────────────
echo    正在打开浏览器登录 Google 账号...
echo    如果浏览器没弹出，手动打开这个链接：
echo    https://auth.firebase.tools/login
echo   ───────────────────────────────────────
echo.

firebase login
if %errorlevel% neq 0 (
    echo.
    echo   [!] 浏览器方式失败，尝试备用登录方式...
    echo.
    echo   请在浏览器中打开: https://auth.firebase.tools/login?code_challenge_method=S256
    echo   获取授权码后粘贴到下方：
    echo.
    firebase login:ci --no-localhost
    if %errorlevel% neq 0 (
        echo [X] 登录失败，请检查网络连接
        pause
        exit /b 1
    )
)
echo [OK] 登录成功！

:: ── Step 3: Choose project ──
echo.
echo   ───────────────────────────────────────
echo    请选择操作：
echo     [1] 使用已有 Firebase 项目
echo     [2] 创建新的 Firebase 项目
echo   ───────────────────────────────────────
set /p CHOICE="请输入选项 (1 或 2): "

if "%CHOICE%"=="2" (
    echo.
    echo   正在打开 Firebase 控制台...
    start "" "https://console.firebase.google.com/"
    echo.
    echo   请先在浏览器中完成以下操作：
    echo    1. 点击 "创建项目"
    echo    2. 输入项目名称（如 audio-convert-pro）
    echo    3. 记下生成的项目 ID
    echo    4. 启用 Hosting 服务
    echo.
)

echo.
set /p PROJECT_ID="请输入项目 ID: "

if "%PROJECT_ID%"=="" (
    echo [X] 项目 ID 不能为空！
    pause
    exit /b 1
)

:: ── Step 4: Link project ──
echo { "projects": { "default": "%PROJECT_ID%" } } > .firebaserc
echo [OK] 已关联项目: %PROJECT_ID%

:: ── Step 5: Deploy ──
echo.
echo   ───────────────────────────────────────
echo    正在部署到 Firebase Hosting...
echo   ───────────────────────────────────────
echo.

firebase deploy --only hosting --project "%PROJECT_ID%"

if %errorlevel% equ 0 (
    echo.
    echo   ╔══════════════════════════════════════╗
    echo   ║       部署成功！                      ║
    echo   ║                                     ║
    echo   ║  https://%PROJECT_ID%.web.app        ║
    echo   ╚══════════════════════════════════════╝
    echo.
    start "" "https://%PROJECT_ID%.web.app"
) else (
    echo.
    echo [X] 部署失败！
    echo.
    echo 常见原因：
    echo   - 项目 ID 错误
    echo   - 未在 Firebase 控制台启用 Hosting
    echo   - 网络问题
    echo.
    echo 请访问 https://console.firebase.google.com 检查项目状态
)

pause
