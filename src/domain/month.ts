/**
 * Month logic. Pure functions; the store decides when to call them.
 *
 * A Month opens with a snapshot of the current Recurrings as entries dated the 1st.
 * The open (current) Month is kept in sync with Recurrings; past Months are frozen.
 */
import { addMonths, daysLeftInMonth, firstDayOf, monthOf } from './dates';
import { newId } from './ids';
import type { Entry, Month, MonthKey, Recurring } from './types';

export function openMonth(key: MonthKey, recurring: readonly Recurring[], now: number = Date.now()): Month {
  return {
    key,
    openedAt: now,
    entries: recurring.map((r) => entryFromRecurring(r, key, now)),
  };
}

export function entryFromRecurring(r: Recurring, month: MonthKey, now: number = Date.now()): Entry {
  return {
    id: newId(),
    kind: r.kind,
    label: r.label,
    amountMinor: r.amountMinor,
    categoryId: r.categoryId,
    date: firstDayOf(month),
    source: 'recurring',
    recurringId: r.id,
    createdAt: now,
  };
}

/**
 * Bring a Month's recurring-sourced entries in line with the Recurring list.
 * Manual entries and entries the user overrode for this Month are untouched; a removed Recurring removes its entry either way.
 */
export function reconcileRecurring(month: Month, recurring: readonly Recurring[], now: number = Date.now()): Month {
  const byRecurringId = new Map(recurring.map((r) => [r.id, r]));
  const kept: Entry[] = [];
  const seen = new Set<string>();

  for (const e of month.entries) {
    if (e.source !== 'recurring' || !e.recurringId) {
      kept.push(e);
      continue;
    }
    const r = byRecurringId.get(e.recurringId);
    if (!r) continue; // Recurring was removed
    seen.add(r.id);
    if (e.overridden) {
      kept.push(e);
      continue;
    }
    const changed = e.label !== r.label || e.amountMinor !== r.amountMinor || e.categoryId !== r.categoryId || e.kind !== r.kind;
    kept.push(changed ? { ...e, label: r.label, amountMinor: r.amountMinor, categoryId: r.categoryId, kind: r.kind } : e);
  }
  const dismissed = new Set(month.dismissedRecurringIds ?? []);
  for (const r of recurring) {
    if (!seen.has(r.id) && !dismissed.has(r.id)) kept.push(entryFromRecurring(r, month.key, now));
  }
  return sameEntries(month.entries, kept) ? month : { ...month, entries: kept };
}

/** Fields that, when changed on a recurring-sourced Entry, detach it from its Recurring for this Month. */
const SYNCED_FIELDS = ['kind', 'label', 'amountMinor', 'categoryId'] as const;

/** Apply a user edit to an Entry. A recurring-sourced Entry is marked overridden only if a synced field actually changed. */
export function editEntry(entry: Entry, patch: Partial<Pick<Entry, 'kind' | 'label' | 'amountMinor' | 'categoryId' | 'date' | 'note'>>): Entry {
  const next = { ...entry, ...patch };
  if (next.note !== undefined && next.note.trim() === '') delete next.note;
  if (entry.source === 'recurring' && SYNCED_FIELDS.some((k) => k in patch && patch[k] !== entry[k])) next.overridden = true;
  return next;
}

/** Remove an entry from a Month. A recurring-sourced entry is also remembered as dismissed so sync does not bring it back. */
export function removeEntry(month: Month, id: string): Month {
  const target = month.entries.find((e) => e.id === id);
  if (!target) return month;
  const entries = month.entries.filter((e) => e.id !== id);
  if (target.source === 'recurring' && target.recurringId) {
    return { ...month, entries, dismissedRecurringIds: [...new Set([...(month.dismissedRecurringIds ?? []), target.recurringId])] };
  }
  return { ...month, entries };
}

function sameEntries(a: Entry[], b: Entry[]): boolean {
  return a.length === b.length && a.every((e, i) => e === b[i]);
}

export interface MonthTotals {
  income: number;
  spent: number;
  /** Income minus spent. What actually stays at the end of the Month. */
  remaining: number;
  /** What the user wants to keep aside this Month. */
  target: number;
  /** Remaining minus target. What can still be spent without touching the goal. Negative means the goal is at risk. */
  spendable: number;
}

/**
 * A Finished Month keeps the target it had: stamp the default onto every past Month that has none,
 * so changing the default later never rewrites whether an old Month met its goal.
 */
export function freezeTargets(months: Record<MonthKey, Month>, now: MonthKey, defaultTarget: number): Record<MonthKey, Month> {
  let changed = false;
  const out: Record<MonthKey, Month> = {};
  for (const [k, m] of Object.entries(months)) {
    if (k < now && m.savingsTargetMinor === undefined) {
      out[k] = { ...m, savingsTargetMinor: defaultTarget };
      changed = true;
    } else out[k] = m;
  }
  return changed ? out : months;
}

/** The Month's own target if set, else the default from Settings, else 0. */
export function savingsTarget(month: Month | undefined, defaultTarget = 0): number {
  return month?.savingsTargetMinor ?? defaultTarget;
}

export function monthTotals(month: Month | undefined, defaultTarget = 0): MonthTotals {
  let income = 0;
  let spent = 0;
  for (const e of month?.entries ?? []) {
    if (e.kind === 'income') income += e.amountMinor;
    else spent += e.amountMinor;
  }
  const remaining = income - spent;
  const target = savingsTarget(month, defaultTarget);
  return { income, spent, remaining, target, spendable: remaining - target };
}

/** The smart number: what you can spend per day until the month ends without touching the savings target. Null when `today` is not in this month. */
export function dailyAllowance(month: Month, today: string, defaultTarget = 0): number | null {
  if (monthOf(today) !== month.key) return null;
  const { spendable } = monthTotals(month, defaultTarget);
  if (spendable <= 0) return 0;
  return Math.floor(spendable / daysLeftInMonth(today));
}

export interface CategoryTotal {
  /** `null` is the free (uncategorized) bucket. */
  categoryId: Entry['categoryId'];
  amount: number;
}

/** Totals per category for one kind, largest first. Uncategorized entries form their own bucket. */
export function totalsByCategory(month: Month | undefined, kind: Entry['kind']): CategoryTotal[] {
  const totals = new Map<Entry['categoryId'], number>();
  for (const e of month?.entries ?? []) {
    if (e.kind !== kind) continue;
    totals.set(e.categoryId, (totals.get(e.categoryId) ?? 0) + e.amountMinor);
  }
  return [...totals.entries()]
    .map(([categoryId, amount]) => ({ categoryId, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function spentByCategory(month: Month | undefined): CategoryTotal[] {
  return totalsByCategory(month, 'expense');
}

/** Newest first. Recurring entries are dated the 1st, so they sink as the month goes on and a new entry always lands on top. */
export function sortEntries(entries: readonly Entry[]): Entry[] {
  return [...entries].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return b.createdAt - a.createdAt;
  });
}

/**
 * Keys of Months that should exist but don't: from `from` (the Month the app was first used in; falls back to the
 * earliest existing key) up to `now`, minus the ones already present. Months the user added by hand further back
 * do not widen this range. Never includes an existing key, so callers can open each result without overwriting anything.
 * Keys after `now` (a wrong device clock) are ignored. Empty when nothing exists yet: the first Month opens on its own.
 */
export function missingMonthKeys(existing: readonly MonthKey[], now: MonthKey, from?: MonthKey): MonthKey[] {
  const past = existing.filter((k) => k <= now).sort();
  const start = from ?? past[0];
  if (!start || start > now) return [];
  const have = new Set(past);
  return [start, ...monthKeysBetween(start, now)].filter((k) => !have.has(k));
}

/** Month keys strictly after `from` up to and including `to`. Empty when `from` >= `to`. */
export function monthKeysBetween(from: MonthKey, to: MonthKey): MonthKey[] {
  const keys: MonthKey[] = [];
  let k = addMonths(from, 1);
  while (k <= to) {
    keys.push(k);
    k = addMonths(k, 1);
  }
  return keys;
}
