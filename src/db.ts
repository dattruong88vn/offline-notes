import Dexie, { type EntityTable } from 'dexie';
import dexieCloud from 'dexie-cloud-addon';

export interface Note {
  id: string;
  title: string;
  content: string;
  updatedAt: number;
}

// Đổi tên DB: PK đổi từ ++id sang @id không migrate được tại chỗ.
export const DB_NAME = 'NotesDB';

export const db = new Dexie(DB_NAME, { addons: [dexieCloud] }) as Dexie & {
  notes: EntityTable<Note, 'id'>;
};

db.version(1).stores({
  notes: '@id, title, updatedAt',
});

db.cloud.configure({
  databaseUrl: import.meta.env.VITE_DEXIE_CLOUD_URL,
  requireAuth: false,
});
