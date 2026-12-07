---
name: typescript-strict
description: Quy tắc TypeScript strict cho offline-notes — strict mode, tránh any, chọn type vs interface, import type, typing Dexie EntityTable. Dùng khi viết/sửa bất kỳ file .ts/.tsx nào.
---

# TypeScript strict

## Compiler
- `tsconfig.app.json` bật `"strict": true`, giữ `noUnusedLocals`, `noUnusedParameters`,
  `noFallthroughCasesInSwitch`, `verbatimModuleSyntax` (mặc định template Vite).
- Build phải pass `tsc -b` (chạy trong `npm run build`).

## Tránh `any`
- Cấm `any` (eslint `@typescript-eslint/no-explicit-any`). Dùng `unknown` rồi narrowing:
  ```ts
  catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
  }
  ```
- Không dùng non-null assertion `!` (bị chặn bởi `@typescript-eslint/no-non-null-assertion`);
  kiểm tra null thực sự rồi `throw` hoặc early return.
- Không ép kiểu `as` để “cho qua” lỗi; chỉ `as` khi thật sự biết rõ hơn compiler.

## `type` vs `interface`
- `interface` cho **mọi kiểu object** (entity, props, kết quả hook) — bắt buộc bởi
  `@typescript-eslint/consistent-type-definitions`: `interface Note { ... }`, `interface NoteFormProps { ... }`.
- `type` chỉ cho union, alias, mapped/utility type, kiểu hàm: `type NoteInput = Pick<Note, 'title' | 'content'>`.

## `import type`
- Với `verbatimModuleSyntax`, import chỉ dùng làm type phải là `import type`:
  ```ts
  import type { Note } from '../db';
  import { db } from '../db';
  ```

## Dexie EntityTable
```ts
import Dexie, { type EntityTable } from 'dexie';
import dexieCloud from 'dexie-cloud-addon';

export interface Note {
  id: string; // Dexie Cloud sinh (@id)
  title: string;
  content: string;
  updatedAt: number;
}

export const db = new Dexie('NotesDB', { addons: [dexieCloud] }) as Dexie & {
  notes: EntityTable<Note, 'id'>; // 'id' là primary key do Dexie Cloud sinh → optional khi add()
};
```
- Dùng `EntityTable<T, 'id'>` (Dexie ≥ 4) để `add()` không đòi `id`.
- Kiểu trả về của hook nên khai báo rõ (`interface UseNotesResult { ... }`).
