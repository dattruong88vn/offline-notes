# Offline Notes

Ứng dụng ghi chú PWA (React + TypeScript + Vite + vite-plugin-pwa + Dexie).
Thêm / sửa / xóa ghi chú hoạt động hoàn toàn khi offline. Dữ liệu được lưu trong IndexedDB
(database `NotesDB`) và có thể đồng bộ lên cloud bằng Dexie Cloud khi đăng nhập.

## Chạy project

```bash
npm install
npm run dev       # dev server (service worker KHÔNG chạy ở chế độ dev)
npm run build     # type-check + build production
npm run preview   # serve bản build, dùng để test PWA/offline
npm run lint      # ESLint
npm run format    # Prettier
```

## Đồng bộ cloud (Dexie Cloud)

Không đăng nhập thì app chạy hoàn toàn local như Phần 1. Đăng nhập (OTP qua email) thì ghi chú được
đồng bộ giữa các thiết bị dùng cùng tài khoản.

### Thiết lập

```bash
npx dexie-cloud create                          # tạo database cloud, xác thực bằng OTP gửi qua email
npx dexie-cloud whitelist http://localhost:5173 # origin của npm run dev
npx dexie-cloud whitelist http://localhost:4173 # origin của npm run preview
cp .env.example .env.local                      # rồi điền VITE_DEXIE_CLOUD_URL
```

- `npx dexie-cloud create` sinh ra `dexie-cloud.json` (chứa URL database) và `dexie-cloud.key`
  (client id/secret). Lấy URL database điền vào `VITE_DEXIE_CLOUD_URL` trong `.env.local`.
- `.env.local`, `dexie-cloud.json`, `dexie-cloud.key` là bí mật, đã nằm trong `.gitignore`, **không commit**.
  Chỉ commit `.env.example` với giá trị rỗng.
- Sau khi đổi `.env.local` phải chạy lại `npm run dev` / `npm run build` (biến env được nhúng lúc build).
- Khi deploy, whitelist thêm origin production.

### Cách hoạt động

- Sync chỉ chạy **khi app đang mở** (không bật `tryUseServiceWorker`). Service worker của app chỉ
  precache app shell, không cache hay chặn request tới Dexie Cloud.
- Thay đổi khi offline được lưu vào IndexedDB và tự đẩy lên cloud khi có mạng lại.
- Xung đột được Dexie Cloud **merge theo từng field được ghi**: field nào được ghi ở cả 2 nơi thì bản
  sau cùng thắng (last write wins). Vì `updateNote` hiện ghi cả `title` và `content` mỗi lần lưu, trên
  thực tế lần lưu sau cùng thắng cả ghi chú.

## Checklist kiểm thử offline

> Service worker chỉ chạy trên bản build. Luôn test bằng `npm run build && npm run preview`
> (mặc định http://localhost:4173). Dùng Chrome/Edge DevTools.

### 1. Service worker và cache

- [ ] `npm run build` in ra `PWA … mode generateSW`, và sinh ra `dist/sw.js` cùng `dist/manifest.webmanifest`
- [ ] Mở app lần đầu khi đang online. Vào DevTools → **Application → Service Workers**, thấy `sw.js` ở trạng thái
      **activated and is running**
- [ ] Reload 1 lần, khi đó trang được SW kiểm soát (`navigator.serviceWorker.controller !== null`)
- [ ] **Application → Cache Storage** có `workbox-precache-v2-…` chứa `index.html`, JS, CSS, icon
- [ ] **Application → Manifest** hiển thị tên "Offline Notes", icon 192×192 và 512×512 (có maskable),
      không có cảnh báo về khả năng cài đặt (installability)

### 2. Reload khi offline

- [ ] Tạo 1 ghi chú khi đang online
- [ ] DevTools → **Network → Offline** (hoặc tick **Offline** ở tab Service Workers)
- [ ] Badge trên header đổi từ **Online** sang **Offline** mà không cần reload
- [ ] Reload trang (F5) thì app vẫn mở được (được phục vụ từ precache), không hiện trang lỗi mạng
- [ ] Ghi chú đã tạo lúc online vẫn còn

### 3. CRUD khi offline

- [ ] **Thêm**: nhập tiêu đề + nội dung rồi bấm "Thêm ghi chú". Ghi chú xuất hiện đầu danh sách
- [ ] **Sửa**: bấm "Sửa", form được điền sẵn dữ liệu. Đổi tiêu đề rồi bấm "Lưu thay đổi", danh sách cập nhật
- [ ] **Xóa**: bấm "Xóa", ghi chú biến mất khỏi danh sách
- [ ] **Validate**: tiêu đề chỉ có khoảng trắng thì hiện lỗi "Tiêu đề không được để trống"
- [ ] **Trạng thái rỗng**: xóa hết ghi chú thì hiện "Chưa có ghi chú nào…"
- [ ] Reload khi vẫn offline: mọi thay đổi vẫn còn. Kiểm tra ở **Application → IndexedDB → NotesDB → notes**
      (database `OfflineNotesDB` của Phần 1 không còn được dùng)

### 4. Trở lại online

- [ ] Tắt Offline thì badge đổi về **Online**
- [ ] Console không có lỗi

### 5. Cập nhật service worker (`registerType: 'autoUpdate'`)

- [ ] Sửa code, chạy lại `npm run build && npm run preview`, rồi reload. SW mới tự kích hoạt và cache cũ được dọn
      (`cleanupOutdatedCaches`)
- [ ] Nếu vẫn thấy bản cũ: tick **Update on reload** hoặc **Unregister** và **Clear site data**

## Checklist kiểm thử đồng bộ

> Cần `.env.local` có `VITE_DEXIE_CLOUD_URL` và origin đã được whitelist. Header hiển thị badge sync:
> Chưa đăng nhập / Offline / Đang đồng bộ / Đã đồng bộ / Lỗi đồng bộ.

- [ ] **1. Chưa đăng nhập: CRUD vẫn chạy local như Phần 1.**
      Cách: không bấm "Đăng nhập", thêm / sửa / xóa ghi chú. Kỳ vọng: badge "Chưa đăng nhập", dữ liệu nằm
      trong IndexedDB `NotesDB`, không có lỗi console.
- [ ] **2. Đăng nhập (OTP email): dữ liệu local được đẩy lên cloud.**
      Cách: bấm "Đăng nhập", nhập email, nhập mã OTP. Kỳ vọng: header hiện email, badge chuyển
      "Đang đồng bộ" rồi "Đã đồng bộ"; ghi chú tạo lúc chưa đăng nhập vẫn còn.
- [ ] **3. Mở app ở trình duyệt/thiết bị thứ 2, đăng nhập cùng tài khoản: thấy cùng ghi chú.**
      Cách: dùng trình duyệt khác hoặc cửa sổ ẩn danh. Kỳ vọng: danh sách ghi chú giống thiết bị 1.
- [ ] **4. Tắt mạng (DevTools → Offline), thêm/sửa/xóa ở thiết bị 1; bật mạng: thiết bị 2 tự cập nhật.**
      Kỳ vọng: khi offline badge là "Offline" và CRUD vẫn chạy; bật mạng lại thì thiết bị 1 chuyển
      "Đã đồng bộ" và thiết bị 2 (đang mở) cập nhật mà không cần reload.
- [ ] **5. Sửa cùng 1 ghi chú ở 2 thiết bị khi offline, bật mạng lại: kiểm tra kết quả merge.**
      Kỳ vọng: không mất ghi chú, không tạo bản trùng; 2 thiết bị hội tụ về cùng một nội dung. Hiện
      `updateNote` luôn ghi cả `title` và `content`, nên bản được đẩy lên sau cùng thắng **cả hai field**
      (kể cả khi mỗi thiết bị chỉ sửa một field). Ghi lại kết quả thực tế quan sát được.
      Hạn chế đã biết: form sửa giữ một bản chụp (snapshot) của ghi chú, nên thay đổi từ xa đối với ghi
      chú đang mở trong form sẽ không hiện ra, và bấm "Lưu thay đổi" sẽ ghi đè thay đổi đó.
- [ ] **6. `npm run build && npm run preview`: app vẫn mở được khi offline (Service Worker) và sync hoạt
      động khi có mạng.**
      Cách: mở http://localhost:4173 (origin đã whitelist), đăng nhập, bật Offline rồi reload. Kỳ vọng: app
      mở từ precache; tắt Offline thì badge về "Đã đồng bộ" và thay đổi lúc offline được đẩy lên cloud.

## Kết quả kiểm thử

Ngày 2026-12-07, chạy tự động trên bản build (`vite preview`) bằng Chromium headless (Playwright 1.64.1),
dùng `context.setOffline(true)` để giả lập mất mạng:

| #   | Hạng mục                                                     | Kết quả |
| --- | ------------------------------------------------------------ | ------- |
| 1   | SW đăng ký và ở trạng thái `activated`                       | ✅ Pass |
| 2   | Trang được SW kiểm soát sau khi reload                       | ✅ Pass |
| 3   | Precache chứa app shell (8 entry)                            | ✅ Pass |
| 4   | Manifest được link, có icon 192/512                          | ✅ Pass |
| 5   | Online: thêm ghi chú, badge "Online"                         | ✅ Pass |
| 6   | Mất mạng thì badge chuyển "Offline"                          | ✅ Pass |
| 7   | Reload khi offline vẫn mở được app từ cache                  | ✅ Pass |
| 8   | Dữ liệu còn sau khi reload offline                           | ✅ Pass |
| 9   | Offline: thêm / sửa (form điền sẵn) / xóa                    | ✅ Pass |
| 10  | Tiêu đề rỗng bị từ chối, hiện lỗi `role="alert"`             | ✅ Pass |
| 11  | Thay đổi lúc offline vẫn còn sau khi reload                  | ✅ Pass |
| 12  | Có mạng lại thì badge về "Online"                            | ✅ Pass |
| 13  | Không có lỗi JS chưa bắt (uncaught)                          | ✅ Pass |

Chưa kiểm thử tự động (cần kiểm tra thủ công theo checklist ở trên): cài đặt app (Add to Home
Screen) trên thiết bị thật, luồng cập nhật SW sang phiên bản mới, và các trình duyệt Safari/Firefox.
