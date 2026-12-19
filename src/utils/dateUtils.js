export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const WEEKDAY_SHORT = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const clinicDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
});

/**
 * Format a Date object into YYYY-MM-DD in local time.
 */
export function toISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parse a YYYY-MM-DD string into a local Date object (midnight).
 */
export function parseISODate(isoString) {
  if (!isoString || !/^\d{4}-\d{2}-\d{2}$/.test(isoString)) {
    return null;
  }
  const [year, month, day] = isoString.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return toISODate(date) === isoString ? date : null;
}

/**
 * Format YYYY-MM-DD for friendly display (e.g., "Dec 16, 2026").
 */
export function formatDisplayDate(isoString) {
  const parsed = parseISODate(isoString);
  if (!parsed) return '';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Return today's YYYY-MM-DD string in the clinic's booking time zone.
 */
export function getTodayISO() {
  return clinicDate.format(new Date());
}

const clinicTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

export function hasClinicStartTimePassed(date, time) {
  const now = new Date();
  return Boolean(date && time && date + 'T' + time < clinicDate.format(now) + 'T' + clinicTime.format(now));
}

export function formatPickerTime(time) {
  const parts = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time || '');
  if (!parts) return '';
  const hours = Number(parts[1]);
  return String(hours % 12 || 12).padStart(2, '0') + ':' + parts[2] + (hours < 12 ? ' AM' : ' PM');
}

export function to24HourTime(time) {
  const parts = /^(0?[1-9]|1[0-2]):([0-5]\d)\s+(AM|PM)$/i.exec(time || '');
  if (!parts) return '';
  const hours = Number(parts[1]) % 12 + (parts[3].toUpperCase() === 'PM' ? 12 : 0);
  return String(hours).padStart(2, '0') + ':' + parts[2];
}

/**
 * Build a 42-cell (6 rows x 7 cols) calendar matrix for a given year and monthIndex (0-11).
 */
export function buildCalendarDays(year, monthIndex) {
  const firstDayOfMonth = new Date(year, monthIndex, 1);
  const startWeekday = firstDayOfMonth.getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, monthIndex, 0).getDate();

  const cells = [];

  for (let i = startWeekday - 1; i >= 0; i -= 1) {
    const dayNum = daysInPrevMonth - i;
    const dateObj = new Date(year, monthIndex - 1, dayNum);
    cells.push({
      iso: toISODate(dateObj),
      day: dayNum,
      inCurrentMonth: false,
    });
  }

  for (let dayNum = 1; dayNum <= daysInMonth; dayNum += 1) {
    const dateObj = new Date(year, monthIndex, dayNum);
    cells.push({
      iso: toISODate(dateObj),
      day: dayNum,
      inCurrentMonth: true,
    });
  }

  const remaining = 42 - cells.length;
  for (let dayNum = 1; dayNum <= remaining; dayNum += 1) {
    const dateObj = new Date(year, monthIndex + 1, dayNum);
    cells.push({
      iso: toISODate(dateObj),
      day: dayNum,
      inCurrentMonth: false,
    });
  }

  return cells;
}
