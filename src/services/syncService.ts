import { getPendingSubmissions, markSynced } from '../lib/db';

const API_URL = 'http://localhost:3000/forms/submit';

export async function syncPendingSubmissions() {
  const pending = await getPendingSubmissions();
  if (pending.length === 0) return;

  for (const item of pending) {
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, data: item.payload }),
      });

      // Treat 2xx AND 409 (already exists / duplicate) both as "done"
      if (res.ok || res.status === 409) {
        await markSynced(item.id);
      }
      // else: leave pending, will retry on next sync trigger
    } catch (err) {
      // Network dropped again mid-sync — just stop and try later
      break;
    }
  }
}