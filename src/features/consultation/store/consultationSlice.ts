import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Doctor, TimeSlot } from '../../../mocks/generators/doctorGenerator';
import { DoctorFilterParams, BookingRecord } from '../../../mocks/handlers/doctorApiHandler';

export interface ConsultationState {
  doctors: Doctor[];
  page: number;
  total: number;
  hasMore: boolean;
  isLoading: boolean;
  isFetchingMore: boolean;
  error: string | null;
  filters: DoctorFilterParams;
  selectedDoctor: Doctor | null;
  slots: TimeSlot[];
  slotsLoading: boolean;
  bookings: BookingRecord[];
  isSubmittingBooking: boolean;
  bookingError: string | null;
}

const initialFilters: DoctorFilterParams = {
  searchQuery: '',
  specialization: undefined,
  minExperience: undefined,
  minRating: undefined,
  maxFee: undefined,
  gender: undefined,
  language: undefined,
  availability: undefined,
};

const initialBookings: BookingRecord[] = [
  {
    id: 'bk_seed_1',
    idempotencyKey: 'idemp_seed_1',
    doctorId: 'doc_1',
    doctorName: 'Dr. Aarav Shastri',
    doctorSpecialization: 'Kayachikitsa (Internal Medicine)',
    doctorAvatar: 'https://images.unsplash.com/photo-1559839734?w=200&auto=format&fit=crop&q=80',
    date: '2026-09-02',
    time: '10:30',
    period: 'Morning',
    fee: 800,
    status: 'confirmed',
    patientName: 'Vivek Patel',
    patientPhone: '+91 98765 43210',
    createdAt: new Date().toISOString(),
  },
];

const initialState: ConsultationState = {
  doctors: [],
  page: 1,
  total: 0,
  hasMore: true,
  isLoading: false,
  isFetchingMore: false,
  error: null,
  filters: initialFilters,
  selectedDoctor: null,
  slots: [],
  slotsLoading: false,
  bookings: initialBookings,
  isSubmittingBooking: false,
  bookingError: null,
};

export const consultationSlice = createSlice({
  name: 'consultation',
  initialState,
  reducers: {
    setDoctorsStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    setDoctorsSuccess: (
      state,
      action: PayloadAction<{ items: Doctor[]; total: number; page: number; hasMore: boolean }>
    ) => {
      state.isLoading = false;
      state.doctors = action.payload.items;
      state.total = action.payload.total;
      state.page = action.payload.page;
      state.hasMore = action.payload.hasMore;
      state.error = null;
    },
    appendDoctorsSuccess: (
      state,
      action: PayloadAction<{ items: Doctor[]; total: number; page: number; hasMore: boolean }>
    ) => {
      state.isFetchingMore = false;
      // Prevent duplicates
      const existingIds = new Set(state.doctors.map((d) => d.id));
      const newItems = action.payload.items.filter((d) => !existingIds.has(d.id));
      state.doctors.push(...newItems);
      state.total = action.payload.total;
      state.page = action.payload.page;
      state.hasMore = action.payload.hasMore;
    },
    setFetchingMore: (state, action: PayloadAction<boolean>) => {
      state.isFetchingMore = action.payload;
    },
    setDoctorsFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.isFetchingMore = false;
      state.error = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<DoctorFilterParams>>) => {
      state.filters = { ...state.filters, ...action.payload };
      state.page = 1;
    },
    resetFilters: (state) => {
      state.filters = initialFilters;
      state.page = 1;
    },
    setSelectedDoctor: (state, action: PayloadAction<Doctor | null>) => {
      state.selectedDoctor = action.payload;
    },
    setSlotsStart: (state) => {
      state.slotsLoading = true;
    },
    setSlotsSuccess: (state, action: PayloadAction<TimeSlot[]>) => {
      state.slotsLoading = false;
      state.slots = action.payload;
    },
    setBookingSubmitting: (state, action: PayloadAction<boolean>) => {
      state.isSubmittingBooking = action.payload;
    },
    addBooking: (state, action: PayloadAction<BookingRecord>) => {
      // Check if already exists
      const existingIndex = state.bookings.findIndex((b) => b.idempotencyKey === action.payload.idempotencyKey);
      if (existingIndex >= 0) {
        state.bookings[existingIndex] = action.payload;
      } else {
        state.bookings.unshift(action.payload);
      }
      state.isSubmittingBooking = false;
      state.bookingError = null;
    },
    updateBookingStatus: (
      state,
      action: PayloadAction<{ id: string; status: BookingRecord['status']; newId?: string }>
    ) => {
      const booking = state.bookings.find((b) => b.id === action.payload.id);
      if (booking) {
        booking.status = action.payload.status;
        if (action.payload.newId) {
          booking.id = action.payload.newId;
        }
      }
    },
    cancelBooking: (state, action: PayloadAction<string>) => {
      const booking = state.bookings.find((b) => b.id === action.payload);
      if (booking) {
        booking.status = 'cancelled';
      }
    },
    clearBookings: (state) => {
      state.bookings = [];
    },
    setBookingError: (state, action: PayloadAction<string | null>) => {
      state.isSubmittingBooking = false;
      state.bookingError = action.payload;
    },
  },
});

export const {
  setDoctorsStart,
  setDoctorsSuccess,
  appendDoctorsSuccess,
  setFetchingMore,
  setDoctorsFailure,
  setFilters,
  resetFilters,
  setSelectedDoctor,
  setSlotsStart,
  setSlotsSuccess,
  setBookingSubmitting,
  addBooking,
  updateBookingStatus,
  cancelBooking,
  clearBookings,
  setBookingError,
} = consultationSlice.actions;

export default consultationSlice.reducer;
