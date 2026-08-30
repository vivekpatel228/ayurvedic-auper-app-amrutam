import { PRNG } from '../../src/mocks/generators/prng';
import { generateDoctorById, generateAllDoctors, generateDoctorSlots } from '../../src/mocks/generators/doctorGenerator';
import { generateProductById, generateAllProducts } from '../../src/mocks/generators/productGenerator';
import { generateHealthRecordById, generateAllHealthRecords } from '../../src/mocks/generators/healthRecordGenerator';
import {
  AYURVEDIC_SPECIALIZATIONS,
  PRODUCT_CATEGORIES,
  HEALTH_RECORD_TYPES,
} from '../../src/mocks/datasets/ayurvedicData';

describe('PRNG and Deterministic Mock Data Generators', () => {
  describe('PRNG Determinism', () => {
    it('generates exact repeatable numbers for the same seed', () => {
      const prng1 = new PRNG(12345);
      const prng2 = new PRNG(12345);

      for (let i = 0; i < 20; i++) {
        expect(prng1.next()).toBe(prng2.next());
      }
    });

    it('generates consistent integers in range', () => {
      const prng = new PRNG(999);
      for (let i = 0; i < 50; i++) {
        const val = prng.nextInt(10, 20);
        expect(val).toBeGreaterThanOrEqual(10);
        expect(val).toBeLessThanOrEqual(20);
      }
    });
  });

  describe('Doctor Generator (5,000 Doctors)', () => {
    it('deterministically generates valid doctor with specializations and time slots', () => {
      const doc = generateDoctorById(42);

      expect(doc.id).toBe('doc_43');
      expect(doc.name).toBeDefined();
      expect(doc.specialization).toBeDefined();
      expect(AYURVEDIC_SPECIALIZATIONS).toContain(doc.specialization);
      expect(doc.rating).toBeGreaterThanOrEqual(4.0);
      expect(doc.consultationFee).toBeGreaterThanOrEqual(300);

      const slots = generateDoctorSlots(doc.id, '2026-08-30');
      expect(slots.length).toBeGreaterThan(0);
      expect(doc.avatar).toBeDefined();
    });

    it('generates multiple unique doctors accurately', () => {
      const doctors = generateAllDoctors(100);
      expect(doctors.length).toBe(100);
      expect(doctors[0].id).not.toBe(doctors[1].id);
    });
  });

  describe('Product Generator (20,000 Products)', () => {
    it('deterministically generates valid Ayurvedic product with ingredients and benefits', () => {
      const product = generateProductById(105);

      expect(product.id).toBe('prod_106');
      expect(product.name).toBeDefined();
      expect(product.category).toBeDefined();
      expect(PRODUCT_CATEGORIES).toContain(product.category);
      expect(product.price).toBeGreaterThan(0);
      expect(product.finalPrice).toBeLessThanOrEqual(product.price);
      expect(product.ingredients.length).toBeGreaterThan(0);
      expect(product.benefits.length).toBeGreaterThan(0);
      expect(product.dosage).toBeDefined();
    });

    it('generates multiple unique products with stock values', () => {
      const products = generateAllProducts(100);
      expect(products.length).toBe(100);
      expect(products[0].id).not.toBe(products[1].id);
    });
  });

  describe('Health Record Generator (10,000 Records)', () => {
    it('deterministically generates valid Health Record with vitals and attachments', () => {
      const record = generateHealthRecordById(77);

      expect(record.id).toBe('rec_78');
      expect(record.title).toBeDefined();
      expect(HEALTH_RECORD_TYPES).toContain(record.type);
      expect(record.doctor).toBeDefined();
      expect(record.description).toBeDefined();
      expect(Array.isArray(record.attachments)).toBe(true);
      expect(record.metadata.clinicOrLab).toBeDefined();
    });

    it('generates multiple unique health records', () => {
      const records = generateAllHealthRecords(100);
      expect(records.length).toBe(100);
      expect(records[0].id).not.toBe(records[1].id);
    });
  });
});
