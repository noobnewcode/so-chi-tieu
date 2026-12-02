# Hướng dẫn cài Sổ chi tiêu lên iPhone và Android

## Cách A — Cài như app từ trình duyệt (khuyên dùng, không cần Mac, không tốn phí)
1. `npm install` → `npm run build` → được thư mục `dist/`.
2. Kéo thả `dist/` vào https://app.netlify.com/drop để có địa chỉ https://....netlify.app
3. Android (Chrome): mở địa chỉ → menu ⋮ → "Cài đặt ứng dụng".
   iPhone (Safari): mở địa chỉ → nút Chia sẻ → "Thêm vào MH chính".

## Cách B — App Android thật (file .apk)
Cần: Node 18+, JDK 17, Android Studio (https://developer.android.com/studio).
    npm install
    npm run cap:assets      # tạo icon + màn hình chờ (chạy được sau khi đã add nền tảng)
    npx cap add android
    npm run android         # build web + đồng bộ + mở Android Studio
Trong Android Studio: Build → Build Bundle(s)/APK(s) → Build APK(s).
File nằm ở android/app/build/outputs/apk/debug/app-debug.apk. Chép vào điện thoại và mở để cài
(bật "Cho phép cài ứng dụng từ nguồn này" khi được hỏi).
Hoặc cắm cáp USB (bật Gỡ lỗi USB) rồi bấm nút Run ▶ trong Android Studio.

## Cách C — App iPhone thật (cần máy Mac)
Cần: máy Mac, Xcode (App Store), CocoaPods (`brew install cocoapods`), cáp USB.
    npm install
    npx cap add ios
    npm run cap:assets
    npm run ios             # build web + đồng bộ + mở Xcode
Trong Xcode: chọn target "App" → Signing & Capabilities → Team = Apple ID của bạn → cắm iPhone →
chọn iPhone ở thanh trên → bấm Run ▶.
Trên iPhone: Cài đặt → Quyền riêng tư & Bảo mật → Chế độ nhà phát triển (bật), rồi
Cài đặt → Cài đặt chung → Quản lý VPN & thiết bị → tin cậy chứng chỉ của bạn.
Tài khoản Apple miễn phí: app hết hạn sau 7 ngày (build lại để dùng tiếp).
Muốn dùng lâu dài hoặc gửi cho người khác qua TestFlight / App Store: cần Apple Developer Program (99 USD/năm).

## Sau mỗi lần sửa code
    npm run cap:sync        # build lại web và chép vào app Android/iOS
