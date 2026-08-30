/**
 * Feature Flags System
 * Centrally manages runtime toggles and experimental features.
 */

export interface FeatureFlags {
  ENABLE_ADVANCED_FILTERS: boolean;
  ENABLE_FAST_CHECKOUT: boolean;
  ENABLE_OFFLINE_SYNC: boolean;
  ENABLE_HERBAL_RECOMMENDATIONS: boolean;
  ENABLE_VITALS_TIMELINE: boolean;
  ENABLE_BIOMETRIC_AUTH_MOCK: boolean;
}

export const defaultFeatureFlags: FeatureFlags = {
  ENABLE_ADVANCED_FILTERS: true,
  ENABLE_FAST_CHECKOUT: true,
  ENABLE_OFFLINE_SYNC: true,
  ENABLE_HERBAL_RECOMMENDATIONS: true,
  ENABLE_VITALS_TIMELINE: true,
  ENABLE_BIOMETRIC_AUTH_MOCK: false,
};

let activeFlags: FeatureFlags = { ...defaultFeatureFlags };
const listeners = new Set<(flags: FeatureFlags) => void>();

export function getFeatureFlag<K extends keyof FeatureFlags>(flag: K): boolean {
  return activeFlags[flag] ?? defaultFeatureFlags[flag] ?? false;
}

export function getAllFeatureFlags(): FeatureFlags {
  return { ...activeFlags };
}

export function setFeatureFlag<K extends keyof FeatureFlags>(flag: K, enabled: boolean): void {
  activeFlags = { ...activeFlags, [flag]: enabled };
  listeners.forEach((listener) => listener({ ...activeFlags }));
}

export function resetFeatureFlags(): void {
  activeFlags = { ...defaultFeatureFlags };
  listeners.forEach((listener) => listener({ ...activeFlags }));
}

export function subscribeToFeatureFlags(callback: (flags: FeatureFlags) => void): () => void {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}
