# Script PowerShell - Tự động push lên GitHub
# Chạy:powershell -ExecutionPolicy Bypass -File PUSH_AUTO.ps1

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "   🚀 ĐẨY WEBSITE HOA 11 LÊN GITHUB" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Kiểm tra git
if (!(Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Lỗi: Git chưa được cài đặt!" -ForegroundColor Red
    Write-Host "👉 Tải Git tại: https://git-scm.com/download/win"
    Read-Host "Nhấn Enter để thoát"
    exit 1
}

# Mở trang tạo token
Write-Host "📋 Bước 1: Tạo GitHub Personal Access Token" -ForegroundColor Yellow
Write-Host "   Đang mở trình duyệt..."
Start-Process "https://github.com/settings/tokens/new"
Write-Host ""

# Nhập thông tin
$token = Read-Host "🔑 Dán GitHub Token vào đây"
$repoName = Read-Host "📁 Tên repository (mặc định: hoa11-premium)"
if ([string]::IsNullOrWhiteSpace($repoName)) {
    $repoName = "hoa11-premium"
}

# Kiểm tra token
if ([string]::IsNullOrWhiteSpace($token)) {
    Write-Host "❌ Lỗi: Token không được để trống!" -ForegroundColor Red
    Read-Host "Nhấn Enter để thoát"
    exit 1
}

Write-Host ""
Write-Host "🔧 Đang tạo repository '$repoName'..." -ForegroundColor Yellow

# Tạo repo bằng API
try {
    $headers = @{
        "Authorization" = "token $token"
        "Accept" = "application/vnd.github.v3+json"
    }
    
    $body = @{
        name = $repoName
        description = "Website học Hóa 11 Premium cho học sinh Te - XP System, Achievements, AI Chat"
        private = $false
        has_issues = $true
        has_wiki = $false
    } | ConvertTo-Json
    
    $response = Invoke-RestMethod -Uri "https://api.github.com/user/repos" -Method Post -Headers $headers -Body $body -ContentType "application/json"
    
    Write-Host "✅ Repository đã tạo thành công!" -ForegroundColor Green
    Write-Host "   URL: $($response.html_url)" -ForegroundColor Gray
} catch {
    Write-Host "⚠️  Có thể repo đã tồn tại hoặc lỗi: $_" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "📤 Đang push code lên GitHub..." -ForegroundColor Yellow

# Push code
try {
    git remote remove origin 2>$null
    git remote add origin "https://$token@github.com/Titananh/$repoName.git"
    
    $pushOutput = git push -u origin master 2>&1
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Push thành công!" -ForegroundColor Green
    } else {
        Write-Host "🔄 Thử push với branch main..." -ForegroundColor Yellow
        git branch -M main
        git push -u origin main
    }
} catch {
    Write-Host "❌ Lỗi khi push: $_" -ForegroundColor Red
    Read-Host "Nhấn Enter để thoát"
    exit 1
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Green
Write-Host "   🎉 HOÀN THÀNH!" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Green
Write-Host ""
Write-Host "📎 Repository: https://github.com/Titananh/$repoName" -ForegroundColor Cyan
Write-Host "🌐 Website: https://titananh.github.io/$repoName/" -ForegroundColor Cyan
Write-Host ""
Write-Host "⚠️  Lưu ý quan trọng:" -ForegroundColor Yellow
Write-Host "   1. Vào Settings ^> Pages trong repo" -ForegroundColor White
Write-Host "   2. Chọn Branch: master (hoặc main)" -ForegroundColor White  
Write-Host "   3. Click Save để bật GitHub Pages" -ForegroundColor White
Write-Host ""

$openSettings = Read-Host "👉 Mở trang Settings ngay bây giờ? (Y/N)"
if ($openSettings -eq "Y" -or $openSettings -eq "y") {
    Start-Process "https://github.com/Titananh/$repoName/settings/pages"
}

Read-Host "Nhấn Enter để thoát"
