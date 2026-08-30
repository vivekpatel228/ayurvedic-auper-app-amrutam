/**
 * Network Management & Simulation Layer
 * Supports real or simulated states: online, offline, slow 3G.
 */

export type NetworkState = 'online' | 'offline' | 'slow' | 'checking';

export interface NetworkStatus {
  isConnected: boolean;
  isInternetReachable: boolean;
  isSlow: boolean;
  isOnline: boolean;
  state: NetworkState;
}

type NetworkListener = (status: NetworkStatus) => void;

class NetworkManager {
  private currentStatus: NetworkStatus = {
    isConnected: true,
    isInternetReachable: true,
    isSlow: false,
    isOnline: true,
    state: 'online',
  };

  private isSimulationMode = false;
  private listeners: Set<NetworkListener> = new Set();

  public getStatus(): NetworkStatus {
    return { ...this.currentStatus };
  }

  public isOnline(): boolean {
    return this.currentStatus.isConnected && this.currentStatus.isInternetReachable && this.currentStatus.state !== 'offline';
  }

  public isSlow(): boolean {
    return this.currentStatus.isSlow || this.currentStatus.state === 'slow';
  }

  public setSimulatedState(state: NetworkState): void {
    this.isSimulationMode = true;
    switch (state) {
      case 'offline':
        this.currentStatus = {
          isConnected: false,
          isInternetReachable: false,
          isSlow: false,
          isOnline: false,
          state: 'offline',
        };
        break;
      case 'slow':
        this.currentStatus = {
          isConnected: true,
          isInternetReachable: true,
          isSlow: true,
          isOnline: true,
          state: 'slow',
        };
        break;
      case 'online':
      default:
        this.currentStatus = {
          isConnected: true,
          isInternetReachable: true,
          isSlow: false,
          isOnline: true,
          state: 'online',
        };
        break;
    }
    this.notifyListeners();
  }

  public resetSimulation(): void {
    this.isSimulationMode = false;
    this.currentStatus = {
      isConnected: true,
      isInternetReachable: true,
      isSlow: false,
      isOnline: true,
      state: 'online',
    };
    this.notifyListeners();
  }

  public isSimulating(): boolean {
    return this.isSimulationMode;
  }

  public subscribe(listener: NetworkListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners(): void {
    const copy = { ...this.currentStatus };
    this.listeners.forEach((listener) => listener(copy));
  }
}

export const networkManager = new NetworkManager();
