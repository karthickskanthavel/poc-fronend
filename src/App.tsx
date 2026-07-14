import { useEffect } from 'react';
import MyForm from './components/MyForm';
import { syncPendingSubmissions } from './services/syncService';
import SyncStatus from './components/SyncStatus';
 
function App() {
  useEffect(() => {
    // Try syncing whenever the browser comes back online
    window.addEventListener('online', syncPendingSubmissions);
 
    // Also try once on initial app load (in case items were queued
    // during a previous offline session and the tab was reopened online)
    syncPendingSubmissions();
 
    return () => window.removeEventListener('online', syncPendingSubmissions);
  }, []);
 
  return (
    <div>
      <h1>Offline-capable Form</h1>
      <MyForm />
      <SyncStatus />
    </div>
  );
}
 
export default App;