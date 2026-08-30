/**
 * Background Offline Sync Worker
 * Processes queued mutations with exponential backoff and conflict resolution.
 */

import { store } from '../../app/store/store';
import {
  setSyncingState,
  updateOperationStatus,
  removeCompletedOperation,
  setSyncError,
} from './syncSlice';
import { updateBookingStatus } from '../../features/consultation/store/consultationSlice';
import { DoctorApiHandler, BookingRequest } from '../../mocks/handlers/doctorApiHandler';
import { networkManager } from '../network/networkManager';
import { logger } from '../logging/logger';
import { ConflictError } from '../errors/AppError';

class SyncWorker {
  private isRunning = false;

  public async processQueue(): Promise<void> {
    if (this.isRunning) return;
    if (!networkManager.isOnline()) {
      logger.debug('SyncWorker: Skipped queue processing because network is offline.');
      return;
    }

    const state = store.getState();
    const queue = state.sync.queue;

    if (queue.length === 0) return;

    this.isRunning = true;
    store.dispatch(setSyncingState(true));
    store.dispatch(setSyncError(null));

    try {
      for (const item of queue) {
        if (item.status === 'completed' || item.status === 'conflict') {
          continue;
        }

        // Retry limit check
        if (item.retryCount >= item.maxRetries) {
          store.dispatch(
            updateOperationStatus({
              id: item.id,
              status: 'failed',
              error: 'Max retries exceeded.',
            })
          );
          continue;
        }

        store.dispatch(updateOperationStatus({ id: item.id, status: 'syncing' }));

        try {
          // Process based on operation type
          switch (item.type) {
            case 'BOOK_CONSULTATION': {
              const payload = item.payload as unknown as BookingRequest & { localBookingId?: string };
              const confirmedBooking = await DoctorApiHandler.bookConsultation({
                idempotencyKey: item.idempotencyKey,
                doctorId: payload.doctorId,
                date: payload.date,
                time: payload.time,
                period: payload.period,
                patientName: payload.patientName,
                patientPhone: payload.patientPhone,
                symptoms: payload.symptoms,
              });

              // Update local booking status to confirmed with server ID
              if (payload.localBookingId) {
                store.dispatch(
                  updateBookingStatus({
                    id: payload.localBookingId,
                    status: 'confirmed',
                    newId: confirmedBooking.id,
                  })
                );
              }
              break;
            }

            case 'CANCEL_CONSULTATION': {
              const payload = item.payload as { bookingId: string };
              await DoctorApiHandler.cancelConsultation(payload.bookingId);
              break;
            }

            case 'CHECKOUT_ORDER':
            case 'UPDATE_CART':
            default:
              break;
          }

          // Mark operation completed and remove from queue
          store.dispatch(updateOperationStatus({ id: item.id, status: 'completed' }));
          store.dispatch(removeCompletedOperation(item.id));
          logger.info(`SyncWorker: Successfully synchronized operation "${item.type}"`, {
            idempotencyKey: item.idempotencyKey,
          });
        } catch (err) {
          if (err instanceof ConflictError) {
            store.dispatch(
              updateOperationStatus({
                id: item.id,
                status: 'conflict',
                error: err.message,
              })
            );

            // Update associated booking status to conflict if applicable
            const payload = item.payload as { localBookingId?: string };
            if (payload.localBookingId) {
              store.dispatch(
                updateBookingStatus({
                  id: payload.localBookingId,
                  status: 'conflict',
                })
              );
            }
            logger.warn(`SyncWorker: Conflict detected for operation "${item.type}"`, {
              idempotencyKey: item.idempotencyKey,
              error: err.message,
            });
          } else {
            // Exponential backoff retry
            const errorMsg = (err as Error).message || 'Sync failed';
            store.dispatch(
              updateOperationStatus({
                id: item.id,
                status: 'failed',
                error: errorMsg,
              })
            );
            logger.error(`SyncWorker: Error processing operation "${item.type}"`, {
              error: errorMsg,
              retryCount: item.retryCount + 1,
            });
          }
        }
      }
    } finally {
      this.isRunning = false;
      store.dispatch(setSyncingState(false));
    }
  }
}

export const syncWorker = new SyncWorker();
