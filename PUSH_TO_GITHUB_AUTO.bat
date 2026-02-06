@echo off
chcp 65001 >nul
echo ================================================
echo   🚀 ĐẨY WEBSITE HOA 11 LÊN GITHUB
echo ================================================
echo.
echo Lưu ý: Bạn cần có GitHub Personal Access Token
echo Nếu chưa có, tôi sẽ mở trang tạo token cho bạn...
echo.
pause

REM Mở trang tạo token
echo Đang mở trang tạo GitHub Token...
start https://github.com/settings/tokens/new

echo.
echo ================================================
echo   NHẬP THÔNG TIN
echo ================================================
echo.

set /p TOKEN="📋 Dán GitHub Token vào đây: "
set /p REPO_NAME="📁 Tên repository (vd: hoa11-premium): "
if "%REPO_NAME%"=="" set REPO_NAME=hoa11-premium

echo.
echo 🔧 Đang tạo repository...

REM Tạo repo bằng API
curl -s -X POST ^
  -H "Authorization: token %TOKEN%" ^
  -H "Accept: application/vnd.github.v3+json" ^
  https://api.github.com/user/repos ^
  -d "{\"name\":\"%REPO_NAME%\",\"description\":\"Website học Hóa 11 Premium cho học sinh\",\"private\":false,\"auto_init\":false}" > response.json

if %errorlevel% neq 0 (
    echo ❌ Lỗi khi tạo repository!
    echo Vui lòng tạo thủ công tại: https://github.com/new
    pause
    exit /b 1
)

echo ✅ Repository đã tạo thành công!
echo.
echo 📤 Đang push code lên GitHub...

REM Thêm remote và push
git remote remove origin 2>nul
git remote add origin "https://%TOKEN%@github.com/Titananh/%REPO_NAME%.git"

git push -u origin master

if %errorlevel% neq 0 (
    echo.
    echo ❌ Push thất bại!
    echo Đang thử lại với branch main...
    git branch -M main
    git push -u origin main
)

echo.
echo ================================================
echo   🎉 HOÀN THÀNH!
echo ================================================
echo.
echo 📎 Link repository: https://github.com/Titananh/%REPO_NAME%
echo 🌐 Website sẽ chạy tại: https://titananh.github.io/%REPO_NAME%/
echo.
echo 👉 Bước cuối: Vào Settings ^> Pages ^> Branch: master/main ^> Save
echo.
pause
start https://github.com/Titananh/%REPO_NAME%/settings/pages
