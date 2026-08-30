/**
 * Global Environment Configuration
 * Centralizes all runtime configurations, API endpoints, mock controls, and feature flags.
 */

export interface AppConfig {
  environment: 'development' | 'staging' | 'production';
  apiBaseUrl: string;
  apiTimeoutMs: number;
  mockApiEnabled: boolean;
  mockLatencyMs: number;
  mockFailureRate: number; // 0.0 to 1.0
  mockTimeoutRate: number; // 0.0 to 1.0
  mockInvalidResponseRate: number; // 0.0 to 1.0
  enablePerformanceMonitoring: boolean;
  enableFeatureFlags: boolean;
  enableOfflineSync: boolean;
  syncIntervalMs: number;
  maxSyncRetries: number;
}

export const ENV: AppConfig = {
  environment: 'development',
  apiBaseUrl: 'https://api.amrutam.local/v1',
  apiTimeoutMs: 10000,
  mockApiEnabled: true,
  mockLatencyMs: 250,
  mockFailureRate: 0.0,
  mockTimeoutRate: 0.0,
  mockInvalidResponseRate: 0.0,
  enablePerformanceMonitoring: true,
  enableFeatureFlags: true,
  enableOfflineSync: true,
  syncIntervalMs: 15000,
  maxSyncRetries: 3,
};

// Dynamic runtime overrides (used in diagnostic / developer settings)
let runtimeOverrides: Partial<AppConfig> = {};

export function updateConfigOverrides(overrides: Partial<AppConfig>): void {
  runtimeOverrides = { ...runtimeOverrides, ...overrides };
}

export function getConfig(): AppConfig {
  return {
    ...ENV,
    ...runtimeOverrides,
  };
}
