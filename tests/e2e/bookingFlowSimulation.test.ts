import { DoctorApiHandler } from '../../src/mocks/handlers/doctorApiHandler';
import { generateIdempotencyKey } from '../../src/core/utils/idGenerator';
import { store } from '../../src/app/store/store';
import { addBooking } from '../../src/features/consultation/store/consultationSlice';
import { enqueueOperation } from '../../src/core/sync/syncSlice';
import { syncWorker } from '../../src/core/sync/syncWorker';
import { networkManager } from '../../src/core/network/networkManager';

describe('End-to-End Consultation Booking & Offline Sync Flow Simulation', () => {
  beforeEach(() => {
    networkManager.resetSimulation();
  });

  it('completes end-to-end doctor search, slot selection, offline booking, and auto-sync to confirmed state', async () => {
    // 1. Search and filter doctors
    const searchResult = await DoctorApiHandler.getDoctors({
      specialization: 'Kayachikitsa (Internal Medicine)',
      page: 1,
      limit: 10,
    });

    expect(searchResult.items.length).toBeGreaterThan(0);
    const doctor = searchResult.items[0];
    expect(doctor.specialization).toBe('Kayachikitsa (Internal Medicine)');

    const slots = await DoctorApiHandler.getDoctorSlots(doctor.id, '2026-08-30');
    expect(slots.length).toBeGreaterThan(0);

    const slot = slots[0];
    expect(slot).toBeDefined();

    // 2. Generate stable idempotency key for this booking session
    const idempotencyKey = generateIdempotencyKey('booking', `${doctor.id}_${slot.date}_${slot.time}`);
    expect(idempotencyKey).toBeDefined();

    // 3. Simulate user booking while OFFLINE
    networkManager.setSimulatedState('offline');
    expect(networkManager.isOnline()).toBe(false);

    const localBookingId = `bk_local_${Date.now()}`;
    const offlineBooking = {
      id: localBookingId,
      idempotencyKey,
      doctorId: doctor.id,
      doctorName: doctor.name,
      doctorSpecialization: doctor.specialization,
      doctorAvatar: doctor.avatar,
      date: slot.date,
      time: slot.time,
      period: slot.period,
      fee: doctor.consultationFee,
      status: 'pending_sync' as const,
      patientName: 'Rahul Sharma',
      patientPhone: '+91 98765 43210',
      createdAt: new Date().toISOString(),
    };

    // Dispatch to local Redux store
    store.dispatch(addBooking(offlineBooking));

    // Enqueue operation in offline sync queue
    store.dispatch(
      enqueueOperation({
        type: 'BOOK_CONSULTATION',
        idempotencyKey,
        payload: {
          idempotencyKey,
          doctorId: doctor.id,
          date: slot.date,
          time: slot.time,
          period: slot.period,
          patientName: 'Rahul Sharma',
          patientPhone: '+91 98765 43210',
          localBookingId,
        },
        maxRetries: 3,
      })
    );

    // Verify booking is present in store with pending_sync status
    let state = store.getState();
    const storedBooking = state.consultation.bookings.find((b) => b.id === localBookingId);
    expect(storedBooking).toBeDefined();
    expect(storedBooking?.status).toBe('pending_sync');
    expect(state.sync.queue.length).toBe(1);

    // 4. Reconnect network to ONLINE and trigger Sync Worker
    networkManager.setSimulatedState('online');
    expect(networkManager.isOnline()).toBe(true);

    await syncWorker.processQueue();

    // 5. Verify booking transitioned to 'confirmed' and sync queue cleared
    state = store.getState();
    const syncedBooking = state.consultation.bookings.find((b) => b.idempotencyKey === idempotencyKey);
    expect(syncedBooking).toBeDefined();
    expect(syncedBooking?.status).toBe('confirmed');
    expect(state.sync.queue.length).toBe(0);
  });
});
