@echo off
chcp 65001 >nul
title Push HOA11 to GitHub - Auto
echo ================================================
echo   🚀 PUSH WEBSITE HOA 11 LEN GITHUB
echo ================================================
echo.

cd /d "%~dp0"

echo [1/3] Dang mo trinh duyet de tao repository...
echo.
echo Hay lam theo cac buoc sau:
echo   - Repository name: hoa11-premium  
echo   - Chon: Public
echo   - KHONG tick "Add a README"
echo   - Click "Create repository"
echo.

start https://github.com/new?name=hoa11-premium&description=Website%20hoc%20Hoa%2011%20Premium&visibility=public

echo.
echo [2/3] Cho ban tao repository...
echo.
pause

echo.
echo [3/3] Dang push code len GitHub...
echo.

git push -u origin master

if %errorlevel% neq 0 (
    echo.
    echo Thu chuyen sang branch main...
    git branch -M main
    git push -u origin main
)

echo.
echo ================================================
if %errorlevel% equ 0 (
    echo   ✅ PUSH THANH CONG!
    echo ================================================
    echo.
    echo 📎 Link repository: https://github.com/Titananh/hoa11-premium
    echo.
    echo 👉 De website chay online:
    echo    1. Vao Settings ^> Pages
    echo    2. Branch: master/main ^> Save
    echo.
    echo 🌐 Website se chay tai:
    echo    https://Titananh.github.io/hoa11-premium/
) else (
    echo   ❌ PUSH THAT BAI
    echo ================================================
    echo.
    echo Hay thu cach thu cong:
    echo 1. Vao https://github.com/new
    echo 2. Tao repo ten: hoa11-premium
    echo 3. Chay lenh: git push -u origin master
)

echo.
pause
