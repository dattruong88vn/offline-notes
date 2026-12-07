---
name: git-commit-convention
description: Quy tắc commit của offline-notes — Conventional Commits, 1 bước = 1 commit, chỉ add đúng file, checklist trước khi commit. Dùng trước mọi lần git add/git commit hoặc khi kiểm tra commit message.
---

# Git commit convention

## Định dạng
```
type(scope): short description
```
- `type` ∈ `feat | fix | chore | docs | refactor | style | test | build`.
- `scope` tùy chọn, chữ thường (vd. `pwa`, `db`, `ui`, `notes`, `app`, `claude`).
- Mô tả: tiếng Anh, thể mệnh lệnh, chữ thường đầu câu, không dấu chấm cuối, ≤ 72 ký tự.
- Regex kiểm tra: `^(feat|fix|chore|docs|refactor|style|test|build)(\([a-z0-9-]+\))?: [a-z].{0,70}[^.]$`

## 1 bước = 1 commit
- Mỗi bước trong kế hoạch là đúng 1 commit; không gộp, không tách nhỏ.
- Lỗi phát hiện trong bước hiện tại → sửa rồi mới commit (không tạo commit `fix` rời).
- Chỉ dùng commit `fix` khi lỗi thuộc bước đã commit trước đó.

## Staging
- Không `git add .` / `git add -A` bừa bãi. Add đúng file: `git add src/db.ts`.
- Kiểm tra `git status` và `git diff --cached --stat` trước khi commit.
- Không commit `node_modules/`, `dist/`, `dev-dist/`, file `.env`, `.claude/settings.local.json`.
- Chỉ push khi được yêu cầu.

## Nhánh (git flow)
- Commit trên `develop`; **không commit trực tiếp lên `main`**.
- Merge vào `main` bằng `git merge --no-ff develop` sau khi lint + build pass trên `develop`.

## Checklist trước khi commit
- [ ] Đang ở nhánh `develop` (`git branch --show-current`)
- [ ] `npm run lint` pass (từ bước có ESLint)
- [ ] `npm run build` pass
- [ ] `git diff --cached` chỉ chứa file thuộc bước này
- [ ] Commit message đúng định dạng
- [ ] code-reviewer & convention-checker không còn vấn đề chặn

Sau commit: in `git log -1 --format='%h %s'` + 1 dòng tóm tắt.
