import { useId, useState } from 'react';
import type { SubmitEvent } from 'react';

import type { Note } from '../db';
import type { NoteInput } from '../hooks/useNotes';

export interface NoteFormProps {
  /** Ghi chú đang sửa; bỏ trống = chế độ thêm mới. Parent nên đặt `key` theo id để reset form. */
  note?: Note;
  onSubmit: (input: NoteInput) => Promise<void>;
  onCancel?: () => void;
}

export function NoteForm({ note, onSubmit, onCancel }: NoteFormProps) {
  const [title, setTitle] = useState(note?.title ?? '');
  const [content, setContent] = useState(note?.content ?? '');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const titleId = useId();
  const contentId = useId();

  const isEditing = note !== undefined;

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await onSubmit({ title, content });
      if (!isEditing) {
        setTitle('');
        setContent('');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Không thể lưu ghi chú');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      className="note-form"
      aria-label={isEditing ? 'Sửa ghi chú' : 'Thêm ghi chú'}
      onSubmit={(event) => {
        void handleSubmit(event);
      }}
    >
      <label htmlFor={titleId}>Tiêu đề</label>
      <input
        id={titleId}
        value={title}
        required
        maxLength={200}
        onChange={(event) => {
          setTitle(event.target.value);
        }}
      />

      <label htmlFor={contentId}>Nội dung</label>
      <textarea
        id={contentId}
        value={content}
        rows={4}
        onChange={(event) => {
          setContent(event.target.value);
        }}
      />

      {error && (
        <p className="note-form__error" role="alert">
          {error}
        </p>
      )}

      <div className="note-form__actions">
        <button type="submit" disabled={isSubmitting}>
          {isEditing ? 'Lưu thay đổi' : 'Thêm ghi chú'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} disabled={isSubmitting}>
            Hủy
          </button>
        )}
      </div>
    </form>
  );
}
