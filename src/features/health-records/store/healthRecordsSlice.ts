import { createSlice, PayloadAction, createSelector } from '@reduxjs/toolkit';
import { HealthRecord } from '../../../mocks/generators/healthRecordGenerator';
import { HealthRecordFilterParams } from '../../../mocks/handlers/healthRecordApiHandler';
import { groupByMonthYear, GroupedItems } from '../../../core/utils/dateUtils';

export interface HealthRecordsState {
  records: HealthRecord[];
  page: number;
  total: number;
  hasMore: boolean;
  isLoading: boolean;
  isFetchingMore: boolean;
  error: string | null;
  filters: HealthRecordFilterParams;
  selectedRecord: HealthRecord | null;
}

const initialFilters: HealthRecordFilterParams = {
  searchQuery: '',
  type: undefined,
  tag: undefined,
  doctor: undefined,
  startDate: undefined,
  endDate: undefined,
  sortBy: 'date_desc',
};

const initialState: HealthRecordsState = {
  records: [],
  page: 1,
  total: 0,
  hasMore: true,
  isLoading: false,
  isFetchingMore: false,
  error: null,
  filters: initialFilters,
  selectedRecord: null,
};

export const healthRecordsSlice = createSlice({
  name: 'healthRecords',
  initialState,
  reducers: {
    setRecordsStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    setRecordsSuccess: (
      state,
      action: PayloadAction<{ items: HealthRecord[]; total: number; page: number; hasMore: boolean }>
    ) => {
      state.isLoading = false;
      state.records = action.payload.items;
      state.total = action.payload.total;
      state.page = action.payload.page;
      state.hasMore = action.payload.hasMore;
      state.error = null;
    },
    appendRecordsSuccess: (
      state,
      action: PayloadAction<{ items: HealthRecord[]; total: number; page: number; hasMore: boolean }>
    ) => {
      state.isFetchingMore = false;
      const existingIds = new Set(state.records.map((r) => r.id));
      const newItems = action.payload.items.filter((r) => !existingIds.has(r.id));
      state.records.push(...newItems);
      state.total = action.payload.total;
      state.page = action.payload.page;
      state.hasMore = action.payload.hasMore;
    },
    setFetchingMoreRecords: (state, action: PayloadAction<boolean>) => {
      state.isFetchingMore = action.payload;
    },
    setRecordsFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.isFetchingMore = false;
      state.error = action.payload;
    },
    setRecordFilters: (state, action: PayloadAction<Partial<HealthRecordFilterParams>>) => {
      state.filters = { ...state.filters, ...action.payload };
      state.page = 1;
    },
    resetRecordFilters: (state) => {
      state.filters = initialFilters;
      state.page = 1;
    },
    setSelectedRecord: (state, action: PayloadAction<HealthRecord | null>) => {
      state.selectedRecord = action.payload;
    },
  },
});

export const {
  setRecordsStart,
  setRecordsSuccess,
  appendRecordsSuccess,
  setFetchingMoreRecords,
  setRecordsFailure,
  setRecordFilters,
  resetRecordFilters,
  setSelectedRecord,
} = healthRecordsSlice.actions;

// Selectors
interface RootStateWithRecords {
  healthRecords: HealthRecordsState;
}

export const selectHealthRecordsList = (state: RootStateWithRecords) => state.healthRecords.records;

/**
 * Memoized selector for grouping records by Month and Year.
 * Avoids recalculation on re-renders when records haven't changed.
 */
export const selectGroupedHealthRecords = createSelector(
  [selectHealthRecordsList],
  (records): GroupedItems<HealthRecord>[] => {
    return groupByMonthYear(records);
  }
);

export default healthRecordsSlice.reducer;
