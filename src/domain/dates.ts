import type { DateKey, MonthKey } from './types';

function pad(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export function todayKey(now: Date = new Date()): DateKey {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function currentMonth(now: Date = new Date()): MonthKey {
  return todayKey(now).slice(0, 7);
}

export function monthOf(date: DateKey): MonthKey {
  return date.slice(0, 7);
}

export function yearOf(month: MonthKey): number {
  return Number(month.slice(0, 4));
}

export function addMonths(month: MonthKey, delta: number): MonthKey {
  const [y, m] = month.split('-').map(Number);
  const total = y * 12 + (m - 1) + delta;
  return `${Math.floor(total / 12)}-${pad((total % 12) + 1)}`;
}

export function daysInMonth(month: MonthKey): number {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

export function firstDayOf(month: MonthKey): DateKey {
  return `${month}-01`;
}

/** Days from `today` to the end of its month, inclusive of today. */
export function daysLeftInMonth(today: DateKey): number {
  const day = Number(today.slice(8, 10));
  return daysInMonth(monthOf(today)) - day + 1;
}

export function isValidDateKey(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00`);
  return !Number.isNaN(d.getTime()) && todayKey(d) === s;
}

export function monthsOfYear(year: number): MonthKey[] {
  return Array.from({ length: 12 }, (_, i) => `${year}-${pad(i + 1)}`);
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function monthLabel(month: MonthKey, style: 'long' | 'short' = 'long'): string {
  const [y, m] = month.split('-').map(Number);
  const name = MONTHS[m - 1];
  return style === 'long' ? `${name} ${y}` : name.slice(0, 3);
}

export function dateLabel(date: DateKey): string {
  const [, m, d] = date.split('-').map(Number);
  return `${MONTHS[m - 1].slice(0, 3)} ${d}`;
}
