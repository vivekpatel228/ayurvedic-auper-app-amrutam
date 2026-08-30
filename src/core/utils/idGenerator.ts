/**
 * Unique Identifier & Idempotency Key Generator
 */

export function generateId(prefix = 'id'): string {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 8);
  return `${prefix}_${timestamp}_${randomPart}`;
}

export function generateIdempotencyKey(action: string, entityId: string, timestamp = Date.now()): string {
  const hash = Math.random().toString(36).substring(2, 7);
  return `idemp_${action}_${entityId}_${timestamp}_${hash}`;
}
