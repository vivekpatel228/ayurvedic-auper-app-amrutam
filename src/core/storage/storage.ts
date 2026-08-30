/**
 * Storage Abstraction Layer
 * Separates standard persisted data (AsyncStorage) and sensitive data (SecureStore).
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { logger } from '../logging/logger';

export interface StorageAdapter {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
  clear(): Promise<void>;
}

class LocalStorageAdapter implements StorageAdapter {
  async getItem(key: string): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(key);
    } catch (err) {
      logger.error('LocalStorage.getItem error', { key, error: (err as Error).message });
      return null;
    }
  }

  async setItem(key: string, value: string): Promise<void> {
    try {
      await AsyncStorage.setItem(key, value);
    } catch (err) {
      logger.error('LocalStorage.setItem error', { key, error: (err as Error).message });
    }
  }

  async removeItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (err) {
      logger.error('LocalStorage.removeItem error', { key, error: (err as Error).message });
    }
  }

  async clear(): Promise<void> {
    try {
      await AsyncStorage.clear();
    } catch (err) {
      logger.error('LocalStorage.clear error', { error: (err as Error).message });
    }
  }
}

class SecureStorageAdapter implements StorageAdapter {
  private inMemoryFallback: Map<string, string> = new Map();

  async getItem(key: string): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      return this.inMemoryFallback.get(key) || null;
    }
  }

  async setItem(key: string, value: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(key, value);
    } catch {
      this.inMemoryFallback.set(key, value);
    }
  }

  async removeItem(key: string): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch {
      this.inMemoryFallback.delete(key);
    }
  }

  async clear(): Promise<void> {
    this.inMemoryFallback.clear();
  }
}

export const LocalStorage = new LocalStorageAdapter();
export const SecureStorage = new SecureStorageAdapter();
