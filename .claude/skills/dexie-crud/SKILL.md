---
name: dexie-crud
description: Cách dùng Dexie trong offline-notes — khai báo schema, versioning, CRUD với useLiveQuery, xử lý lỗi IndexedDB. Dùng khi sửa src/db.ts hoặc hook truy cập dữ liệu (useNotes).
---

# Dexie CRUD

> Project dùng Dexie Cloud: PK là `@id` (chuỗi), `Note.id: string` — xem thêm skill `dexie-cloud`.

## Schema
```ts
db.version(1).stores({
  notes: '@id, title, updatedAt', // @id = PK chuỗi do Dexie Cloud sinh; title, updatedAt = index
});
```
- Chuỗi schema chỉ liệt kê **PK + các field cần index**. Field không index (vd. `content`)
  vẫn được lưu, không cần khai báo.
- Chỉ index field dùng để query/sort (`orderBy('updatedAt')`).

## Versioning
- **Không sửa** `version(1)` sau khi đã phát hành. Thay đổi schema → thêm version mới:
  ```ts
  db.version(2).stores({ notes: '@id, title, updatedAt, pinned' }).upgrade((tx) =>
    tx.table('notes').toCollection().modify((n) => { n.pinned = false; }),
  );
  ```
- Giữ khai báo version cũ để Dexie migrate dữ liệu người dùng.

## CRUD + useLiveQuery
```ts
const notes = useLiveQuery(() => db.notes.orderBy('updatedAt').reverse().toArray(), []);
// undefined trong lần render đầu (đang load) → xử lý trạng thái loading.

await db.notes.add({ title, content, updatedAt: Date.now() });
await db.notes.update(id, { title, updatedAt: Date.now() }); // chỉ ghi field thực sự đổi
await db.notes.delete(id);
```
- `update()` chỉ truyền các field người dùng đã đổi (so với bản gốc lúc bắt đầu sửa), để Dexie Cloud
  merge theo field không ghi đè thay đổi từ thiết bị khác.
- `useLiveQuery` tự re-render khi bảng thay đổi — **không** tự giữ state danh sách bằng useState.
- Luôn cập nhật `updatedAt` khi add/update.
- Validate input (trim, title không rỗng) trước khi ghi.

## Xử lý lỗi
- Mọi thao tác ghi là async và có thể reject (`QuotaExceededError`, `ConstraintError`,
  DB bị chặn bởi tab khác…). Hook trả lỗi ra ngoài hoặc ném lại để UI hiển thị.
- Bắt lỗi với `unknown`, không `any`:
  ```ts
  try { await db.notes.add(note); }
  catch (err: unknown) { setError(err instanceof Error ? err.message : 'Unknown error'); }
  ```
- `update()` trả về số bản ghi đã cập nhật — `0` nghĩa là id không tồn tại.
