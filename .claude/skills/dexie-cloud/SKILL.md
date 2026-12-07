---
name: dexie-cloud
description: Đồng bộ dữ liệu offline-notes lên cloud bằng Dexie Cloud — addon dexieCloud, khóa chính @id, db.cloud.configure, login/logout, đọc currentUser/syncState bằng useObservable, bảo mật key và biến môi trường, whitelist origin. Dùng khi sửa src/db.ts phần cloud, hook auth/sync, hoặc cấu hình Dexie Cloud.
---

# Dexie Cloud

## Khai báo database
```ts
import Dexie, { type EntityTable } from 'dexie';
import dexieCloud from 'dexie-cloud-addon';

export interface Note {
  id: string; // Dexie Cloud sinh id dạng chuỗi duy nhất toàn cục
  title: string;
  content: string;
  updatedAt: number;
}

export const db = new Dexie('NotesDB', { addons: [dexieCloud] }) as Dexie & {
  notes: EntityTable<Note, 'id'>;
};

db.version(1).stores({
  notes: '@id, title, updatedAt', // @id = PK chuỗi do Dexie Cloud sinh
});

db.cloud.configure({
  databaseUrl: import.meta.env.VITE_DEXIE_CLOUD_URL,
  requireAuth: false,
});
```

## Khóa chính
- PK phải là **chuỗi duy nhất toàn cục**: dùng `@id`, **KHÔNG** dùng `++id`
  (auto-increment sẽ trùng giữa các thiết bị).
- `Note.id` kiểu `string`. Khi `add()` **không truyền id** — Dexie Cloud tự sinh.
- Đổi PK từ `++id` sang `@id` không migrate được tại chỗ → đổi tên database (hoặc xóa DB cũ).

## Thứ tự khởi tạo
- `new Dexie(name, { addons: [dexieCloud] })` rồi `db.version(...).stores(...)`.
- `db.cloud.configure({ databaseUrl })` **phải gọi trước request đầu tiên** lên db
  (đặt ngay trong `src/db.ts`, ở module scope).

## TypeScript
- Không dùng `any`. Khai báo kiểu biến env trong `src/vite-env.d.ts`:
  ```ts
  interface ImportMetaEnv {
    readonly VITE_DEXIE_CLOUD_URL: string;
  }
  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }
  ```

## Đăng nhập / trạng thái
```ts
import { useObservable } from 'dexie-react-hooks';

const user = useObservable(db.cloud.currentUser);   // user.isLoggedIn, user.email
const syncState = useObservable(db.cloud.syncState); // phase, status, error

await db.cloud.login();  // OTP qua email (UI mặc định của addon)
await db.cloud.logout();
```
- Đọc observable bằng `useObservable` (dexie-react-hooks), không tự subscribe bằng useEffect.
- Logic auth/sync tách ra custom hook (`useCloudAuth`, `useSyncStatus`); component chỉ render.

## Xung đột
- Dexie Cloud **tự merge theo từng field** (update thay đổi field nào thì sync field đó).
- **Không** tự viết outbox / hàng đợi sync / cờ `dirty`.
- Dùng `update(id, changes)` thay vì `put()` toàn bộ object, và `changes` **chỉ chứa field thực sự đổi**
  (so với bản gốc lúc bắt đầu sửa) — ghi cả field không đổi sẽ ghi đè thay đổi từ thiết bị khác.

## Bảo mật
- `dexie-cloud.key` (client id/secret do `npx dexie-cloud create` sinh) là **bí mật** —
  phải nằm trong `.gitignore`, **không commit**.
- `databaseUrl` đặt trong biến môi trường `VITE_DEXIE_CLOUD_URL` (`.env.local`, không commit);
  commit `.env.example` với giá trị rỗng.

## Lệnh CLI
| Lệnh | Mục đích |
|---|---|
| `npm i dexie@latest dexie-cloud-addon@latest` | Cài addon (giữ `dexie` và addon cùng major) |
| `npx dexie-cloud create` | Tạo database cloud (xác thực OTP email), sinh `dexie-cloud.json` + `dexie-cloud.key` |
| `npx dexie-cloud whitelist <origin>` | Cho phép origin gọi DB, vd. `http://localhost:5173`, `http://localhost:4173` |

- Khi deploy, whitelist thêm origin production.

## Phạm vi
- Không bật `tryUseServiceWorker` (cần custom SW) — sync chạy khi app đang mở.
