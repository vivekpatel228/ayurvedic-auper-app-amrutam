/**
 * Mock API Engine Simulator
 * Injects latency, handles timeouts, simulated offline/failures, and validates requests.
 */

import { getConfig } from '../../core/config/env';
import { networkManager } from '../../core/network/networkManager';
import { NetworkError, TimeoutError, AppError } from '../../core/errors/AppError';
import { performanceTracker } from '../../core/performance/performanceTracker';

export async function simulateNetworkCondition(endpointName: string): Promise<void> {
  const config = getConfig();

  // 1. Check if offline
  if (!networkManager.isOnline()) {
    throw new NetworkError('Cannot complete request while offline.');
  }

  // 2. Performance Tracking
  performanceTracker.startTrace(`api_${endpointName}`);

  // 3. Determine Latency
  let latency = config.mockLatencyMs;
  if (networkManager.isSlow()) {
    latency = Math.max(1200, latency * 3);
  }

  await new Promise((resolve) => setTimeout(resolve, latency));

  // 4. Simulated Random Timeout
  if (config.mockTimeoutRate > 0 && Math.random() < config.mockTimeoutRate) {
    performanceTracker.stopTrace(`api_${endpointName}`, 'api', { error: 'TIMEOUT' });
    throw new TimeoutError(`Request to "${endpointName}" timed out after ${config.apiTimeoutMs}ms.`);
  }

  // 5. Simulated Random Failure
  if (config.mockFailureRate > 0 && Math.random() < config.mockFailureRate) {
    performanceTracker.stopTrace(`api_${endpointName}`, 'api', { error: 'SERVER_ERROR' });
    throw new AppError(`Simulated 500 Internal Server Error for "${endpointName}".`, 'SERVER_ERROR', true);
  }

  // 6. Complete trace
  performanceTracker.stopTrace(`api_${endpointName}`, 'api');
}
