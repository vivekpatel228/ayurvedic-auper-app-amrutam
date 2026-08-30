import { useState, useEffect } from 'react';
import { networkManager, NetworkStatus } from './networkManager';

export function useNetworkStatus(): NetworkStatus {
  const [status, setStatus] = useState<NetworkStatus>(() => networkManager.getStatus());

  useEffect(() => {
    setStatus(networkManager.getStatus());
    const unsubscribe = networkManager.subscribe((newStatus) => {
      setStatus(newStatus);
    });
    return unsubscribe;
  }, []);

  return status;
}
