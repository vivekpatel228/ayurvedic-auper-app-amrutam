import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { useNetworkStatus } from '../../src/core/network/useNetworkStatus';
import { networkManager } from '../../src/core/network/networkManager';

describe('useNetworkStatus Hook Tests', () => {
  afterEach(() => {
    act(() => {
      networkManager.resetSimulation();
    });
  });

  it('provides initial online status and updates reactively', () => {
    let currentStatus: any;

    const TestComponent = () => {
      currentStatus = useNetworkStatus();
      return null;
    };

    act(() => {
      renderer.create(React.createElement(TestComponent) as any);
    });

    expect(currentStatus.isConnected).toBe(true);
    expect(currentStatus.isOnline).toBe(true);
    expect(currentStatus.state).toBe('online');

    // Simulate offline
    act(() => {
      networkManager.setSimulatedState('offline');
    });

    expect(currentStatus.isConnected).toBe(false);
    expect(currentStatus.isOnline).toBe(false);
    expect(currentStatus.state).toBe('offline');

    // Simulate slow
    act(() => {
      networkManager.setSimulatedState('slow');
    });

    expect(currentStatus.isSlow).toBe(true);
    expect(currentStatus.state).toBe('slow');
  });
});
