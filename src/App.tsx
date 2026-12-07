import { useState } from 'react';

import { AuthButton } from './components/AuthButton';
import { NoteForm } from './components/NoteForm';
import { NoteList } from './components/NoteList';
import { UpdatePrompt } from './components/UpdatePrompt';
import type { Note } from './db';
import { useNotes } from './hooks/useNotes';
import type { NoteInput } from './hooks/useNotes';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { useSyncIndicator } from './hooks/useSyncIndicator';

import './App.css';

function App() {
  const { notes, isLoading, addNote, updateNote, removeNote } = useNotes();
  const isOnline = useOnlineStatus();
  const syncIndicator = useSyncIndicator();
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [listError, setListError] = useState<string | null>(null);

  async function handleSubmit(input: NoteInput) {
    if (editingNote) {
      await updateNote(editingNote, input);
      setEditingNote(null);
    } else {
      await addNote(input);
    }
  }

  async function handleDelete(note: Note) {
    setListError(null);
    try {
      await removeNote(note.id);
      if (editingNote?.id === note.id) {
        setEditingNote(null);
      }
    } catch (err: unknown) {
      setListError(err instanceof Error ? err.message : 'Không thể xóa ghi chú');
    }
  }

  return (
    <div className="app">
      <header className="app__header">
        <h1>Offline Notes</h1>
        <div className="app__header-actions">
          <span
            className={`status-badge ${isOnline ? 'status-badge--online' : 'status-badge--offline'}`}
            role="status"
            aria-live="polite"
          >
            {isOnline ? 'Online' : 'Offline'}
          </span>
          {syncIndicator && (
            <span
              className={`status-badge status-badge--${syncIndicator.indicator}`}
              role="status"
              aria-live="polite"
            >
              {syncIndicator.label}
            </span>
          )}
          <AuthButton />
        </div>
      </header>

      <UpdatePrompt />

      <main className="app__main">
        <section aria-labelledby="form-heading">
          <h2 id="form-heading">{editingNote ? 'Sửa ghi chú' : 'Ghi chú mới'}</h2>
          <NoteForm
            key={editingNote ? `edit-${editingNote.id}` : 'new'}
            note={editingNote ?? undefined}
            onSubmit={handleSubmit}
            onCancel={
              editingNote
                ? () => {
                    setEditingNote(null);
                  }
                : undefined
            }
          />
        </section>

        <section aria-labelledby="list-heading">
          <h2 id="list-heading">Danh sách ({notes.length})</h2>
          {listError && (
            <p className="app__error" role="alert">
              {listError}
            </p>
          )}
          <NoteList
            notes={notes}
            isLoading={isLoading}
            onEdit={setEditingNote}
            onDelete={(note) => {
              void handleDelete(note);
            }}
          />
        </section>
      </main>
    </div>
  );
}

export default App;
