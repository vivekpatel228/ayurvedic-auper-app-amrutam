/**
 * Health Records API Mock Handler
 * Handles filtering, search, sorting, and retrieval across 10,000 health records,
 * and maintains persistent user-created health records in AsyncStorage.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { generateAllHealthRecords, HealthRecord, HealthRecordType } from '../generators/healthRecordGenerator';
import { simulateNetworkCondition } from './mockApiEngine';
import { PaginatedResult } from '../../core/types';
import { NotFoundError } from '../../core/errors/AppError';

export type RecordSortOption = 'date_desc' | 'date_asc' | 'title_asc' | 'title_desc' | 'doctor_asc';

export interface HealthRecordFilterParams {
  searchQuery?: string;
  type?: HealthRecordType;
  tag?: string;
  doctor?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: RecordSortOption;
  page?: number;
  limit?: number;
}

const CUSTOM_RECORDS_KEY = '@amrutam_custom_health_records';

export class HealthRecordApiHandler {
  private static userCreatedRecords: HealthRecord[] = [];
  private static isInitialized = false;

  public static async initUserRecords(): Promise<void> {
    if (this.isInitialized) return;
    try {
      const stored = await AsyncStorage.getItem(CUSTOM_RECORDS_KEY);
      if (stored) {
        this.userCreatedRecords = JSON.parse(stored);
      }
    } catch {
      this.userCreatedRecords = [];
    }
    this.isInitialized = true;
  }

  public static async addUserRecord(record: HealthRecord): Promise<void> {
    await this.initUserRecords();
    this.userCreatedRecords.unshift(record);
    try {
      await AsyncStorage.setItem(CUSTOM_RECORDS_KEY, JSON.stringify(this.userCreatedRecords));
    } catch {
      // ignore storage error
    }
  }

  public static async clearUserRecords(): Promise<void> {
    this.userCreatedRecords = [];
    try {
      await AsyncStorage.removeItem(CUSTOM_RECORDS_KEY);
    } catch {
      // ignore storage error
    }
  }

  public static async getHealthRecords(
    params: HealthRecordFilterParams = {}
  ): Promise<PaginatedResult<HealthRecord>> {
    await simulateNetworkCondition('getHealthRecords');
    await this.initUserRecords();

    const mockRecords = generateAllHealthRecords(10000);
    // User-created records are merged at the top
    const allRecords = [...this.userCreatedRecords, ...mockRecords];

    const {
      searchQuery = '',
      type,
      tag,
      doctor,
      startDate,
      endDate,
      sortBy = 'date_desc',
      page = 1,
      limit = 30,
    } = params;

    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filtered = allRecords.filter((rec) => {
      if (normalizedQuery) {
        const matchTitle = rec.title.toLowerCase().includes(normalizedQuery);
        const matchDoctor = rec.doctor.toLowerCase().includes(normalizedQuery);
        const matchDesc = rec.description.toLowerCase().includes(normalizedQuery);
        const matchTag = rec.tags.some((t) => t.toLowerCase().includes(normalizedQuery));
        if (!matchTitle && !matchDoctor && !matchDesc && !matchTag) {
          return false;
        }
      }

      if (type && rec.type !== type) {
        return false;
      }

      if (tag && !rec.tags.includes(tag)) {
        return false;
      }

      if (doctor && !rec.doctor.toLowerCase().includes(doctor.toLowerCase())) {
        return false;
      }

      if (startDate && new Date(rec.date).getTime() < new Date(startDate).getTime()) {
        return false;
      }

      if (endDate && new Date(rec.date).getTime() > new Date(endDate).getTime()) {
        return false;
      }

      return true;
    });

    // Apply sorting
    if (sortBy === 'date_asc') {
      filtered.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    } else if (sortBy === 'title_asc') {
      filtered.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'title_desc') {
      filtered.sort((a, b) => b.title.localeCompare(a.title));
    } else if (sortBy === 'doctor_asc') {
      filtered.sort((a, b) => a.doctor.localeCompare(b.doctor));
    } else {
      // Default: date_desc (newest first)
      filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const items = filtered.slice(startIndex, endIndex);

    return {
      items,
      page,
      limit,
      total: filtered.length,
      hasMore: endIndex < filtered.length,
    };
  }

  public static async getHealthRecordById(id: string): Promise<HealthRecord> {
    await simulateNetworkCondition(`getHealthRecordById_${id}`);
    await this.initUserRecords();
    const mockRecords = generateAllHealthRecords(10000);
    const allRecords = [...this.userCreatedRecords, ...mockRecords];
    const record = allRecords.find((r) => r.id === id);
    if (!record) {
      throw new NotFoundError('HealthRecord', id);
    }
    return record;
  }
}
