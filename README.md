# 🦉 English Fun Land – Bé Học Tiếng Anh

Ứng dụng web học tiếng Anh cho bé tiểu học theo phong cách **vừa học vừa chơi**.

## ✨ Tính năng
- 👋 Bé nhập tên ở lần đầu, tên được lưu trên máy (localStorage)
- 📚 Từ vựng: 237 từ / 21 chủ đề, mỗi từ có câu ví dụ – số đếm, thứ, tháng, đại từ nhân xưng, trạng từ tần suất
- 🎧 Nghe · 🎤 Nói (chấm phát âm) · 📖 Đọc (10 truyện) · ✏️ Viết (tập tô chữ, ghép chữ, xếp câu)
- 💬 Giao tiếp: 12 tình huống, 24 bài hội thoại, chế độ đóng vai
- 🎮 4 trò chơi · 📝 220 đề kiểm tra chấm điểm thang 10 · 🏆 Sao & huy hiệu

## 📁 Cấu trúc
```
index.html            Trang chính
assets/css/style.css  Giao diện
assets/js/data.js     Dữ liệu bài học (sửa/thêm từ, câu, hội thoại ở đây)
assets/js/app.js      Logic ứng dụng
favicon.svg, site.webmanifest, vercel.json
```
Trang tĩnh thuần HTML/CSS/JS – **không cần build, không cần cài đặt**.

## 🚀 Deploy lên Vercel
1. Tạo repo mới trên GitHub và upload toàn bộ file trong thư mục này (giữ nguyên cấu trúc).
2. Vào <https://vercel.com/new> → **Import** repo vừa tạo.
3. Framework Preset: **Other** · Build Command: để trống · Output Directory: để trống (`.`).
4. Bấm **Deploy** – xong! 🎉 Mỗi lần push lên GitHub, Vercel tự cập nhật.

## 💡 Lưu ý
- Nên dùng **Google Chrome** (máy tính / Android) để có giọng đọc và chấm phát âm tốt nhất. Micro chỉ hoạt động trên HTTPS – Vercel đã có sẵn.
- Chạy thử trên máy: mở `index.html` bằng trình duyệt, hoặc `npx serve .`
