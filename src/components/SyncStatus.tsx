import { useEffect, useState } from "react";
import { getAllSubmissions } from "../lib/db";
import { onQueueChange } from "../lib/SyncEvents";
import { useOnlineStatus } from "../hooks/useOnlineStatus";
import "./SyncStatus.css";

export default function SyncStatus() {
  const [items, setItems] = useState<any[]>([]);
  const isOnline = useOnlineStatus();

  const refresh = async () => {
    const data = await getAllSubmissions();
    setItems(data);
  };

  useEffect(() => {
    refresh();
    const unsubscribe = onQueueChange(refresh);

    return () => {
      unsubscribe();
    };
  }, []);

  const syncedCount = items.filter(
    (item) => item.status === "synced"
  ).length;

  const pendingCount = items.filter(
    (item) => item.status !== "synced"
  ).length;

  return (
    <div className="sync-page">
      <div className="sync-card">

        <div className="sync-header">
          <div>
            <h2>Submission Status</h2>
            <p>Monitor offline and synced records</p>
          </div>

          <span
            className={`network ${
              isOnline ? "online" : "offline"
            }`}
          >
            {isOnline ? "🟢 Online" : "🔴 Offline"}
          </span>
        </div>

        <div className="stats">

          <div className="stat-box">
            <h3>{items.length}</h3>
            <p>Total Records</p>
          </div>

          <div className="stat-box pending">
            <h3>{pendingCount}</h3>
            <p>Pending</p>
          </div>

          <div className="stat-box synced">
            <h3>{syncedCount}</h3>
            <p>Synced</p>
          </div>

        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={2} className="empty">
                    No submissions found.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.payload?.name ?? item.id}</td>

                    <td>
                      {item.status === "synced" ? (
                        <span className="status synced-status">
                          ✅ Synced
                        </span>
                      ) : (
                        <span className="status pending-status">
                          ⏳ Pending
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}