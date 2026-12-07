---
name: pwa-service-worker
description: Cấu hình và debug PWA cho offline-notes — vite-plugin-pwa, web app manifest, precache vs runtime cache, registerType, xử lý update service worker, quy trình test offline. Dùng khi sửa vite.config.ts phần PWA, manifest, icon, hoặc khi app không chạy offline.
---

# PWA / Service Worker

## Cấu hình vite-plugin-pwa (generateSW)
```ts
VitePWA({
  registerType: 'prompt',
  injectRegister: false, // đăng ký qua useRegisterSW trong useAppUpdate
  includeManifestIcons: false, // globPatterns đã quét icon trong dist/
  manifest: {
    name: 'Offline Notes',
    short_name: 'Notes',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    theme_color: '#...',
    background_color: '#...',
    icons: [
      { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
      { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
      { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  },
  workbox: {
    globPatterns: ['**/*.{js,css,html,svg,png,ico}'], // manifest do plugin tự thêm
    navigateFallback: '/index.html',
    cleanupOutdatedCaches: true,
  },
});
```
- **Tránh precache trùng**: `globPatterns` đã quét mọi file trong `dist/` (kể cả `public/`).
  Thêm `includeAssets`, để `includeManifestIcons` mặc định, hoặc thêm `webmanifest` vào glob
  sẽ tạo entry trùng trong `sw.js`. Kiểm tra:
  `grep -o 'url:"[^"]*"' dist/sw.js | sort | uniq -d` phải rỗng.
- `tsconfig.app.json` → `"types": ["vite/client", "vite-plugin-pwa/client", "vite-plugin-pwa/react"]`
  để có type cho `virtual:pwa-register/react`.
- Icon 192 và 512 là bắt buộc để installable.

## Precache vs runtime cache
- **Precache** (`globPatterns`): app shell được build ra (HTML/JS/CSS/icon) — tải lúc SW install,
  bảo đảm mở app khi offline. Đây là thứ app này cần.
- **Runtime cache** (`runtimeCaching`): tài nguyên ngoài/động (API, CDN font). App dữ liệu
  hoàn toàn trong IndexedDB nên **không cần** runtime cache; đừng thêm nếu không có yêu cầu.
- `navigateFallback: '/index.html'` để reload mọi route SPA khi offline.

## registerType & update SW
Project dùng **`prompt`**: SW mới cài xong ở trạng thái waiting, chỉ kích hoạt khi người dùng bấm.
- `src/hooks/useAppUpdate.ts` gọi `useRegisterSW` (`virtual:pwa-register/react`), trả về
  `needRefresh`, `reload()` (= `updateServiceWorker(true)` → gửi `SKIP_WAITING` rồi reload) và
  `dismiss()`.
- `src/components/UpdatePrompt.tsx` render banner "Có phiên bản mới" (Tải lại / Để sau),
  `role="status"` + `aria-live="polite"`; mount **một lần** trong `App.tsx`.
- **Chỉ gọi `useAppUpdate` ở một chỗ**: `useRegisterSW` đăng ký SW trong initializer của
  `useState`, gọi ở component thứ hai sẽ đăng ký lặp.
- Không bật `skipWaiting`/`clientsClaim` trong `workbox`. Kiểm tra sau build: `skipWaiting` trong
  `dist/sw.js` chỉ nằm trong handler message `SKIP_WAITING`.
- Giới hạn đã biết:
  - "Tải lại" reload **mọi tab** đang được SW kiểm soát → form chưa lưu ở tab khác bị mất.
  - Chưa có kiểm tra update định kỳ; SW mới chỉ được phát hiện khi điều hướng/reload.
  - Người dùng còn SW `autoUpdate` cũ chỉ nhận bản mới sau khi đóng hết tab.
- (`autoUpdate` — SW tự `skipWaiting` + `clientsClaim` — chỉ dùng nếu bỏ hẳn UI hỏi người dùng.)
- Lỗi hay gặp: đổi `registerType` nhưng SW cũ vẫn kiểm soát → Unregister trong DevTools.

### Test update prompt
1. `npm run build && npm run preview`, mở app (SW activated).
2. Sửa code bất kỳ → `npm run build` lại (preview vẫn chạy) → reload trang.
3. DevTools → Application → Service Workers: SW mới "waiting to activate"; banner hiện ra.
4. "Để sau" → banner ẩn, SW vẫn waiting. "Tải lại" → SW mới activated, trang reload.

## Test offline (bắt buộc dùng bản build)
1. `npm run build && npm run preview` (SW **không** chạy ở `npm run dev` mặc định).
2. DevTools → Application → Service Workers: trạng thái **activated and is running**.
3. Application → Cache Storage: có `workbox-precache-v2-...` chứa index.html, JS, CSS, icon.
4. Network → chọn **Offline** (hoặc tick Offline ở tab Service Workers) → reload: app vẫn mở.
5. CRUD khi offline → kiểm tra IndexedDB (Application → IndexedDB → NotesDB).
6. Lighthouse/Application → Manifest: không có lỗi installability.

## Debug
- Thay đổi không thấy → SW cũ cache: "Update on reload" hoặc Unregister + Clear storage.
- `dist/sw.js` và `dist/manifest.webmanifest` phải tồn tại sau build.
- `index.html` phải có `<link rel="manifest">` (plugin tự chèn) và `theme-color` meta.
