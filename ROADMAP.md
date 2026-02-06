# 🌐 ROADMAP: WEBSITE HỌC HÓA 11 CHO TỄ

## 📋 TỔNG QUAN DỰ ÁN

| Thông tin | Chi tiết |
|-----------|----------|
| **Mục tiêu** | Website học Hóa 11 với tài khoản, tiến độ |
| **Hosting** | GitHub Pages (miễn phí, dài hạn) |
| **Database** | Firebase Firestore (miễn phí tier) |
| **Auth** | Firebase Authentication |
| **Frontend** | HTML + CSS + JavaScript (Vanilla) |

---

## 🛠️ TECH STACK ĐỀ XUẤT

### Tại sao chọn stack này?

| Công nghệ | Lý do | Miễn phí? |
|-----------|-------|-----------|
| **GitHub Pages** | Hosting tĩnh, dài hạn, dễ deploy | ✅ Miễn phí |
| **Firebase Auth** | Đăng ký/đăng nhập dễ dàng | ✅ Miễn phí (50k users/tháng) |
| **Firebase Firestore** | Lưu tiến độ, realtime sync | ✅ Miễn phí (1GB storage) |
| **Vanilla JS** | Không cần build, đơn giản | ✅ |
| **Tailwind CSS** | UI đẹp, responsive | ✅ |

### Các lựa chọn khác (nếu muốn):

| Option | Ưu điểm | Nhược điểm |
|--------|---------|------------|
| **Supabase** | PostgreSQL, giống Firebase | Phức tạp hơn |
| **localStorage** | Đơn giản nhất | Mất data khi đổi máy |
| **React** | Component reusable | Cần build, phức tạp |

---

## 📁 CẤU TRÚC THƯ MỤC

```
HOA11_WEB/
├── index.html              # Trang chủ
├── login.html              # Đăng nhập
├── register.html           # Đăng ký
├── dashboard.html          # Bảng điều khiển tiến độ
├── lesson.html             # Template bài học
│
├── css/
│   ├── style.css           # Style chính
│   └── responsive.css      # Mobile responsive
│
├── js/
│   ├── firebase-config.js  # Cấu hình Firebase
│   ├── auth.js             # Xử lý đăng nhập/đăng ký
│   ├── progress.js         # Theo dõi tiến độ
│   ├── quiz.js             # Làm bài tập
│   └── app.js              # Logic chính
│
├── data/
│   ├── chapters.json       # Dữ liệu các chương
│   ├── lessons.json        # Dữ liệu bài học
│   └── quizzes.json        # Dữ liệu bài tập
│
├── chapters/
│   ├── 01-ancol-phenol/
│   │   ├── theory.html     # Lý thuyết
│   │   ├── practice.html   # Bài tập
│   │   └── quiz.html       # Kiểm tra
│   ├── 02-cacbon-silic/
│   ├── 03-dien-li-ph/
│   ├── 04-nito-photpho/
│   ├── 05-hidrocacbon/
│   └── 06-tong-on/
│
├── assets/
│   ├── images/
│   └── icons/
│
└── README.md               # Hướng dẫn deploy
```

---

## 🗓️ ROADMAP THỰC HIỆN

### Phase 1: Setup (1-2 ngày)
- [ ] Tạo repository GitHub
- [ ] Setup Firebase project
- [ ] Tạo cấu trúc thư mục
- [ ] Cấu hình Firebase Auth + Firestore

### Phase 2: UI/UX (2-3 ngày)
- [ ] Thiết kế trang chủ
- [ ] Tạo navigation
- [ ] Responsive mobile
- [ ] Dark/Light mode (optional)

### Phase 3: Authentication (1-2 ngày)
- [ ] Trang đăng ký
- [ ] Trang đăng nhập
- [ ] Quên mật khẩu
- [ ] Profile người dùng

### Phase 4: Nội dung (3-5 ngày)
- [ ] Convert markdown → HTML
- [ ] Trang lý thuyết cho mỗi chương
- [ ] Trang bài tập cho mỗi chương
- [ ] Hệ thống quiz tương tác

### Phase 5: Progress Tracking (2-3 ngày)
- [ ] Lưu tiến độ vào Firestore
- [ ] Dashboard hiển thị %
- [ ] Badge/Achievement (optional)
- [ ] Streak tracking (optional)

### Phase 6: Polish & Deploy (1-2 ngày)
- [ ] Testing
- [ ] Performance optimization
- [ ] Deploy lên GitHub Pages
- [ ] Custom domain (optional)

**Tổng thời gian: 10-17 ngày**

---

## 🔥 FIREBASE SETUP

### Bước 1: Tạo Firebase Project
1. Vào https://console.firebase.google.com
2. Click "Add project" → Đặt tên "hoa11-tez"
3. Tắt Google Analytics (không cần)
4. Click "Create project"

### Bước 2: Enable Authentication
1. Vào Authentication → Sign-in method
2. Enable "Email/Password"
3. (Optional) Enable "Google"

### Bước 3: Tạo Firestore Database
1. Vào Firestore Database → Create database
2. Chọn "Start in test mode" (sẽ thêm rules sau)
3. Chọn location gần nhất

### Bước 4: Lấy Config
1. Vào Project Settings → General
2. Scroll xuống "Your apps" → Web
3. Register app → Copy config

---

## 📊 DATABASE SCHEMA

### Collection: users
```javascript
users/{userId}
{
  email: "tez@email.com",
  displayName: "Tễ",
  createdAt: timestamp,
  lastLogin: timestamp,
  progress: {
    "chapter-01": {
      theory: true,      // Đã đọc lý thuyết
      practice: 15,      // Số câu đã làm
      quiz: 85,          // Điểm quiz (%)
      completed: true    // Hoàn thành chương
    },
    "chapter-02": { ... }
  },
  totalProgress: 45,     // % tổng tiến độ
  streak: 5,             // Số ngày học liên tiếp
  achievements: ["first-login", "chapter-1-complete"]
}
```

### Collection: quizResults
```javascript
quizResults/{resultId}
{
  userId: "abc123",
  chapterId: "chapter-01",
  score: 85,
  totalQuestions: 40,
  correctAnswers: 34,
  timeSpent: 1200,       // seconds
  completedAt: timestamp,
  answers: [
    { questionId: 1, selected: "B", correct: true },
    ...
  ]
}
```

---

## 🎨 UI/UX DESIGN

### Màu sắc chính
```css
:root {
  --primary: #4F46E5;      /* Indigo - chính */
  --secondary: #10B981;    /* Green - hoàn thành */
  --warning: #F59E0B;      /* Amber - đang học */
  --danger: #EF4444;       /* Red - chưa học */
  --dark: #1F2937;         /* Gray - text */
  --light: #F9FAFB;        /* Gray - background */
}
```

### Layout chính
```
┌─────────────────────────────────────────────────────┐
│  🧪 Hóa 11 - Tễ          [Dashboard] [Logout]       │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐   │
│  │ Ch.1    │ │ Ch.2    │ │ Ch.3    │ │ Ch.4    │   │
│  │ ██████░░│ │ ████░░░░│ │ ░░░░░░░░│ │ ░░░░░░░░│   │
│  │ 75%     │ │ 50%     │ │ 0%      │ │ 0%      │   │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘   │
│                                                     │
│  Tiến độ tổng: ████████░░░░░░░░ 45%                │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

## ⚠️ LƯU Ý QUAN TRỌNG

### 1. Bảo mật
```javascript
// Firestore Rules - thêm sau khi test xong
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /quizResults/{resultId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### 2. Giới hạn miễn phí Firebase
| Hạng mục | Giới hạn | Đủ cho |
|----------|----------|--------|
| Auth users | 50,000/tháng | ✅ Dư |
| Firestore reads | 50,000/ngày | ✅ Dư |
| Firestore writes | 20,000/ngày | ✅ Dư |
| Storage | 1 GB | ✅ Dư |

### 3. GitHub Pages
- Chỉ host static files (HTML, CSS, JS)
- Không có server-side (nên dùng Firebase)
- Custom domain miễn phí
- HTTPS tự động

### 4. SEO & Performance
- Thêm meta tags
- Lazy load images
- Minify CSS/JS khi deploy
- Cache assets

---

## 🚀 DEPLOY LÊN GITHUB PAGES

### Bước 1: Tạo Repository
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/[username]/hoa11-tez.git
git push -u origin main
```

### Bước 2: Enable GitHub Pages
1. Vào Settings → Pages
2. Source: Deploy from branch
3. Branch: main, folder: / (root)
4. Save

### Bước 3: Access
- URL: https://[username].github.io/hoa11-tez

---

## ✅ CHECKLIST TRƯỚC KHI BẮT ĐẦU

```
□ Có tài khoản GitHub
□ Có tài khoản Google (cho Firebase)
□ Đã hiểu cấu trúc dự án
□ Đã đọc Firebase docs cơ bản
□ Sẵn sàng code!
```

---

## 📞 CẦN HỖ TRỢ?

- Firebase Docs: https://firebase.google.com/docs
- GitHub Pages: https://pages.github.com
- Tailwind CSS: https://tailwindcss.com/docs
