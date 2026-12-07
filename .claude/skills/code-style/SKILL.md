---
name: code-style
description: Code style của offline-notes — ESLint + Prettier, thứ tự import, quy tắc đặt tên, giới hạn độ dài hàm. Dùng khi kiểm tra format/lint/naming hoặc review style.
---

# Code style

## Công cụ
- ESLint flat config (`eslint.config.js`): `@eslint/js`, `typescript-eslint`,
  `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `eslint-config-prettier`.
- Prettier (`.prettierrc`): `singleQuote: true`, `semi: true`, `trailingComma: "all"`,
  `printWidth: 100`.
- Lệnh: `npm run lint`, `npm run format` (ghi), `npm run format:check` (chỉ kiểm tra).
- ESLint lo chất lượng code; Prettier lo format — không cấu hình rule format trong ESLint.

## Thứ tự import
1. Thư viện ngoài (`react`, `dexie`, `dexie-react-hooks`…)
2. Module nội bộ (`../db`, `./hooks/useNotes`, `./components/NoteForm`)
3. Type-only import (`import type ...`) có thể đặt cạnh nhóm tương ứng
4. Style / asset (`./App.css`)
Mỗi nhóm cách nhau 1 dòng trống.

## Đặt tên
| Loại | Quy tắc | Ví dụ |
|---|---|---|
| Component + file | PascalCase | `NoteList.tsx` |
| Hook + file | camelCase bắt đầu `use` | `useOnlineStatus.ts` |
| Biến / hàm | camelCase | `updatedAt`, `handleSubmit` |
| Type / interface | PascalCase | `Note`, `NoteFormProps` |
| Hằng số module | UPPER_SNAKE_CASE | `DB_NAME` |
| Boolean | tiền tố `is/has/can` | `isOnline`, `isEditing` |
| Handler | `handleXxx`; prop callback `onXxx` | `handleDelete`, `onDelete` |

## Giới hạn
- Hàm/component ≤ ~50 dòng; vượt → tách hàm con hoặc custom hook.
- Độ sâu lồng nhau ≤ 3 cấp; ưu tiên early return.
- Không để `console.log` trong code commit (cho phép `console.error` khi xử lý lỗi).
- Không comment code chết.
