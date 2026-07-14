import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
 
interface FormDB extends DBSchema {
  submissions: {
    key: string; // uuid
    value: {
      id: string;
      payload: Record<string, any>;
      createdAt: number;
      status: 'pending' | 'synced' | 'failed';
    };
  };
}
 
let dbPromise: Promise<IDBPDatabase<FormDB>>;
 
export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<FormDB>('offline-forms', 1, {
      upgrade(db) {
        db.createObjectStore('submissions', { keyPath: 'id' });
      },
    });
  }
  return dbPromise;
}
 
export async function queueSubmission(payload: Record<string, any>, id: string) {
  const db = await getDB();
  await db.put('submissions', {
    id,
    payload,
    createdAt: Date.now(),
    status: 'pending',
  });
}
 
export async function getPendingSubmissions() {
  const db = await getDB();
  const all = await db.getAll('submissions');
  return all.filter((s) => s.status === 'pending');
}
 
export async function markSynced(id: string) {
  const db = await getDB();
  const item = await db.get('submissions', id);
  if (item) {
    await db.put('submissions', { ...item, status: 'synced' });
  }
}
 
export async function getAllSubmissions() {
  const db = await getDB();
  return db.getAll('submissions');
}