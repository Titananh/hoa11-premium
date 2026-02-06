# 🧪 Website Học Hóa 11 - Dành cho Tễ

Website học Hóa 11 với lộ trình cá nhân hóa, theo dõi tiến độ và bài tập tương tác.

## 🚀 Demo

Sau khi deploy, website sẽ có tại: `https://[username].github.io/hoa11-tez`

## ✨ Tính năng

- 📊 **Theo dõi tiến độ** - Xem % hoàn thành từng chương
- 👤 **Tài khoản cá nhân** - Đăng ký, đăng nhập, lưu tiến độ
- 📚 **6 chương học** - Lý thuyết + Bài tập + Quiz
- 🔥 **Streak tracking** - Đếm ngày học liên tiếp
- 🏆 **Thành tựu** - Badge khi hoàn thành mục tiêu
- 📱 **Responsive** - Hoạt động tốt trên mobile

## 🛠️ Cài đặt

### Bước 1: Clone repository

```bash
git clone https://github.com/[username]/hoa11-tez.git
cd hoa11-tez
```

### Bước 2: Cấu hình Firebase (Quan trọng!)

1. Vào https://console.firebase.google.com
2. Tạo project mới với tên "hoa11-tez"
3. Vào **Authentication** → Enable "Email/Password"
4. Vào **Firestore Database** → Create database (test mode)
5. Vào **Project Settings** → Your apps → Web → Register app
6. Copy config và paste vào file `js/firebase-config.js`:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "hoa11-tez.firebaseapp.com",
    projectId: "hoa11-tez",
    storageBucket: "hoa11-tez.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

### Bước 3: Deploy lên GitHub Pages

```bash
git add .
git commit -m "Initial commit"
git push origin main
```

1. Vào repository trên GitHub
2. Settings → Pages
3. Source: Deploy from branch → main → / (root)
4. Save và đợi 1-2 phút

### Bước 4: Truy cập website

Vào `https://[username].github.io/hoa11-tez`

## 📁 Cấu trúc thư mục

```
hoa11-tez/
├── index.html              # Trang chủ
├── login.html              # Đăng nhập
├── register.html           # Đăng ký
├── dashboard.html          # Bảng điều khiển
├── css/
│   └── style.css           # Custom styles
├── js/
│   ├── firebase-config.js  # ⚠️ Cần cấu hình
│   ├── auth.js             # Xử lý đăng nhập
│   ├── progress.js         # Theo dõi tiến độ
│   └── app.js              # Logic chính
├── chapters/
│   ├── 01-ancol-phenol/
│   │   ├── theory.html     # Lý thuyết
│   │   └── practice.html   # Bài tập
│   └── ...
└── README.md
```

## 🔒 Bảo mật Firestore

Sau khi test xong, thêm rules vào Firestore:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /quizResults/{resultId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.resource.data.userId == request.auth.uid;
    }
  }
}
```

## 💰 Chi phí

| Dịch vụ | Chi phí |
|---------|---------|
| GitHub Pages | Miễn phí |
| Firebase Auth | Miễn phí (50k users/tháng) |
| Firebase Firestore | Miễn phí (1GB storage) |
| **Tổng** | **$0** |

## 🔧 Fallback Mode

Nếu không muốn dùng Firebase:
- Website vẫn hoạt động với localStorage
- Tiến độ chỉ lưu trên 1 thiết bị
- Không cần cấu hình gì thêm

## 📝 TODO

- [ ] Thêm nội dung các chương còn lại
- [ ] Thêm nhiều câu hỏi quiz
- [ ] Dark mode
- [ ] Export/Import tiến độ
- [ ] Leaderboard

## 🤝 Đóng góp

Pull requests are welcome!

## 📄 License

MIT License - Free to use and modify.

---

Made with ❤️ for Tễ • 2024
