import { defaultCategories } from './categories';
import { currentMonth, isValidDateKey, monthOf } from './dates';
import { SCHEMA_VERSION, type AppData, type Settings } from './types';

export const DEFAULT_SETTINGS: Settings = {
  userName: '',
  homeCurrency: 'USD',
  localCurrency: null,
  localRate: null,
  display: 'home',
};

export function emptyData(): AppData {
  return { schemaVersion: SCHEMA_VERSION, settings: { ...DEFAULT_SETTINGS }, categories: defaultCategories(), recurring: [], months: {} };
}

const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;
const isKind = (x: unknown) => x === 'income' || x === 'expense';
const isCategoryRef = (x: unknown) => x === null || typeof x === 'string';
const isMoney = (x: unknown) => typeof x === 'number' && Number.isSafeInteger(x) && x >= 0;
const isFiniteNumber = (x: unknown) => typeof x === 'number' && Number.isFinite(x);
const MONTH_KEY = /^\d{4}-(0[1-9]|1[0-2])$/;

function isEntry(x: unknown, monthKey: string): boolean {
  return isRecord(x) && typeof x.id === 'string' && isKind(x.kind) && typeof x.label === 'string' &&
    isMoney(x.amountMinor) && isCategoryRef(x.categoryId) &&
    typeof x.date === 'string' && isValidDateKey(x.date) && monthOf(x.date) === monthKey &&
    (x.source === 'manual' || x.source === 'recurring') && isFiniteNumber(x.createdAt) &&
    (x.note === undefined || typeof x.note === 'string');
}

function isRecurring(x: unknown): boolean {
  return isRecord(x) && typeof x.id === 'string' && isKind(x.kind) && typeof x.label === 'string' &&
    isMoney(x.amountMinor) && isCategoryRef(x.categoryId) && isFiniteNumber(x.createdAt);
}

function isCategory(x: unknown): boolean {
  return isRecord(x) && typeof x.id === 'string' && isKind(x.kind) && typeof x.name === 'string' &&
    typeof x.icon === 'string' && typeof x.color === 'string' && isFiniteNumber(x.sortOrder);
}

function isMonth(key: string, x: unknown, now: string): boolean {
  return MONTH_KEY.test(key) && key <= now && isRecord(x) && x.key === key &&
    Array.isArray(x.entries) && x.entries.every((e) => isEntry(e, key)) &&
    (x.savingsTargetMinor === undefined || isMoney(x.savingsTargetMinor)) &&
    (x.dismissedRecurringIds === undefined || (Array.isArray(x.dismissedRecurringIds) && x.dismissedRecurringIds.every((id) => typeof id === 'string')));
}

/**
 * Structural check for imported or stored documents. Every entry, recurring, category and month is validated
 * so a broken file cannot corrupt the app. Unknown extra fields are ignored. `categories` may be absent (schema 2).
 */
export function isAppData(value: unknown, now: string = currentMonth()): value is AppData {
  if (!isRecord(value)) return false;
  const v = value;
  return (
    typeof v.schemaVersion === 'number' &&
    isRecord(v.settings) && typeof v.settings.homeCurrency === 'string' &&
    Array.isArray(v.recurring) && v.recurring.every(isRecurring) &&
    (v.categories === undefined || (Array.isArray(v.categories) && v.categories.every(isCategory))) &&
    isRecord(v.months) && Object.entries(v.months).every(([k, m]) => isMonth(k, m, now))
  );
}

/** Upgrade any older document shape to the current schema. Idempotent: an empty category list is a user choice and stays empty. */
export function migrate(input: AppData): AppData {
  const data = { ...input, settings: { ...DEFAULT_SETTINGS, ...input.settings } };
  if (!Array.isArray(data.categories)) data.categories = defaultCategories();
  if (!data.settings.firstMonth) {
    const earliest = Object.keys(data.months).filter((k) => k <= currentMonth()).sort()[0];
    if (earliest) data.settings.firstMonth = earliest;
  }
  data.schemaVersion = SCHEMA_VERSION;
  return data;
}
