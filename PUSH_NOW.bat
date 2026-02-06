@echo off
chcp 65001 >nul
title Push HOA11 to GitHub
echo ================================================
echo   🚀 PUSH WEBSITE HOA 11 LÊN GITHUB
echo ================================================
echo.
echo Token hien tai khong co quyen tao repo.
echo Vui long lam 3 buoc don gian sau:
echo.
echo [BUOC 1] Tao repository tren GitHub
echo ----------------------------------------
echo 1. Mo trinh duyet va vao:
echo    https://github.com/new
echo.
echo 2. Dien thong tin:
echo    - Repository name: hoa11-premium
echo    - Description: Website hoc Hoa 11 Premium
echo    - Chon: Public
echo    - KHONG tick "Add a README file"
echo    - Click: Create repository
echo.
echo 3. Sau khi tao xong, QUAY LAI DAY
echo.
pause

echo.
echo [BUOC 2] Push code len GitHub
echo ----------------------------------------
echo Dang push code...
echo.

cd /d "%~dp0"

REM Thu push len master
git push -u origin master 2>nul
if %errorlevel% equ 0 (
    echo.
    echo ✅ PUSH THANH CONG!
    echo.
    echo Link: https://github.com/Titananh/hoa11-premium
    echo.
    goto :finish
)

REM Neu master fail, thu main
echo Khong tim thay branch master, dang thu branch main...
git branch -M main
git push -u origin main 2>nul

if %errorlevel% equ 0 (
    echo.
    echo ✅ PUSH THANH CONG!
    echo.
    echo Link: https://github.com/Titananh/hoa11-premium
    echo.
    goto :finish
)

REM Neu van fail, huong dan cach khac
echo.
echo ❌ Push that bai!
echo.
echo Cach khac: Ban tu tao repo roi paste URL vao day
echo.
set /p REPO_URL="Paste link HTTPS repo (vd: https://github.com/Titananh/hoa11-premium.git): "

git remote remove origin 2>nul
git remote add origin %REPO_URL%
git push -u origin master

if %errorlevel% equ 0 (
    echo.
    echo ✅ PUSH THANH CONG!
    echo.
)

:finish
echo.
echo ================================================
echo   🎉 HOAN THANH!
echo ================================================
echo.
echo 📎 De chia se cho ban be:
echo    1. Vao Settings ^> Pages trong repo
    2. Chon branch: master hoac main
    3. Click Save
    4. Website se chay tai:
echo       https://Titananh.github.io/hoa11-premium/
echo.
echo 📋 Link repository:
echo    https://github.com/Titananh/hoa11-premium
echo.
pause
