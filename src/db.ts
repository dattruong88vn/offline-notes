import Dexie, { type EntityTable } from 'dexie';

export interface Note {
  id: number;
  title: string;
  content: string;
  updatedAt: number;
}

export const DB_NAME = 'OfflineNotesDB';

export const db = new Dexie(DB_NAME) as Dexie & {
  notes: EntityTable<Note, 'id'>;
};

db.version(1).stores({
  notes: '++id, title, updatedAt',
});
