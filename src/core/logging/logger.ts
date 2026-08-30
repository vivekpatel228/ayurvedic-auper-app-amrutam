/**
 * Centralized, Sanitized Logging Service
 * Strips sensitive PII, health identifiers, tokens, and payment data.
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const SENSITIVE_KEYS = new Set([
  'password',
  'token',
  'refreshtoken',
  'authorization',
  'cardnumber',
  'cvv',
  'secret',
  'ssn',
  'aadhaar',
  'diagnosis',
  'prescriptions',
  'pin',
]);

function sanitizeValue(key: string, value: unknown): unknown {
  if (value === null || value === undefined) return value;
  const lowerKey = key.toLowerCase();

  for (const sensitive of SENSITIVE_KEYS) {
    if (lowerKey.includes(sensitive)) {
      return '[REDACTED]';
    }
  }

  if (typeof value === 'object') {
    if (Array.isArray(value)) {
      return value.map((item) => (typeof item === 'object' ? sanitizeObject(item) : item));
    }
    return sanitizeObject(value as Record<string, unknown>);
  }

  return value;
}

function sanitizeObject(obj: Record<string, unknown>): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    sanitized[k] = sanitizeValue(k, v);
  }
  return sanitized;
}

class Logger {
  private isDevelopment = process.env.NODE_ENV !== 'production';

  private formatMessage(level: LogLevel, message: string): string {
    const timestamp = new Date().toISOString();
    return `[${timestamp}] [${level.toUpperCase()}] ${message}`;
  }

  public debug(message: string, context?: Record<string, unknown>): void {
    if (!this.isDevelopment) return;
    const sanitized = context ? sanitizeObject(context) : undefined;
    // eslint-disable-next-line no-console
    console.warn(`[DEBUG] ${message}`, sanitized ? JSON.stringify(sanitized) : '');
  }

  public info(message: string, context?: Record<string, unknown>): void {
    const sanitized = context ? sanitizeObject(context) : undefined;
    // eslint-disable-next-line no-console
    console.warn(this.formatMessage('info', message), sanitized ? JSON.stringify(sanitized) : '');
  }

  public warn(message: string, context?: Record<string, unknown>): void {
    const sanitized = context ? sanitizeObject(context) : undefined;
    // eslint-disable-next-line no-console
    console.warn(this.formatMessage('warn', message), sanitized ? JSON.stringify(sanitized) : '');
  }

  public error(message: string, context?: Record<string, unknown>): void {
    const sanitized = context ? sanitizeObject(context) : undefined;
    // eslint-disable-next-line no-console
    console.error(this.formatMessage('error', message), sanitized ? JSON.stringify(sanitized) : '');
  }
}

export const logger = new Logger();
