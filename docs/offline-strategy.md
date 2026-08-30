# Offline Synchronization & Persistence Architecture

## 1. Overview

Amrutam is built with an offline-first foundation. Key patient workflows—such as booking doctor appointments, modifying the remedy cart, cancelling appointments, and toggling wishlists—function seamlessly without active internet connectivity.

---

## 2. Offline State Lifecycle & Data Flow

```
[User Action: e.g. Book Consultation]
                   │
                   ▼
       Is Device Currently Online?
        /                      \
      YES                      NO
      /                          \
[Execute Online API]      [Generate Local Optimistic Entity]
      │                   [Set Status: "pending_sync"]
      ▼                   [Save to Redux / AsyncStorage]
[Server Confirmed]        [Enqueue Mutation into Sync Queue]
                                 │
                                 ▼
                     [Network State Listener Detects Online]
                     [Or App Resumes from Foreground]
                                 │
                                 ▼
                     [Sync Worker Processes Queue]
                                 │
                     ┌───────────┴───────────┐
                     ▼                       ▼
            [Success Response]       [Conflict / Expiry]
                     │                       │
                     ▼                       ▼
           [Update ID to Server ID]   [Set Status: "conflict"]
           [Update Status: "confirmed"][Prompt User in Toast]
           [Remove from Sync Queue]   [Keep in Queue for Review]
```

---

## 3. Core Components

### A. Idempotency Key Engine (`src/core/utils/idGenerator.ts`)
- Every mutation (e.g. `BOOK_CONSULTATION`, `UPDATE_CART_CHECKOUT`) is assigned a deterministic or UUID-stamped idempotency key.
- Ensures duplicate submissions over unstable cellular networks or double-tap taps never create duplicate bookings on the backend.

### B. Sync Queue (`src/core/sync/syncSlice.ts`)
- Stores queue items with structure:
  ```typescript
  export interface SyncQueueItem<TPayload = Record<string, unknown>> {
    id: string;
    type: SyncOperationType;
    idempotencyKey: string;
    payload: TPayload;
    createdAt: string;
    retryCount: number;
    maxRetries: number;
    status: 'pending' | 'syncing' | 'failed' | 'conflict' | 'completed';
    lastError?: string;
  }
  ```

### C. Background Sync Worker (`src/core/sync/syncWorker.ts`)
- Automatically triggered when network state transitions to online or when the app is brought to the foreground (`AppState.addEventListener('change')`).
- Implements exponential retry backoff and handles conflict resolution (e.g., if a booked slot was taken by another user in the interim).

### D. Selective Persistence Policy (`src/app/store/store.ts`)
- **Persisted Slices**: `auth`, `cart`, `wishlist`, `consultation` (bookings), `sync` (queue).
- **Ephemeral Slices**: Raw cached lists and search query states (`shop.products`, `healthRecords.records`, `consultation.doctors`) are excluded from persistence to avoid stale memory footprints and high cache serialization overhead.
