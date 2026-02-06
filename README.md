# 🧪 Website Học Hóa 11 Premium

Website học Hóa 11 dành cho học sinh **Tễ** - từ 56% lên 9+ trong 35 ngày với hệ thống gamification đầy đủ.

## ✨ Tính năng nổi bật

### 🎮 Gamification System
- **XP & Level System**: Nhận XP khi học, làm quiz, đọc lý thuyết
- **Achievements**: 20+ huy hiệu thành tích để thu thập
- **Daily Challenges**: 3 thử thách mỗi ngày với XP bonus
- **Streak Counter**: Theo dõi chuỗi ngày học liên tiếp

### 📚 Nội dung học tập
- **6 Chương Hóa 11** với lý thuyết và bài tập
  - Chương 1: Ancol - Phenol (20 câu quiz)
  - Chương 2: Cacbon - Silic (15 câu)
  - Chương 3: Điện li - pH (15 câu)
  - Chương 4: Nitơ - Photpho (15 câu)
  - Chương 5: Hidrocacbon (15 câu)
  - Chương 6: Tổng ôn + Đề thi (15 câu + 15 phút)
- **95+ câu hỏi quiz** tập trung vào lỗi sai thường gặp
- **30+ Flashcards** công thức hóa học

### 🤖 AI Trợ Giảng (Kimi/Moonshot)
- Chat với AI để hỏi bất kỳ câu hỏi nào về Hóa 11
- Hỗ trợ bởi Kimi API (OpenAI-compatible)
- Gợi ý câu hỏi nhanh

### 🎯 Công cụ hỗ trợ
- **Dark Mode**: Chế độ tối bảo vệ mắt
- **Sound Effects**: Âm thanh khi trả lờii đúng/sai
- **Confetti Effects**: Hiệu ứng vui khi đạt streak
- **Bookmarks**: Đánh dấu câu hỏi quan trọng
- **Wrong Answers Review**: Ôn tập câu sai
- **Personal Notes**: Ghi chú riêng cho từng chương

## 🚀 Cách sử dụng

### 1. Chạy local
```bash
cd HOA11_WEB
python -m http.server 8080
# Mở http://localhost:8080
```

### 2. Cấu hình AI Chat (Tùy chọn)
Website sử dụng Kimi (Moonshot) AI. Để AI hoạt động:

1. Copy file `js/ai-config.local.example.js` thành `js/ai-config.local.js`
2. Thay `YOUR_KIMI_API_KEY_HERE` bằng API key của bạn từ [platform.moonshot.cn](https://platform.moonshot.cn/)
3. Hoặc thêm key vào localStorage:
   ```javascript
   localStorage.setItem('hoa11_kimi_api_key', 'sk-kimi-xxx...');
   ```

⚠️ **Lưu ý bảo mật**: File `js/ai-config.local.js` đã được thêm vào `.gitignore` và sẽ không được commit lên GitHub.

### 3. Triển khai lên GitHub Pages
1. Fork hoặc push repo này lên GitHub
2. Vào Settings → Pages
3. Chọn branch `master` hoặc `main`
4. Website sẽ chạy tại `https://yourusername.github.io/hoa11-premium/`

## 🛠️ Công nghệ sử dụng

- **Frontend**: HTML5, Tailwind CSS, Vanilla JavaScript
- **Storage**: LocalStorage (dữ liệu local), Firebase (tùy chọn)
- **AI**: Kimi/Moonshot API (OpenAI-compatible)
- **Charts**: Chart.js cho biểu đồ tiến độ

## 📁 Cấu trúc thư mục

```
HOA11_WEB/
├── index.html              # Trang chủ
├── dashboard.html          # Dashboard ngườii dùng
├── ai-chat.html           # AI Chat interface
├── flashcards.html        # Flashcards học công thức
├── review.html            # Ôn tập câu sai
├── chapters/              # Nội dung 6 chương
│   ├── 01-ancol-phenol/
│   ├── 02-cacbon-silic/
│   ├── 03-dien-li-ph/
│   ├── 04-nito-photpho/
│   ├── 05-hidrocacbon/
│   └── 06-tong-on/
├── js/
│   ├── gemini-config.js   # Cấu hình AI (Kimi)
│   ├── ai-config.local.example.js  # Mẫu config local
│   ├── premium.js         # Hệ thống gamification
│   └── ...
└── css/style.css          # Styles chung
```

## 📝 Lưu ý cho ngườii dùng

- Website lưu dữ liệu (XP, tiến độ, câu sai) vào **localStorage** của trình duyệt
- Xóa cache/trình duyệt sẽ mất dữ liệu (trừ khi đăng nhập Firebase)
- API key AI nên giữ bí mật, không chia sẻ công khai

## 🤝 Đóng góp

Dự án được tạo cho học sinh Te. Bạn có thể:
- Thêm câu hỏi quiz mới vào các chương
- Cải thiện giao diện
- Thêm tính năng mới
- Báo lỗi hoặc gợi ý tính năng

## 📄 License

MIT License - Tự do sử dụng cho mục đích học tập.

---

Made with ❤️ for Te | 2024 | Premium Edition
