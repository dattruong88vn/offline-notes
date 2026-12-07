import type { Note } from '../db';

export interface NoteListProps {
  notes: Note[];
  isLoading?: boolean;
  onEdit: (note: Note) => void;
  onDelete: (note: Note) => void;
}

const dateFormatter = new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'short',
  timeStyle: 'short',
});

export function NoteList({ notes, isLoading = false, onEdit, onDelete }: NoteListProps) {
  if (isLoading) {
    return <p className="note-list__status">Đang tải ghi chú…</p>;
  }

  if (notes.length === 0) {
    return <p className="note-list__status">Chưa có ghi chú nào. Hãy thêm ghi chú đầu tiên!</p>;
  }

  return (
    <ul className="note-list" aria-label="Danh sách ghi chú">
      {notes.map((note) => (
        <li key={note.id} className="note-list__item">
          <article>
            <h3>{note.title}</h3>
            {note.content && <p className="note-list__content">{note.content}</p>}
            <time dateTime={new Date(note.updatedAt).toISOString()}>
              Cập nhật: {dateFormatter.format(note.updatedAt)}
            </time>
          </article>
          <div className="note-list__actions">
            <button
              type="button"
              aria-label={`Sửa ghi chú "${note.title}"`}
              onClick={() => {
                onEdit(note);
              }}
            >
              Sửa
            </button>
            <button
              type="button"
              aria-label={`Xóa ghi chú "${note.title}"`}
              onClick={() => {
                onDelete(note);
              }}
            >
              Xóa
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
