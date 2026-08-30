/**
 * Deterministic Generator for 5,000 Ayurvedic Doctors
 */

import { PRNG } from './prng';
import {
  AYURVEDIC_SPECIALIZATIONS,
  INDIAN_CITIES,
  LANGUAGES_LIST,
  FIRST_NAMES_MALE,
  FIRST_NAMES_FEMALE,
  LAST_NAMES,
} from '../datasets/ayurvedicData';

export interface Doctor {
  id: string;
  name: string;
  avatar: string;
  specialization: string;
  experience: number;
  rating: number;
  reviewCount: number;
  consultationFee: number;
  languages: string[];
  gender: 'Male' | 'Female';
  location: string;
  availability: 'Available Today' | 'Available Tomorrow' | 'Next 3 Days';
  bio: string;
  verified: boolean;
  qualifications: string;
  clinicAddress: string;
}

export interface TimeSlot {
  id: string;
  doctorId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm (24hr)
  period: 'Morning' | 'Afternoon' | 'Evening';
  isBooked: boolean;
  isExpired: boolean;
}

const QUALIFICATIONS_LIST = [
  'BAMS, MD (Ayurveda - Kayachikitsa)',
  'BAMS, MD (Panchakarma)',
  'BAMS, MS (Ayurveda - Shalya)',
  'BAMS, Gold Medalist (BHU)',
  'BAMS, PhD (Dravyaguna Vigyan)',
  'BAMS, Fellowship in Ayurvedic Oncology',
  'BAMS (Kerala Ayurveda Academy)',
];

const CLINIC_NAMES = [
  'Amrutam Veda Clinic',
  'Arya Vaidya Wellness Center',
  'Sanjeevani Ayurvedic Chikitsalaya',
  'Dhanvantari Holistic Healing',
  'Prakriti Wellness & Panchakarma',
  'Charaka Ayurvedic Institute',
];

export function generateDoctorById(index: number): Doctor {
  const prng = new PRNG(42000 + index);
  const isFemale = prng.boolean(0.48);
  const gender: 'Male' | 'Female' = isFemale ? 'Female' : 'Male';
  const firstName = isFemale ? prng.choice(FIRST_NAMES_FEMALE) : prng.choice(FIRST_NAMES_MALE);
  const lastName = prng.choice(LAST_NAMES);
  const title = prng.boolean(0.6) ? 'Dr.' : 'Vaidya';
  const name = `${title} ${firstName} ${lastName}`;

  const specialization = prng.choice(AYURVEDIC_SPECIALIZATIONS);
  const experience = prng.nextInt(3, 35);
  const rating = parseFloat((prng.nextInt(41, 50) / 10).toFixed(1));
  const reviewCount = prng.nextInt(15, 1200);
  const consultationFee = prng.nextInt(6, 40) * 50; // ₹300 - ₹2000

  const numLanguages = prng.nextInt(2, 4);
  const languages = prng.sample(LANGUAGES_LIST, numLanguages);
  if (!languages.includes('Hindi') && !languages.includes('English')) {
    languages.push('English');
  }

  const location = prng.choice(INDIAN_CITIES);
  const availabilityOptions: Doctor['availability'][] = [
    'Available Today',
    'Available Tomorrow',
    'Next 3 Days',
  ];
  const availability = prng.choice(availabilityOptions);
  const verified = prng.boolean(0.92);
  const qualifications = prng.choice(QUALIFICATIONS_LIST);
  const clinic = prng.choice(CLINIC_NAMES);
  const clinicAddress = `${clinic}, ${location}`;

  const avatar = `https://images.unsplash.com/photo-${1559839734 + (index % 100)}?w=200&auto=format&fit=crop&q=80`;

  const bio = `${name} is an esteemed Ayurvedic physician with over ${experience} years of clinical excellence in ${specialization}. Having trained at premier institutions, ${
    isFemale ? 'she' : 'he'
  } specializes in root-cause diagnosis (Nadi Pariksha) and individualized holistic treatment combining classical herbal formulations, dietary regimen (Pathya), and lifestyle therapy.`;

  return {
    id: `doc_${index + 1}`,
    name,
    avatar,
    specialization,
    experience,
    rating,
    reviewCount,
    consultationFee,
    languages,
    gender,
    location,
    availability,
    bio,
    verified,
    qualifications,
    clinicAddress,
  };
}

let cachedDoctors: Doctor[] | null = null;

export function generateAllDoctors(count = 5000): Doctor[] {
  if (cachedDoctors && cachedDoctors.length === count) {
    return cachedDoctors;
  }

  const doctors: Doctor[] = new Array(count);
  for (let i = 0; i < count; i++) {
    doctors[i] = generateDoctorById(i);
  }

  cachedDoctors = doctors;
  return doctors;
}

export function generateDoctorSlots(doctorId: string, date: string): TimeSlot[] {
  const doctorNum = parseInt(doctorId.replace('doc_', ''), 10) || 1;
  const dateHash = date.split('-').reduce((acc, part) => acc + parseInt(part, 10), 0);
  const prng = new PRNG(doctorNum * 1000 + dateHash);

  const rawSlots: Array<{ time: string; period: TimeSlot['period'] }> = [
    { time: '09:00', period: 'Morning' },
    { time: '09:45', period: 'Morning' },
    { time: '10:30', period: 'Morning' },
    { time: '11:15', period: 'Morning' },
    { time: '14:00', period: 'Afternoon' },
    { time: '14:45', period: 'Afternoon' },
    { time: '15:30', period: 'Afternoon' },
    { time: '16:15', period: 'Afternoon' },
    { time: '17:30', period: 'Evening' },
    { time: '18:15', period: 'Evening' },
    { time: '19:00', period: 'Evening' },
    { time: '19:45', period: 'Evening' },
  ];

  const now = new Date();
  const isToday = date === now.toISOString().split('T')[0];
  const currentHour = now.getHours();
  const currentMinute = now.getMinutes();

  return rawSlots.map((slot, idx) => {
    const [h, m] = slot.time.split(':').map((s) => parseInt(s, 10));
    let isExpired = false;

    if (isToday) {
      if (h < currentHour || (h === currentHour && m <= currentMinute)) {
        isExpired = true;
      }
    }

    // Some slots randomly booked
    const isBooked = isExpired ? false : prng.boolean(0.35);

    return {
      id: `slot_${doctorId}_${date}_${idx}`,
      doctorId,
      date,
      time: slot.time,
      period: slot.period,
      isBooked,
      isExpired,
    };
  });
}
