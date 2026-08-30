/**
 * Date and Time Utilities for Timeline, Consultations, and Bookings
 */

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export function formatDate(isoString: string): string {
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    return `${d.getDate()} ${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;
  } catch {
    return isoString;
  }
}

export function formatShortDate(isoString: string): string {
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    const monthShort = MONTH_NAMES[d.getMonth()].slice(0, 3);
    return `${d.getDate()} ${monthShort}, ${d.getFullYear()}`;
  } catch {
    return isoString;
  }
}

export function formatTime(time24: string): string {
  if (!time24) return '';
  const parts = time24.split(':');
  if (parts.length < 2) return time24;
  const hours = parseInt(parts[0], 10);
  const minutes = parts[1];
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const hours12 = hours % 12 || 12;
  return `${hours12}:${minutes} ${ampm}`;
}

export function getMonthYearKey(isoDateString: string): string {
  try {
    const d = new Date(isoDateString);
    if (isNaN(d.getTime())) return 'Other';
    return `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;
  } catch {
    return 'Other';
  }
}

export interface GroupedItems<T> {
  title: string;
  data: T[];
}

/**
 * Performantly groups items by Month and Year.
 * Note: Assumes sorted or pre-sorts items to prevent repeatedly iterating large lists.
 */
export function groupByMonthYear<T extends { date: string }>(items: T[]): GroupedItems<T>[] {
  const map = new Map<string, T[]>();

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const key = getMonthYearKey(item.date);
    let group = map.get(key);
    if (!group) {
      group = [];
      map.set(key, group);
    }
    group.push(item);
  }

  const result: GroupedItems<T>[] = [];
  map.forEach((data, title) => {
    result.push({ title, data });
  });

  return result;
}

export function isSlotExpired(dateStr: string, timeStr: string): boolean {
  try {
    const slotDateTime = new Date(`${dateStr}T${timeStr}:00`);
    return slotDateTime.getTime() < Date.now();
  } catch {
    return false;
  }
}

export function generateNextSevenDays(): Array<{ date: string; dayName: string; formatted: string; isToday: boolean }> {
  const days = [];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const now = new Date();

  for (let i = 0; i < 7; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];
    const dayName = dayNames[d.getDay()];
    const formatted = `${d.getDate()} ${MONTH_NAMES[d.getMonth()].slice(0, 3)}`;

    days.push({
      date: dateStr,
      dayName: i === 0 ? 'Today' : dayName,
      formatted,
      isToday: i === 0,
    });
  }

  return days;
}
