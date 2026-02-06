# Hướng dẫn đẩy lên GitHub - Tự động

## Bước 1: Tạo GitHub Personal Access Token (1 phút)
1. Mở: https://github.com/settings/tokens/new
2. Điền:
   - **Note**: `HOA11 Website Deploy`
   - **Expiration**: `No expiration`
   - **Select scopes**: ✅ Tick hết tất cả các ô trong phần `repo` (repo, repo:status, repo_deployment, public_repo, repo:invite, security_events)
3. Click **Generate token**
4. **Copy token** (dòng mã bắt đầu bằng `ghp_...` hoặc `github_pat_...`)

## Bước 2: Tạo Repository
1. Mở: https://github.com/new
2. Điền:
   - **Repository name**: `hoa11-premium` (hoặc tên bạn thích)
   - **Description**: `Website học Hóa 11 Premium cho học sinh Te`
   - **Public**: ✅ Chọn Public
   - **Add a README file**: ❌ KHÔNG tick
3. Click **Create repository**

## Bước 3: Chạy file push tự động
Sau khi tạo repo xong, chạy file `PUSH_NOW.bat` và dán token + URL repo vào.

Hoặc chạy lệnh này trong PowerShell (dán token vào):
```powershell
$token = "PASTE_TOKEN_CUA_BAN_VAO_DAY"
$repo = "hoa11-premium"

# Tạo repo
Invoke-RestMethod -Uri "https://api.github.com/user/repos" -Method Post -Headers @{
    "Authorization" = "token $token"
    "Accept" = "application/vnd.github.v3+json"
} -Body (@{
    name = $repo
    description = "Website học Hóa 11 Premium"
    private = $false
} | ConvertTo-Json)

# Push code
git remote add origin "https://$token@github.com/Titananh/$repo.git"
git push -u origin master
```
