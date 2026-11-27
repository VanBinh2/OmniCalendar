# OmniCalendar V2 — Lịch đa quốc gia

**Phiên bản:** 2.0.0  
**Website:** https://omnicalendar-8c35f.web.app  
**Nền tảng:** Web, Android, iOS.

React Native / Expo SDK 54 / TypeScript. Không cần server. Đây là mã nguồn chưa build native, không phải bản đã được duyệt cửa hàng.

## Windows 11
Cài Node.js 22, Git, Android Studio nếu chạy emulator. Mở PowerShell tại thư mục dự án:
```
npm install
npx expo install --fix
npx expo-doctor
npm run typecheck
npx expo start
```
Nếu PowerShell chặn npm, dùng npm.cmd và npx.cmd. Expo Go chỉ dùng thử giao diện; kiểm thử thông báo bằng development build.
```
npx eas-cli@latest login
npx eas-cli@latest build:configure
npx eas-cli@latest build --platform android --profile development
npx expo start --dev-client
```
Cài development build lên điện thoại. iOS dùng EAS cloud, tài khoản Apple Developer và thiết bị đã đăng ký nếu cần.

## Build
```
npx eas-cli@latest build --platform android --profile preview
npx eas-cli@latest build --platform android --profile production
npx eas-cli@latest build --platform ios --profile production
```
Preview Android xuất APK; production xuất AAB / IPA. Đổi package và bundle identifier thành tên duy nhất của bạn trước khi phát hành. Kiểm tra SDK mục tiêu hiện hành, nâng Expo nếu cần. Chuẩn bị icon, screenshots, chính sách riêng tư, khai báo dữ liệu và kiểm thử theo yêu cầu cửa hàng. https://docs.expo.dev/deploy/build-project/

## Phạm vi
Chọn quốc gia, lịch tháng, ngày Gregorian và lịch phụ, chuyển Gregorian sang các lịch ICU hỗ trợ, chuyển ngược âm Việt, sự kiện và nhắc một lần, SQLite, thông báo local, sửa/xóa, thông báo thử. Các nước chưa có adapter chỉ hiện Gregorian. Âm Việt dùng mô hình xấp xỉ UTC+7 (1900–2100), chưa được đối chiếu đầy đủ; các hệ lịch ICU phụ thuộc thiết bị. Hijri tính toán không đồng nghĩa ngày quan sát thực tế. Giao diện tiếng Việt. Chưa có ngày lễ, lặp lại, sao lưu, dark mode, đa ngôn ngữ, lịch Nepal/Myanmar, chuyển ngược mọi hệ lịch hoặc khôi phục lịch sau reboot được kiểm chứng. Không cam kết giờ thông báo tuyệt đối. Android có thể cần bật Alarms & reminders trong Settings; nếu quyền bị từ chối hoặc force-stop, thông báo có thể không đến. iOS có giới hạn thông báo chờ. Thời điểm nhắc được tính theo múi giờ thiết bị lúc lưu.

## Kiểm thử thủ công bắt buộc
- Chọn VN, kiểm tra 17/02/2026 tương ứng mùng 1 tháng 1 âm; kiểm tra tháng nhuận bằng nguồn độc lập.
- Tạo nhắc sau 2 phút, khóa màn hình, kiểm tra nội dung; thử offline, sửa và xóa trước khi đến giờ.
- Kiểm tra quyền bị từ chối, khởi động lại, đổi múi giờ, giới hạn iOS; kiểm tra không trùng thông báo.
- Kiểm tra cả Android và iOS thật trước khi phát hành.

Không có tài khoản, quảng cáo hay gửi dữ liệu lên server trong mã nguồn này. Dữ liệu nằm trên thiết bị. Chưa có kiểm thử native hoặc xác nhận tương thích dependency thực tế.

## V2 — Web, Android, iOS

Node.js 20.19+ (khuyến nghị bản LTS tương thích Expo SDK 54).

```powershell
npm install
npx expo install --fix
npm run web
```

Mở địa chỉ localhost được Terminal in ra (thường 8081). Xuất website: `npm run build:web`, triển khai thư mục `dist` lên hosting HTTPS.

Web lưu dữ liệu trong localStorage theo trình duyệt/origin, không đồng bộ với điện thoại. Cho phép thông báo trong trình duyệt. Phải giữ trang mở; tab nền có thể bị trì hoãn, thông báo quá hạn được thử lại khi mở trang. Không có Web Push, service worker hay PWA offline. Một số trình duyệt mobile không hỗ trợ Notification constructor. Không dùng nhiều tab đồng thời để tránh thông báo trùng. Xóa dữ liệu trình duyệt sẽ mất sự kiện.

Android/iOS giữ SQLite và Expo Notifications. Giữ nguyên package/bundle identifier. Kiểm thử bằng development build trên thiết bị thật. Bản Web đã được người dùng xác nhận triển khai và truy cập thành công trên Firebase Hosting. Chưa xác nhận build hoặc chạy native thực tế. Các giới hạn Calendar Engine của V1 vẫn còn.


## Triển khai Web lên Firebase Hosting

### 1. Chuẩn bị trên Windows 11 (CMD)

```cmd
cd /d C:\Users\ADMIN\Desktop\OmniCalendar
node --version
npm --version
npm install
npm install -g firebase-tools
firebase login
```

Đường dẫn trên là ví dụ theo môi trường triển khai hiện tại. Thay bằng đường dẫn thực tế nếu cần. Firebase CLI cần tài khoản có quyền triển khai project `omnicalendar-8c35f`.

### 2. Cấu hình Hosting

Nếu chưa khởi tạo Hosting, chạy `firebase init hosting`, chọn project hiện có `omnicalendar-8c35f`, thư mục public là `dist`, chọn Yes cho SPA, không ghi đè HTML của Expo. Nếu đã cấu hình, không chạy lại init.

Giữ nguyên `firebase.json` đang hoạt động trên máy. Dưới đây là cấu hình tham khảo, giữ các header cách ly cross-origin, SPA rewrite và chính sách kiểm tra lại cache:

```json
{
  "hosting": {
    "site": "omnicalendar-8c35f",
    "public": "dist",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "headers": [
      {
        "source": "**",
        "headers": [
          {"key": "Cache-Control", "value": "no-cache, must-revalidate"},
          {"key": "Cross-Origin-Opener-Policy", "value": "same-origin"},
          {"key": "Cross-Origin-Embedder-Policy", "value": "credentialless"},
          {"key": "X-Content-Type-Options", "value": "nosniff"},
          {"key": "X-Frame-Options", "value": "SAMEORIGIN"},
          {"key": "Referrer-Policy", "value": "strict-origin-when-cross-origin"}
        ]
      },
      {
        "source": "/_expo/static/js/**",
        "headers": [
          {"key": "Cache-Control", "value": "public, max-age=31536000, immutable"}
        ]
      }
    ],
    "rewrites": [{"source": "**", "destination": "/index.html"}]
  }
}
```

Chỉ cache dài hạn các bundle có tên chứa hash. HTML được kiểm tra lại khi truy cập; tab đang mở không tự cập nhật khi deploy. Cache cũ hoặc service worker (nếu bổ sung sau này) có thể cần xử lý riêng. Firebase Hosting không tự cung cấp Authentication hoặc Firestore cho ứng dụng; V2 vẫn lưu dữ liệu cục bộ.

### 3. Build và kiểm thử

```cmd
npx expo export --platform web --clear
npx expo serve --port 3000
```

Mở http://localhost:3000, kiểm tra giao diện, chuyển lịch và tạo/sửa/xóa sự kiện. Dừng server bằng Ctrl+C trước khi deploy.

### 4. Deploy và cập nhật phiên bản

```cmd
firebase deploy --only hosting --project omnicalendar-8c35f
```

Sau mỗi lần sửa mã nguồn:

```cmd
npx expo export --platform web --clear && firebase deploy --only hosting --project omnicalendar-8c35f
```

Website: https://omnicalendar-8c35f.web.app

Kiểm tra header thực tế:

```cmd
curl.exe -I https://omnicalendar-8c35f.web.app/
```

### 5. Xử lý lỗi thường gặp

| Lỗi | Cách xử lý |
| --- | --- |
| `npm` hoặc `node` is not recognized | Cài Node.js LTS tương thích, kiểm tra PATH, mở lại CMD. |
| PowerShell chặn npm.ps1 | Dùng CMD hoặc npm.cmd / npx.cmd. |
| `Unable to resolve ... wa-sqlite.wasm` | Kiểm tra import storage theo nền tảng; Web dùng localStorage, native dùng SQLite. Nếu thực sự dùng SQLite Web, kiểm tra Metro hỗ trợ wasm và header cách ly cross-origin. |
| `Firebase Hosting Setup Complete` | Kiểm tra `public/index.html` có phải trang mặc định Firebase; nếu đúng, đổi tên hoặc di chuyển file này ra ngoài public, xóa dist và build lại. |
| `Unexpected token` trong firebase.json | Kiểm tra JSON, không dán lệnh CMD vào file. |
| Website hiển thị phiên bản cũ | Kiểm tra nội dung dist, project đích, HTTP Cache-Control và cache trình duyệt. |

Kiểm tra JSON trong CMD:

```cmd
node -e "JSON.parse(require('fs').readFileSync('firebase.json','utf8')); console.log('JSON OK')"
```

Kiểm tra HTML mặc định Firebase:

```cmd
findstr /i /c:"Welcome to Firebase Hosting" dist\index.html
```

Nếu tìm thấy và đã xác nhận `public/index.html` là file mặc định Firebase, sao lưu file đó ra ngoài public, sau đó chạy:

```cmd
rmdir /s /q dist
npx expo export --platform web --clear
```

Không xóa tài nguyên public khác nếu ứng dụng cần chúng.

## Tài liệu tham khảo

- Expo: https://docs.expo.dev/
- Firebase Hosting: https://firebase.google.com/docs/hosting/full-config
- Expo Notifications: https://docs.expo.dev/versions/latest/sdk/notifications/

## Trạng thái triển khai

- Web: người dùng xác nhận truy cập thành công sau khi sửa Hosting.
- Android/iOS: cần kiểm thử native và build phát hành.
- Cấu hình Hosting thực tế trên máy sau lần sửa cuối chưa được cung cấp lại; ví dụ trên không thay thế việc kiểm tra cấu hình đang hoạt động.
