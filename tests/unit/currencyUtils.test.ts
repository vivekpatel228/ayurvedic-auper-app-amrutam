import {
  formatCurrency,
  calculateDiscountPrice,
  calculateCartTotals,
} from '../../src/core/utils/currencyUtils';

describe('currencyUtils Unit Tests', () => {
  describe('formatCurrency', () => {
    it('formats Indian Rupee amounts with currency symbol and comma grouping', () => {
      expect(formatCurrency(500)).toContain('500');
      expect(formatCurrency(1250)).toContain('1,250');
      expect(formatCurrency(150000)).toContain('1,50,000');
    });

    it('handles zero and decimal values correctly', () => {
      expect(formatCurrency(0)).toContain('0');
      expect(formatCurrency(99.99)).toBeDefined();
    });
  });

  describe('calculateDiscountPrice', () => {
    it('calculates exact discounted price rounded to nearest integer', () => {
      expect(calculateDiscountPrice(1000, 20)).toBe(800);
      expect(calculateDiscountPrice(500, 10)).toBe(450);
      expect(calculateDiscountPrice(299, 15)).toBe(254);
    });

    it('returns original price when discount is zero', () => {
      expect(calculateDiscountPrice(750, 0)).toBe(750);
    });
  });

  describe('calculateCartTotals', () => {
    it('calculates subtotal, discounts, and applies FREE delivery for orders >= 500', () => {
      const items = [
        { price: 600, discountPercent: 10, quantity: 1 }, // final: 540
        { price: 400, discountPercent: 20, quantity: 2 }, // final: 320 x 2 = 640
      ];

      const result = calculateCartTotals(items);
      // Total MRP: 600 + (400 * 2) = 1400
      expect(result.subtotal).toBe(1400);
      // Total Discount: 60 + 160 = 220
      expect(result.discount).toBe(220);
      // Net Amount: 1180 >= 500, so deliveryFee is 0
      expect(result.deliveryFee).toBe(0);
      expect(result.total).toBe(1180);
    });

    it('applies standard delivery fee of ₹50 for orders below ₹500', () => {
      const items = [
        { price: 300, discountPercent: 0, quantity: 1 }, // final: 300
      ];

      const result = calculateCartTotals(items);
      expect(result.subtotal).toBe(300);
      expect(result.discount).toBe(0);
      expect(result.deliveryFee).toBe(50);
      expect(result.total).toBe(350);
    });

    it('returns zeroes for empty cart', () => {
      const result = calculateCartTotals([]);
      expect(result.subtotal).toBe(0);
      expect(result.discount).toBe(0);
      expect(result.deliveryFee).toBe(0);
      expect(result.total).toBe(0);
    });
  });
});
