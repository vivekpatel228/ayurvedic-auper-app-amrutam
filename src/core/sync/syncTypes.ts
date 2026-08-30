/**
 * Sync Engine Types & Mutation Definitions
 */

export type SyncOperationType =
  | 'BOOK_CONSULTATION'
  | 'CANCEL_CONSULTATION'
  | 'CHECKOUT_ORDER'
  | 'UPDATE_CART'
  | 'UPDATE_CART_CHECKOUT';

export type SyncStatus = 'pending' | 'syncing' | 'failed' | 'conflict' | 'completed';

export interface SyncQueueItem<TPayload = Record<string, unknown>> {
  id: string;
  type: SyncOperationType;
  idempotencyKey: string;
  payload: TPayload;
  createdAt: string;
  retryCount: number;
  maxRetries: number;
  status: SyncStatus;
  lastError?: string;
}
