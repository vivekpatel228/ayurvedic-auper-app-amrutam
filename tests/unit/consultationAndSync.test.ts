import consultationReducer, {
  addBooking,
  cancelBooking,
  updateBookingStatus,
  ConsultationState,
} from '../../src/features/consultation/store/consultationSlice';
import syncReducer, {
  enqueueOperation,
  updateOperationStatus,
  removeCompletedOperation,
  clearSyncQueue,
  SyncState,
} from '../../src/core/sync/syncSlice';
import { generateIdempotencyKey } from '../../src/core/utils/idGenerator';
import { BookingRecord } from '../../src/mocks/handlers/doctorApiHandler';

describe('Consultation & Offline Sync Engine Unit Tests', () => {
  describe('Idempotency Key Generator', () => {
    it('generates consistent unique keys with action and payload context', () => {
      const timestamp = 1725000000000;
      const key1 = generateIdempotencyKey('booking', 'doc_1_2026-08-30', timestamp);
      const key2 = generateIdempotencyKey('booking', 'doc_2_2026-08-30', timestamp);

      expect(key1).toBeDefined();
      expect(key1.startsWith('idemp_booking_doc_1')).toBe(true);
      expect(key2.startsWith('idemp_booking_doc_2')).toBe(true);
      expect(key1).not.toBe(key2);
    });
  });

  describe('Consultation State Slice', () => {
    const mockBooking: BookingRecord = {
      id: 'bk_local_123',
      idempotencyKey: 'idemp_123',
      doctorId: 'doc_1',
      doctorName: 'Dr. Aarav Shastri',
      doctorSpecialization: 'Kayachikitsa (Internal Medicine)',
      doctorAvatar: 'https://example.com/avatar.jpg',
      date: '2026-08-30',
      time: '10:00 AM',
      period: 'Morning',
      fee: 650,
      status: 'pending_sync',
      patientName: 'Rahul Sharma',
      patientPhone: '+91 98765 43210',
      createdAt: new Date().toISOString(),
    };

    const initialConsultationState: ConsultationState = {
      doctors: [],
      bookings: [mockBooking],
      page: 1,
      total: 1,
      hasMore: false,
      isLoading: false,
      isFetchingMore: false,
      error: null,
      filters: {},
      selectedDoctor: null,
      isSubmittingBooking: false,
      slots: [],
      slotsLoading: false,
      bookingError: null,
    };

    it('adds pending offline booking to consultation state', () => {
      const state = consultationReducer(initialConsultationState, addBooking(mockBooking));
      expect(state.bookings.length).toBe(1);
      expect(state.bookings[0].status).toBe('pending_sync');
    });

    it('updates booking status from pending_sync to confirmed when synced', () => {
      const state = consultationReducer(
        initialConsultationState,
        updateBookingStatus({ id: 'bk_local_123', status: 'confirmed', newId: 'bk_srv_999' })
      );

      expect(state.bookings[0].status).toBe('confirmed');
      expect(state.bookings[0].id).toBe('bk_srv_999');
    });

    it('cancels consultation booking', () => {
      const state = consultationReducer(initialConsultationState, cancelBooking('bk_local_123'));
      expect(state.bookings[0].status).toBe('cancelled');
    });
  });

  describe('Sync Queue Slice', () => {
    const initialSyncState: SyncState = {
      queue: [],
      isSyncing: false,
      lastSyncTimestamp: null,
      lastSyncError: null,
    };

    it('enqueues sync operations with initial pending status and retry count 0', () => {
      const state = syncReducer(
        initialSyncState,
        enqueueOperation({
          type: 'BOOK_CONSULTATION',
          idempotencyKey: 'key_1',
          payload: { doctorId: 'doc_1' },
          maxRetries: 3,
        })
      );

      expect(state.queue.length).toBe(1);
      expect(state.queue[0].type).toBe('BOOK_CONSULTATION');
      expect(state.queue[0].status).toBe('pending');
      expect(state.queue[0].retryCount).toBe(0);
    });

    it('updates operation status and increments retry count on failure', () => {
      let state = syncReducer(
        initialSyncState,
        enqueueOperation({
          type: 'BOOK_CONSULTATION',
          idempotencyKey: 'key_1',
          payload: { doctorId: 'doc_1' },
          maxRetries: 3,
        })
      );

      const opId = state.queue[0].id;
      state = syncReducer(
        state,
        updateOperationStatus({ id: opId, status: 'failed', error: 'Network timeout' })
      );

      expect(state.queue[0].status).toBe('failed');
      expect(state.queue[0].retryCount).toBe(1);
      expect(state.queue[0].lastError).toBe('Network timeout');
    });

    it('removes completed operation from sync queue', () => {
      let state = syncReducer(
        initialSyncState,
        enqueueOperation({
          type: 'BOOK_CONSULTATION',
          idempotencyKey: 'key_1',
          payload: { doctorId: 'doc_1' },
          maxRetries: 3,
        })
      );

      const opId = state.queue[0].id;
      state = syncReducer(state, removeCompletedOperation(opId));
      expect(state.queue.length).toBe(0);
    });

    it('clears all operations from sync queue', () => {
      let state = syncReducer(
        initialSyncState,
        enqueueOperation({ type: 'BOOK_CONSULTATION', idempotencyKey: 'k1', payload: {}, maxRetries: 3 })
      );
      state = syncReducer(
        state,
        enqueueOperation({ type: 'CANCEL_CONSULTATION', idempotencyKey: 'k2', payload: {}, maxRetries: 3 })
      );

      state = syncReducer(state, clearSyncQueue());
      expect(state.queue.length).toBe(0);
    });
  });
});
