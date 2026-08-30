/**
 * Deterministic Generator for 10,000 Health Records
 */

import { PRNG } from './prng';
import {
  HEALTH_RECORD_TYPES,
  HEALTH_RECORD_TITLES,
  HEALTH_TAGS,
  FIRST_NAMES_MALE,
  FIRST_NAMES_FEMALE,
  LAST_NAMES,
} from '../datasets/ayurvedicData';

export type HealthRecordType = (typeof HEALTH_RECORD_TYPES)[number];

export interface RecordAttachment {
  id: string;
  title: string;
  type: 'image' | 'pdf';
  uri: string;
  fileSize: string;
}

export interface HealthRecord {
  id: string;
  type: HealthRecordType;
  title: string;
  date: string; // ISO String
  doctor: string;
  description: string;
  tags: string[];
  attachments: RecordAttachment[];
  metadata: {
    clinicOrLab: string;
    bloodPressure?: string;
    pulseRate?: string;
    weightKg?: number;
    doshaDominance?: 'Vata-Pitta' | 'Pitta-Kapha' | 'Kapha-Vata' | 'Tridoshic';
  };
}

const CLINICS_AND_LABS = [
  'Amrutam Central Diagnostic Lab, Varanasi',
  'Arya Vaidya Research Pathology, Kottakkal',
  'Charaka Veda Clinical Center, Haridwar',
  'Sanjeevani Pathology & Dosha Lab, Bengaluru',
  'Dhanvantari Holistic Diagnostics, Mumbai',
  'Ayur-Metabolic Analysis Center, New Delhi',
];

const CLINICAL_DESCRIPTIONS = [
  'Patient presented with mild digestive sluggishness (Mandagni) and occasional fatigue. Pulse diagnosis (Nadi Pariksha) indicates elevated Pitta-Vata. Recommended Triphala and lifestyle modifications.',
  'Routine comprehensive health checkup. Lipid profile and fasting blood glucose within optimal biological ranges. Continued rasayana therapy advised.',
  'Prescription for seasonal allergic rhinitis (Pratishyaya). Initiated Anu Taila Nasya and Sitopaladi Churna twice daily with pure honey.',
  'Follow-up assessment after 14-day Panchakarma rejuvenation therapy. Significant improvement in joint flexibility and vitality markers noted.',
  'Dosha evaluation indicates dominant Vata with secondary Pitta imbalance. Advised dietary exclusion of excessively dry and spicy foods.',
];

export function generateHealthRecordById(index: number): HealthRecord {
  const prng = new PRNG(99000 + index);

  const type = prng.choice(HEALTH_RECORD_TYPES);
  const title = prng.choice(HEALTH_RECORD_TITLES);

  // Generate realistic dates descending from 2026 back to 2022
  const currentYear = 2026;
  const yearOffset = Math.floor(index / 2500); // 0 to 4 years back
  const year = currentYear - yearOffset;
  const month = prng.nextInt(0, 11);
  const day = prng.nextInt(1, 28);
  const hour = prng.nextInt(8, 18);
  const minute = prng.nextInt(0, 59);
  const date = new Date(Date.UTC(year, month, day, hour, minute)).toISOString();

  const isFemaleDoc = prng.boolean(0.5);
  const docFirst = isFemaleDoc ? prng.choice(FIRST_NAMES_FEMALE) : prng.choice(FIRST_NAMES_MALE);
  const docLast = prng.choice(LAST_NAMES);
  const doctor = `Dr. ${docFirst} ${docLast}`;

  const description = prng.choice(CLINICAL_DESCRIPTIONS);
  const clinicOrLab = prng.choice(CLINICS_AND_LABS);

  const numTags = prng.nextInt(2, 3);
  const tags = prng.sample(HEALTH_TAGS, numTags);

  const attachments: RecordAttachment[] = [];
  const hasAttachment = prng.boolean(0.75);

  if (hasAttachment) {
    const isPdf = prng.boolean(0.6);
    attachments.push({
      id: `att_${index}_1`,
      title: isPdf ? `${title.replace(/\s+/g, '_')}.pdf` : 'Clinical_Scan_Report.jpg',
      type: isPdf ? 'pdf' : 'image',
      uri: isPdf
        ? 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'
        : `https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&auto=format&fit=crop&q=80`,
      fileSize: `${prng.nextInt(250, 4200)} KB`,
    });
  }

  const doshas: HealthRecord['metadata']['doshaDominance'][] = [
    'Vata-Pitta',
    'Pitta-Kapha',
    'Kapha-Vata',
    'Tridoshic',
  ];

  return {
    id: `rec_${index + 1}`,
    type,
    title,
    date,
    doctor,
    description,
    tags,
    attachments,
    metadata: {
      clinicOrLab,
      bloodPressure: `${prng.nextInt(110, 130)}/${prng.nextInt(70, 85)} mmHg`,
      pulseRate: `${prng.nextInt(64, 82)} bpm`,
      weightKg: prng.nextInt(54, 85),
      doshaDominance: prng.choice(doshas),
    },
  };
}

let cachedHealthRecords: HealthRecord[] | null = null;

export function generateAllHealthRecords(count = 10000): HealthRecord[] {
  if (cachedHealthRecords && cachedHealthRecords.length === count) {
    return cachedHealthRecords;
  }

  const records: HealthRecord[] = new Array(count);
  for (let i = 0; i < count; i++) {
    records[i] = generateHealthRecordById(i);
  }

  // Sort descending by date
  records.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  cachedHealthRecords = records;
  return records;
}
