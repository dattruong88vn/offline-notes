# Offline Notes

Ứng dụng ghi chú PWA (React + TypeScript + Vite + vite-plugin-pwa + Dexie).
Thêm / sửa / xóa ghi chú hoạt động hoàn toàn khi offline. Dữ liệu được lưu trong IndexedDB.

## Chạy project

```bash
npm install
npm run dev       # dev server (service worker KHÔNG chạy ở chế độ dev)
npm run build     # type-check + build production
npm run preview   # serve bản build, dùng để test PWA/offline
npm run lint      # ESLint
npm run format    # Prettier
```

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
- [ ] Reload khi vẫn offline: mọi thay đổi vẫn còn. Kiểm tra ở **Application → IndexedDB → OfflineNotesDB → notes**

### 4. Trở lại online

- [ ] Tắt Offline thì badge đổi về **Online**
- [ ] Console không có lỗi

### 5. Cập nhật service worker (`registerType: 'autoUpdate'`)

- [ ] Sửa code, chạy lại `npm run build && npm run preview`, rồi reload. SW mới tự kích hoạt và cache cũ được dọn
      (`cleanupOutdatedCaches`)
- [ ] Nếu vẫn thấy bản cũ: tick **Update on reload** hoặc **Unregister** và **Clear site data**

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
