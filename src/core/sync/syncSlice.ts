import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { SyncQueueItem, SyncStatus } from './syncTypes';

export interface SyncState {
  queue: SyncQueueItem[];
  isSyncing: boolean;
  lastSyncTimestamp: number | null;
  lastSyncError: string | null;
}

const initialState: SyncState = {
  queue: [],
  isSyncing: false,
  lastSyncTimestamp: null,
  lastSyncError: null,
};

export const syncSlice = createSlice({
  name: 'sync',
  initialState,
  reducers: {
    enqueueOperation: (state, action: PayloadAction<Omit<SyncQueueItem, 'id' | 'createdAt' | 'retryCount' | 'status'>>) => {
      // Prevent duplicate enqueue with same idempotency key
      const existing = state.queue.find((item) => item.idempotencyKey === action.payload.idempotencyKey);
      if (!existing) {
        state.queue.push({
          ...action.payload,
          id: `sync_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          createdAt: new Date().toISOString(),
          retryCount: 0,
          status: 'pending',
        });
      }
    },
    updateOperationStatus: (
      state,
      action: PayloadAction<{ id: string; status: SyncStatus; error?: string }>
    ) => {
      const item = state.queue.find((i) => i.id === action.payload.id);
      if (item) {
        item.status = action.payload.status;
        if (action.payload.error) {
          item.lastError = action.payload.error;
          item.retryCount += 1;
        }
      }
    },
    removeCompletedOperation: (state, action: PayloadAction<string>) => {
      state.queue = state.queue.filter((item) => item.id !== action.payload);
    },
    setSyncingState: (state, action: PayloadAction<boolean>) => {
      state.isSyncing = action.payload;
      if (!action.payload) {
        state.lastSyncTimestamp = Date.now();
      }
    },
    setSyncError: (state, action: PayloadAction<string | null>) => {
      state.lastSyncError = action.payload;
    },
    clearSyncQueue: (state) => {
      state.queue = [];
      state.isSyncing = false;
      state.lastSyncError = null;
    },
  },
});

export const {
  enqueueOperation,
  updateOperationStatus,
  removeCompletedOperation,
  setSyncingState,
  setSyncError,
  clearSyncQueue,
} = syncSlice.actions;

export default syncSlice.reducer;
