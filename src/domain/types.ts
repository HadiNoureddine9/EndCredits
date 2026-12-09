/**
 * Core domain types. All money is integer minor units of the Home Currency.
 * Dates are ISO strings: `YYYY-MM-DD` for days, `YYYY-MM` for months.
 */

export type Id = string;
export type DateKey = string; // YYYY-MM-DD
export type MonthKey = string; // YYYY-MM

export type EntryKind = 'income' | 'expense';

export type CategoryId = Id;

/** A user-defined label for entries of one kind, with an icon. Categories have no limits; they exist for the breakdown only. */
export interface Category {
  id: CategoryId;
  kind: EntryKind;
  name: string;
  /** Name of a MaterialCommunityIcons glyph from `CATEGORY_ICONS`. */
  icon: string;
  /** Hex color from `CATEGORY_COLORS`. */
  color: string;
  sortOrder: number;
}

/** An amount that is added to (income) or deducted from (expense) every Month automatically. */
export interface Recurring {
  id: Id;
  kind: EntryKind;
  label: string;
  /** Always positive. */
  amountMinor: number;
  /** `null` means free (uncategorized). */
  categoryId: CategoryId | null;
  createdAt: number;
}

/** A single income or expense inside a Month, logged by hand or generated from a Recurring. */
export interface Entry {
  id: Id;
  kind: EntryKind;
  label: string;
  /** Always positive. */
  amountMinor: number;
  /** `null` means free (uncategorized). */
  categoryId: CategoryId | null;
  date: DateKey;
  /** Free text the user attaches to this Entry, e.g. "paid in cash" or "spent 200 of it on the car". */
  note?: string;
  source: 'manual' | 'recurring';
  recurringId?: Id;
  /**
   * Set when the user changed the amount, label, category or kind of a recurring-sourced Entry for this Month only.
   * Sync then leaves it alone. Changing only the date or note does not set it: those are per-Month details.
   */
  overridden?: boolean;
  createdAt: number;
}

/** One calendar month of budgeting. Self-contained: its entries never change when Recurrings change later. */
export interface Month {
  key: MonthKey;
  entries: Entry[];
  openedAt: number;
  /** Recurrings the user deleted from this Month. Sync must not add them back. */
  dismissedRecurringIds?: Id[];
  /** This Month's savings target when it differs from the default in Settings. */
  savingsTargetMinor?: number;
}

export interface Settings {
  userName: string;
  homeCurrency: string;
  localCurrency: string | null;
  /** How many units of Local Currency one unit of Home Currency buys. */
  localRate: number | null;
  display: 'home' | 'local';
  /** The Month the app was first used in. Skipped months are only filled in from here. */
  firstMonth?: MonthKey;
  /** Default amount to keep aside every Month. A Month can override it. */
  savingsTargetMinor?: number;
  /** Last Category picked per kind, so the next form opens on it. */
  lastCategory?: Partial<Record<EntryKind, CategoryId | null>>;
}

export interface AppData {
  schemaVersion: number;
  settings: Settings;
  categories: Category[];
  recurring: Recurring[];
  months: Record<MonthKey, Month>;
}

export const SCHEMA_VERSION = 3;
