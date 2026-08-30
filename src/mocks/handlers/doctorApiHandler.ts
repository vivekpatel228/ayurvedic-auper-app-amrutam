/**
 * Doctor API Mock Handler
 * Handles filtering, search, pagination across 5,000 doctors and slot booking logic.
 */

import { generateAllDoctors, generateDoctorSlots, Doctor, TimeSlot } from '../generators/doctorGenerator';
import { simulateNetworkCondition } from './mockApiEngine';
import { PaginatedResult } from '../../core/types';
import { ConflictError, NotFoundError, ValidationError } from '../../core/errors/AppError';

export interface DoctorFilterParams {
  searchQuery?: string;
  specialization?: string;
  minExperience?: number;
  minRating?: number;
  maxFee?: number;
  gender?: 'Male' | 'Female';
  language?: string;
  availability?: string;
  page?: number;
  limit?: number;
}

export interface BookingRequest {
  idempotencyKey: string;
  doctorId: string;
  date: string;
  time: string;
  period: 'Morning' | 'Afternoon' | 'Evening';
  patientName: string;
  patientPhone: string;
  symptoms?: string;
}

export interface BookingRecord {
  id: string;
  idempotencyKey: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialization: string;
  doctorAvatar: string;
  date: string;
  time: string;
  period: 'Morning' | 'Afternoon' | 'Evening';
  fee: number;
  status: 'confirmed' | 'pending_sync' | 'cancelled' | 'conflict';
  patientName: string;
  patientPhone: string;
  createdAt: string;
}

// In-memory booked slots map to simulate conflict detection
const bookedSlotsRegistry = new Set<string>();
const idempotencyRegistry = new Map<string, BookingRecord>();

export class DoctorApiHandler {
  public static async getDoctors(params: DoctorFilterParams = {}): Promise<PaginatedResult<Doctor>> {
    await simulateNetworkCondition('getDoctors');

    const allDoctors = generateAllDoctors(5000);
    const {
      searchQuery = '',
      specialization,
      minExperience,
      minRating,
      maxFee,
      gender,
      language,
      availability,
      page = 1,
      limit = 20,
    } = params;

    const normalizedQuery = searchQuery.trim().toLowerCase();

    // High performance indexed filtering
    const filtered = allDoctors.filter((doc) => {
      if (normalizedQuery) {
        const matchesName = doc.name.toLowerCase().includes(normalizedQuery);
        const matchesSpecialization = doc.specialization.toLowerCase().includes(normalizedQuery);
        const matchesLang = doc.languages.some((l) => l.toLowerCase().includes(normalizedQuery));
        if (!matchesName && !matchesSpecialization && !matchesLang) {
          return false;
        }
      }

      if (specialization && doc.specialization !== specialization) {
        return false;
      }

      if (minExperience !== undefined && doc.experience < minExperience) {
        return false;
      }

      if (minRating !== undefined && doc.rating < minRating) {
        return false;
      }

      if (maxFee !== undefined && doc.consultationFee > maxFee) {
        return false;
      }

      if (gender && doc.gender !== gender) {
        return false;
      }

      if (language && !doc.languages.includes(language)) {
        return false;
      }

      if (availability && doc.availability !== availability) {
        return false;
      }

      return true;
    });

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

  public static async getDoctorById(id: string): Promise<Doctor> {
    await simulateNetworkCondition(`getDoctorById_${id}`);
    const allDoctors = generateAllDoctors(5000);
    const doc = allDoctors.find((d) => d.id === id);
    if (!doc) {
      throw new NotFoundError('Doctor', id);
    }
    return doc;
  }

  public static async getDoctorSlots(doctorId: string, date: string): Promise<TimeSlot[]> {
    await simulateNetworkCondition(`getDoctorSlots_${doctorId}_${date}`);
    const slots = generateDoctorSlots(doctorId, date);

    // Apply live booked slots from registry
    return slots.map((slot) => {
      const slotKey = `${doctorId}_${date}_${slot.time}`;
      if (bookedSlotsRegistry.has(slotKey)) {
        return { ...slot, isBooked: true };
      }
      return slot;
    });
  }

  public static async bookConsultation(req: BookingRequest): Promise<BookingRecord> {
    await simulateNetworkCondition('bookConsultation');

    // Idempotency validation
    if (idempotencyRegistry.has(req.idempotencyKey)) {
      return idempotencyRegistry.get(req.idempotencyKey)!;
    }

    if (!req.doctorId || !req.date || !req.time || !req.patientName) {
      throw new ValidationError('Missing required booking fields.');
    }

    const slotKey = `${req.doctorId}_${req.date}_${req.time}`;
    if (bookedSlotsRegistry.has(slotKey)) {
      throw new ConflictError('This slot has just been booked by another patient. Please choose another slot.');
    }

    const allDoctors = generateAllDoctors(5000);
    const doctor = allDoctors.find((d) => d.id === req.doctorId);
    if (!doctor) {
      throw new NotFoundError('Doctor', req.doctorId);
    }

    // Mark slot as booked
    bookedSlotsRegistry.add(slotKey);

    const booking: BookingRecord = {
      id: `bk_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      idempotencyKey: req.idempotencyKey,
      doctorId: doctor.id,
      doctorName: doctor.name,
      doctorSpecialization: doctor.specialization,
      doctorAvatar: doctor.avatar,
      date: req.date,
      time: req.time,
      period: req.period,
      fee: doctor.consultationFee,
      status: 'confirmed',
      patientName: req.patientName,
      patientPhone: req.patientPhone,
      createdAt: new Date().toISOString(),
    };

    idempotencyRegistry.set(req.idempotencyKey, booking);
    return booking;
  }

  public static async cancelConsultation(bookingId: string): Promise<boolean> {
    await simulateNetworkCondition(`cancelConsultation_${bookingId}`);
    return true;
  }
}
