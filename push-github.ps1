# Script de push len GitHub - PowerShell
# Chay bang cach:powershell -ExecutionPolicy Bypass -File push-github.ps1

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "   🚀 PUSH WEBSITE HOA 11 LEN GITHUB" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Kiem tra git
if (!(Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Loi: Git chua duoc cai dat!" -ForegroundColor Red
    Read-Host "Nhan Enter de thoat"
    exit 1
}

Write-Host "Buoc 1: Dang mo trang tao repository..." -ForegroundColor Yellow
Start-Process "https://github.com/new?name=hoa11-premium&description=Website%20hoc%20Hoa%2011%20Premium&visibility=public"

Write-Host ""
Write-Host "👉 Vui long:" -ForegroundColor Yellow
Write-Host "   1. Tao repo ten: hoa11-premium" -ForegroundColor White
Write-Host "   2. Chon PUBLIC" -ForegroundColor White
Write-Host "   3. KHONG tick 'Add a README file'" -ForegroundColor White
Write-Host "   4. Click Create repository" -ForegroundColor White
Write-Host ""

$confirm = Read-Host "Ban da tao repo xong chua? (Y/N)"
if ($confirm -ne "Y" -and $confirm -ne "y") {
    Write-Host "Vui long chay lai script sau khi tao repo!" -ForegroundColor Yellow
    Read-Host "Nhan Enter de thoat"
    exit 0
}

Write-Host ""
Write-Host "Buoc 2: Dang push code..." -ForegroundColor Yellow

Set-Location $PSScriptRoot

# Thu push master
try {
    git push -u origin master 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Push thanh cong len branch master!" -ForegroundColor Green
    } else {
        throw "Master failed"
    }
} catch {
    # Thu chuyen sang main va push
    Write-Host "Chuyen sang branch main..." -ForegroundColor Yellow
    git branch -M main
    git push -u origin main
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Push thanh cong len branch main!" -ForegroundColor Green
    } else {
        Write-Host "❌ Push that bai!" -ForegroundColor Red
        Write-Host ""
        $manualUrl = Read-Host "Hay paste URL repo cua ban vao day (vd: https://github.com/Titananh/hoa11-premium.git)"
        
        git remote remove origin 2>$null
        git remote add origin $manualUrl
        git push -u origin master
    }
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Green
Write-Host "   🎉 HOAN THANH!" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Green
Write-Host ""
Write-Host "📎 Link repository: https://github.com/Titananh/hoa11-premium" -ForegroundColor Cyan
Write-Host ""
Write-Host "👉 De website chay online, ban can:" -ForegroundColor Yellow
Write-Host "   1. Vao Settings ^> Pages trong repo" -ForegroundColor White
Write-Host "   2. Source: Deploy from a branch" -ForegroundColor White
Write-Host "   3. Branch: master/main ^> / (root)" -ForegroundColor White
Write-Host "   4. Click Save" -ForegroundColor White
Write-Host ""
Write-Host "🌐 Website se chay tai:" -ForegroundColor Cyan
Write-Host "   https://Titananh.github.io/hoa11-premium/" -ForegroundColor Cyan
Write-Host ""

$openSettings = Read-Host "Mo trang Settings Pages bay gio? (Y/N)"
if ($openSettings -eq "Y" -or $openSettings -eq "y") {
    Start-Process "https://github.com/Titananh/hoa11-premium/settings/pages"
}

Read-Host "Nhan Enter de ket thuc"
