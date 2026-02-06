@echo off
echo ========================================
echo   PUSH WEBSITE HOA 11 LEN GITHUB
echo ========================================
echo.

REM Nhap thong tin
set /p USERNAME="Nhap GitHub username cua ban: "
set /p EMAIL="Nhap email GitHub: "

echo.
echo Dang cau hinh git...

cd /d "C:\Users\LOQ\OneDrive\Documents\FPT study\Tễ\HOA11_WEB"

git config user.email "%EMAIL%"
git config user.name "%USERNAME%"

echo.
echo ========================================
echo BAY GIO BAN CAN LAM THU CONG:
echo ========================================
echo.
echo 1. Vao https://github.com/new
echo 2. Dat ten repository: hoa11-tez
echo 3. Chon PUBLIC
echo 4. KHONG tick "Add README"
echo 5. Click "Create repository"
echo.
echo 6. Sau khi tao xong, copy link HTTPS
echo    (vi du: https://github.com/%USERNAME%/hoa11-tez.git)
echo.
pause

set /p REPO_URL="Paste link HTTPS repository: "

echo.
echo Dang push len GitHub...

git branch -M main
git remote add origin %REPO_URL%
git push -u origin main

echo.
echo ========================================
echo HOAN THANH!
echo ========================================
echo.
echo Bay gio vao Settings > Pages de bat GitHub Pages
echo.
echo Website cua ban se o: https://%USERNAME%.github.io/hoa11-tez
echo.
pause
