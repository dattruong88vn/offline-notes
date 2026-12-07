---
name: react-conventions
description: Quy ước viết React component và hook cho offline-notes — cấu trúc component, rules of hooks, typing props, tách logic ra custom hook, a11y cơ bản. Dùng khi tạo/sửa file trong src/components/ hoặc src/hooks/.
---

# React conventions

## Cấu trúc component
- Một component chính mỗi file, file PascalCase trùng tên component: `src/components/NoteForm.tsx`.
- Function component, export named: `export function NoteForm(props: NoteFormProps) {}`.
- Thứ tự trong thân component: hooks → derived values → handlers → `return` JSX.
- Không định nghĩa component lồng trong component khác.

## Rules of hooks
- Chỉ gọi hook ở top-level của component/hook, không trong if/loop/callback.
- Hook custom đặt ở `src/hooks/`, tên bắt đầu bằng `use`, file `useXxx.ts`.
- Khai báo đủ dependency cho `useEffect`/`useCallback`/`useMemo` (eslint `react-hooks/exhaustive-deps`).
- `useEffect` có subscription (event listener) phải cleanup.

## Typing props
```tsx
interface NoteListProps {
  notes: Note[];
  onEdit: (note: Note) => void;
  onDelete: (id: number) => void;
}
```
- Dùng `interface` cho props (rule `consistent-type-definitions`); callback đặt tên `onXxx`, handler nội bộ `handleXxx`.
- Không dùng `React.FC`; không dùng `any`.
- Prop tùy chọn dùng `?` và có giá trị mặc định khi destructure.

## Tách logic ra custom hook
- Truy cập Dexie, `navigator.onLine`, event listener… nằm trong hook (`useNotes`, `useOnlineStatus`).
- Component nhận dữ liệu/handler qua props hoặc từ hook, không import `db` trực tiếp trong UI.

## A11y cơ bản
- Mỗi input có `<label htmlFor>` (hoặc `aria-label`).
- Dùng `<button type="button|submit">` cho hành động, không gắn onClick vào `<div>`.
- Nút có ngữ cảnh mơ hồ cần `aria-label` rõ ràng (vd. `Xóa ghi chú "abc"`).
- Vùng trạng thái thay đổi động (badge online/offline) dùng `role="status"` / `aria-live="polite"`.
- Danh sách dùng `<ul>/<li>`; form dùng `<form onSubmit>`.
