/**
 * Typed Application Error Hierarchy
 * Provides domain-specific error classifications with user-friendly messages.
 */

export type ErrorSeverity = 'fatal' | 'error' | 'warning' | 'info';

export class AppError extends Error {
  public readonly code: string;
  public readonly severity: ErrorSeverity;
  public readonly isRetryable: boolean;
  public readonly timestamp: number;
  public readonly context?: Record<string, unknown>;

  constructor(
    message: string,
    code = 'APP_ERROR',
    isRetryable = false,
    severity: ErrorSeverity = 'error',
    context?: Record<string, unknown>
  ) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.isRetryable = isRetryable;
    this.severity = severity;
    this.timestamp = Date.now();
    this.context = context;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class NetworkError extends AppError {
  constructor(message = 'Network connection unavailable. Please check your internet connection.', context?: Record<string, unknown>) {
    super(message, 'NETWORK_ERROR', true, 'warning', context);
  }
}

export class TimeoutError extends AppError {
  constructor(message = 'The request timed out. Please try again.', context?: Record<string, unknown>) {
    super(message, 'TIMEOUT_ERROR', true, 'warning', context);
  }
}

export class ConflictError extends AppError {
  constructor(message = 'The requested slot or item has already been booked or modified.', context?: Record<string, unknown>) {
    super(message, 'CONFLICT_ERROR', false, 'warning', context);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, 'VALIDATION_ERROR', false, 'error', context);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Your session has expired. Please log in again.', context?: Record<string, unknown>) {
    super(message, 'UNAUTHORIZED', false, 'error', context);
  }
}

export class NotFoundError extends AppError {
  constructor(entity: string, id: string) {
    super(`${entity} with ID "${id}" was not found.`, 'NOT_FOUND', false, 'error', { entity, id });
  }
}

export class OfflineQueueError extends AppError {
  constructor(message = 'Action saved locally and queued for synchronization.', context?: Record<string, unknown>) {
    super(message, 'OFFLINE_QUEUED', false, 'info', context);
  }
}

export function normalizeError(err: unknown): AppError {
  if (err instanceof AppError) {
    return err;
  }
  if (err instanceof Error) {
    return new AppError(err.message, 'UNEXPECTED_ERROR', true, 'error', {
      originalStack: err.stack,
    });
  }
  return new AppError('An unexpected error occurred.', 'UNKNOWN_ERROR', false);
}
