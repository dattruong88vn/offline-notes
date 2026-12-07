import { useLiveQuery } from 'dexie-react-hooks';

import { db } from '../db';
import type { Note } from '../db';

export type NoteInput = Pick<Note, 'title' | 'content'>;

interface UseNotesResult {
  notes: Note[];
  isLoading: boolean;
  addNote: (input: NoteInput) => Promise<Note['id']>;
  updateNote: (id: Note['id'], input: NoteInput) => Promise<void>;
  removeNote: (id: Note['id']) => Promise<void>;
}

function normalize(input: NoteInput): NoteInput {
  const title = input.title.trim();
  if (!title) {
    throw new Error('Tiêu đề không được để trống');
  }
  return { title, content: input.content.trim() };
}

async function addNote(input: NoteInput): Promise<Note['id']> {
  return db.notes.add({ ...normalize(input), updatedAt: Date.now() });
}

async function updateNote(id: Note['id'], input: NoteInput): Promise<void> {
  const updated = await db.notes.update(id, { ...normalize(input), updatedAt: Date.now() });
  if (updated === 0) {
    throw new Error(`Không tìm thấy ghi chú #${id}`);
  }
}

async function removeNote(id: Note['id']): Promise<void> {
  await db.notes.delete(id);
}

export function useNotes(): UseNotesResult {
  const notes = useLiveQuery(() => db.notes.orderBy('updatedAt').reverse().toArray(), []);

  return {
    notes: notes ?? [],
    isLoading: notes === undefined,
    addNote,
    updateNote,
    removeNote,
  };
}
