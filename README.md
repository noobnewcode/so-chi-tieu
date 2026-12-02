# Sổ chi tiêu (PWA — chạy được trên điện thoại)

## Chạy thử trên máy tính
    npm install
    npm run dev
Đăng nhập demo: demo@example.com / Demo@123 (đã có dữ liệu mẫu, lưu trong LocalStorage của trình duyệt).

## Đưa lên điện thoại (cần địa chỉ HTTPS)
1. `npm run build` → thư mục `dist/`.
2. Cách nhanh nhất: kéo thả thư mục `dist/` vào https://app.netlify.com/drop (hoặc đẩy lên GitHub rồi nhập vào Vercel).
   File `public/_redirects` và `vercel.json` đã xử lý sẵn việc chuyển trang.
3. Mở địa chỉ nhận được trên điện thoại:
   - Android (Chrome): Cài đặt → "Cài đặt ứng dụng".
   - iPhone (Safari): Chia sẻ → "Thêm vào MH chính".
   Hoặc vào app → Cài đặt → "Cài ứng dụng lên điện thoại".

## Đồng bộ nhiều thiết bị (Supabase)
- Chạy `supabase/001_auth.sql`, `supabase/002_data.sql`; copy `.env.example` → `.env`, điền URL + anon key rồi build lại.
- Trong Supabase: Authentication → URL Configuration, thêm `https://<tên-miền-của-bạn>/dat-lai-mat-khau` vào Redirect URLs.
- Không có Supabase thì dữ liệu chỉ nằm trên từng thiết bị.

## Lưu ý
- Nhắc nhở chạy khi app đang mở (hoặc ở nền ngắn hạn). iPhone chỉ nhận thông báo khi đã thêm vào màn hình chính (iOS 16.4+).
- Mỗi lần phát hành bản mới, tăng `V` trong `public/sw.js` nếu muốn ép máy cũ làm mới.
