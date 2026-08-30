import {
  formatDate,
  formatShortDate,
  formatTime,
  groupByMonthYear,
  generateNextSevenDays,
  isSlotExpired,
} from '../../src/core/utils/dateUtils';

describe('dateUtils Unit Tests', () => {
  describe('formatDate and formatShortDate', () => {
    it('formats ISO date string into readable human format', () => {
      const formatted = formatDate('2026-08-30T10:00:00.000Z');
      expect(formatted).toBeDefined();
      expect(formatted).toContain('2026');
    });

    it('handles short format options', () => {
      const short = formatShortDate('2026-08-30T10:00:00.000Z');
      expect(short).toBeDefined();
    });
  });

  describe('formatTime', () => {
    it('formats 24-hour time into 12-hour AM/PM format', () => {
      expect(formatTime('14:30')).toBe('2:30 PM');
      expect(formatTime('09:00')).toBe('9:00 AM');
      expect(formatTime('12:00')).toBe('12:00 PM');
      expect(formatTime('00:00')).toBe('12:00 AM');
    });
  });

  describe('groupByMonthYear', () => {
    it('groups chronological items into month-year sections', () => {
      const items = [
        { id: '1', date: '2026-08-15T09:00:00Z', title: 'Record 1' },
        { id: '2', date: '2026-08-01T14:00:00Z', title: 'Record 2' },
        { id: '3', date: '2026-07-20T11:00:00Z', title: 'Record 3' },
        { id: '4', date: '2026-06-05T10:00:00Z', title: 'Record 4' },
      ];

      const groups = groupByMonthYear(items);
      expect(groups.length).toBe(3);
      expect(groups[0].title).toBe('August 2026');
      expect(groups[0].data.length).toBe(2);
      expect(groups[1].title).toBe('July 2026');
      expect(groups[1].data.length).toBe(1);
      expect(groups[2].title).toBe('June 2026');
      expect(groups[2].data.length).toBe(1);
    });

    it('returns empty array when input is empty', () => {
      expect(groupByMonthYear([])).toEqual([]);
    });
  });

  describe('generateNextSevenDays and isSlotExpired', () => {
    it('generates next 7 days list with Today as first item', () => {
      const days = generateNextSevenDays();
      expect(days.length).toBe(7);
      expect(days[0].dayName).toBe('Today');
      expect(days[0].isToday).toBe(true);
    });

    it('identifies past and future slots correctly', () => {
      expect(isSlotExpired('2020-01-01', '10:00')).toBe(true);
      expect(isSlotExpired('2030-01-01', '10:00')).toBe(false);
    });
  });
});
