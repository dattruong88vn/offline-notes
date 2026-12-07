# offline-notes

Ứng dụng ghi chú PWA, CRUD hoạt động hoàn toàn khi offline (dữ liệu lưu trong IndexedDB).

## Tech stack

- React + TypeScript (strict) + Vite
- vite-plugin-pwa (Workbox, `generateSW`) — service worker + web app manifest
- Dexie + dexie-react-hooks (`useLiveQuery`) — IndexedDB
- Dexie Cloud (`dexie-cloud-addon`) — đồng bộ cloud, đăng nhập OTP email
- ESLint (flat config, typescript-eslint) + Prettier

## Lệnh

| Lệnh | Mục đích |
|---|---|
| `npm run dev` | Chạy dev server |
| `npm run build` | Type-check (`tsc -b`) + build production |
| `npm run preview` | Serve bản build (dùng để test SW/offline) |
| `npm run lint` | ESLint toàn project |
| `npm run format` | Prettier ghi đè format |
| `npx dexie-cloud create` | Tạo database Dexie Cloud (OTP email) — người dùng tự chạy |
| `npx dexie-cloud whitelist <origin>` | Whitelist origin (`http://localhost:5173`, `http://localhost:4173`) |

## Dexie Cloud

- Skill: `.claude/skills/dexie-cloud/SKILL.md`.
- PK `@id` (chuỗi duy nhất toàn cục), không `++id`; `Note.id: string`; không tự sinh id.
- `db.cloud.configure({ databaseUrl })` gọi trong `src/db.ts` trước request đầu tiên.
- `databaseUrl` lấy từ `VITE_DEXIE_CLOUD_URL` trong `.env.local` (mẫu: `.env.example`).
- **Bí mật, không commit:** `dexie-cloud.key`, `.env.local`.
- Xung đột do Dexie Cloud tự merge theo field — không tự viết outbox.
- Không bật `tryUseServiceWorker`; sync chạy khi app đang mở.

## Cấu trúc thư mục

```
src/
  db.ts            # Dexie database, interface Note, schema
  components/      # Component UI (PascalCase.tsx)
  hooks/           # Custom hooks (useXxx.ts)
  App.tsx          # Layout chính
  main.tsx         # Entry
public/            # Icon PWA, static assets
```

## Quy ước code

- TypeScript `strict: true`; **không dùng `any`** (dùng `unknown` + narrowing nếu cần).
- Chỉ function component + hooks; không class component.
- File component đặt tên **PascalCase** (`NoteForm.tsx`); hook bắt đầu bằng **`use`** (`useNotes.ts`).
- Dùng `import type` cho import chỉ chứa type.
- Logic dữ liệu/side effect tách ra custom hook, component chỉ lo render.

## Quy tắc commit (BẮT BUỘC)

1. Mỗi bước = 1 commit riêng, không gộp nhiều bước.
2. Trước khi commit: `npm run lint` và `npm run build` phải pass.
3. Conventional Commits, tiếng Anh: `type(scope): short description`
   (type: feat, fix, chore, docs, refactor, style, test, build).
4. Chỉ `git add` đúng các file của bước đó — không `git add .` bừa bãi. Chỉ push khi được yêu cầu.
5. Sau mỗi commit: in hash + message và 1 dòng tóm tắt.
6. Chỉ làm đúng phạm vi yêu cầu, không thêm tính năng ngoài danh sách.
7. Lỗi lint/build phát hiện trong bước nào thì sửa trong chính bước đó trước khi commit.

## Git flow

- `main`: nhánh ổn định, **không commit trực tiếp**.
- `develop`: nhánh làm việc — mọi commit code/docs đều thực hiện trên `develop`.
- Khi xong một đợt: `npm run lint` + `npm run build` pass trên `develop`, rồi merge vào `main`:
  `git switch main && git merge --no-ff develop && git switch develop`.
- Remote: `origin` (GitHub). Push `develop`/`main` chỉ khi được yêu cầu.

## Skills & subagents

- Skills: `.claude/skills/` — react-conventions, typescript-strict, dexie-crud, dexie-cloud,
  pwa-service-worker, git-commit-convention, code-style.
- Subagents: `.claude/agents/` — react-ts-developer, dexie-data-engineer, pwa-sw-specialist,
  convention-checker (chỉ đọc), code-reviewer (chỉ đọc).
- Quy trình mỗi bước: subagent chính thực hiện → convention-checker + code-reviewer kiểm tra → commit.
