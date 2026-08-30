import { useSelector } from 'react-redux';
import { RootState } from '../../app/store/rootReducer';
import { syncWorker } from './syncWorker';

export function useSyncQueue() {
  const syncState = useSelector((state: RootState) => state.sync);

  const pendingCount = syncState.queue.filter(
    (item) => item.status === 'pending' || item.status === 'syncing' || item.status === 'failed'
  ).length;

  const triggerSync = async () => {
    await syncWorker.processQueue();
  };

  return {
    queue: syncState.queue,
    isSyncing: syncState.isSyncing,
    pendingCount,
    lastSyncTimestamp: syncState.lastSyncTimestamp,
    lastSyncError: syncState.lastSyncError,
    triggerSync,
  };
}
