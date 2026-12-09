import { describe, expect, it } from 'vitest';

import { addMonths, daysLeftInMonth, isValidDateKey } from './dates';
import { monthSeries, savedSoFar, yearSummary } from './history';
import { dailyAllowance, editEntry, freezeTargets, missingMonthKeys, monthKeysBetween, monthTotals, openMonth, reconcileRecurring, removeEntry, sortEntries, spentByCategory, totalsByCategory } from './month';
import { convertMinor, formatMoney, minorUnitsFor, parseAmount, parseRate, rescaleAmounts } from './money';
import { defaultCategories } from './categories';
import { isAppData, migrate } from './seed';
import type { AppData, Recurring } from './types';

const salary: Recurring = { id: 'r1', kind: 'income', label: 'Salary', amountMinor: 3000_00, categoryId: null, createdAt: 1 };
const rent: Recurring = { id: 'r2', kind: 'expense', label: 'Rent', amountMinor: 1000_00, categoryId: 'home', createdAt: 2 };

describe('money', () => {
  it('parses decimal strings to minor units', () => {
    expect(parseAmount('12.50')).toBe(1250);
    expect(parseAmount('12')).toBe(1200);
    expect(parseAmount('.5')).toBe(50);
    expect(parseAmount('1,234.56')).toBe(123456);
    expect(parseAmount('1,234.567')).toBeNull();
    expect(parseAmount('-3')).toBeNull();
    expect(parseAmount('1200.001300')).toBeNull();
    expect(parseAmount('12.5')).toBe(1250);
    expect(parseAmount('abc')).toBeNull();
    expect(parseAmount('')).toBeNull();
  });
  it('formats and converts', () => {
    expect(formatMoney(1250, 'USD')).toBe('$12.50');
    expect(formatMoney(-1250, 'USD')).toBe('-$12.50');
    expect(formatMoney(1250, 'USD', { signed: true })).toBe('+$12.50');
    expect(formatMoney(1234567_89, 'USD')).toBe('$1,234,567.89');
    expect(formatMoney(1500000, 'LBP')).toBe('LBP 1,500,000');
    expect(formatMoney(150_000_000_00, 'USD', { compact: true })).toBe('$150M');
    expect(formatMoney(12_500_00, 'USD', { compact: true })).toBe('$12.5K');
    expect(formatMoney(999_99, 'USD', { compact: true })).toBe('$999.99');
    expect(convertMinor(100, 'USD', 'EUR', 0.9)).toBe(90);
    expect(convertMinor(100_00, "USD", "JPY", 150)).toBe(15000); // JPY has 0 minor digits
  });

  it('uses a fixed digit table, not the engine', () => {
    expect(minorUnitsFor('USD')).toBe(2);
    expect(minorUnitsFor('LBP')).toBe(0);
    expect(minorUnitsFor('KWD')).toBe(3);
    expect(parseAmount('1500000', 'LBP')).toBe(1500000);
    expect(parseAmount('12,50', 'USD')).toBe(1250);
    expect(parseAmount('1,234', 'USD')).toBe(1234_00);
    expect(parseAmount('1,234,567', 'USD')).toBe(1234567_00);
  });

  it('parses rates with comma or dot decimals', () => {
    expect(parseRate('0,9')).toBe(0.9);
    expect(parseRate('89500')).toBe(89500);
    expect(parseRate('0')).toBeNull();
    expect(parseRate('abc')).toBeNull();
  });

  it('rescales stored amounts when the home currency digits change', () => {
    const m = openMonth('2026-11', [salary, rent]);
    const d: AppData = { schemaVersion: 3, settings: { ...{ userName: '', homeCurrency: 'USD', localCurrency: null, localRate: null, display: 'home' } }, categories: [], recurring: [salary, rent], months: { '2026-11': m } };
    const lbp = rescaleAmounts(d, 'USD', 'LBP');
    expect(lbp.recurring[0].amountMinor).toBe(3000);
    expect(lbp.months['2026-11'].entries[1].amountMinor).toBe(1000);
    expect(rescaleAmounts(lbp, 'LBP', 'USD').recurring[0].amountMinor).toBe(3000_00);
  });
});

describe('dates', () => {
  it('adds months across years', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01');
    expect(addMonths('2026-01', -1)).toBe('2025-12');
  });
  it('counts days left inclusive of today', () => {
    expect(daysLeftInMonth('2026-11-30')).toBe(1);
    expect(daysLeftInMonth('2026-11-01')).toBe(30);
    expect(daysLeftInMonth('2024-02-28')).toBe(2);
  });
  it('validates date keys', () => {
    expect(isValidDateKey('2026-02-29')).toBe(false);
    expect(isValidDateKey('2024-02-29')).toBe(true);
  });
});

describe('month', () => {
  it('opens with a snapshot of recurrings dated the 1st', () => {
    const m = openMonth('2026-11', [salary, rent], 10);
    expect(m.entries).toHaveLength(2);
    expect(m.entries[0]).toMatchObject({ kind: 'income', amountMinor: 3000_00, date: '2026-11-01', source: 'recurring', recurringId: 'r1' });
    expect(monthTotals(m)).toMatchObject({ income: 3000_00, spent: 1000_00, remaining: 2000_00, target: 0, spendable: 2000_00 });
  });

  it('reconciles amount changes, additions and removals without touching manual entries', () => {
    const m = openMonth('2026-11', [salary, rent], 10);
    const withManual = { ...m, entries: [...m.entries, { id: 'e1', kind: 'expense' as const, label: 'Coffee', amountMinor: 4_00, categoryId: 'food' as const, date: '2026-11-03', source: 'manual' as const, createdAt: 11 }] };
    const raisedRent = { ...rent, amountMinor: 1100_00 };
    const gym: Recurring = { id: 'r3', kind: 'expense', label: 'Gym', amountMinor: 50_00, categoryId: 'health', createdAt: 3 };
    const next = reconcileRecurring(withManual, [raisedRent, gym], 20);
    expect(next.entries.map((e) => e.label).sort()).toEqual(['Coffee', 'Gym', 'Rent']);
    expect(next.entries.find((e) => e.label === 'Rent')?.amountMinor).toBe(1100_00);
    expect(next.entries.find((e) => e.label === 'Coffee')).toBe(withManual.entries[2]);
  });

  it('keeps a per-Month override of a recurring entry and does not duplicate it', () => {
    const m = openMonth('2026-11', [salary, rent], 10);
    const rentEntry = m.entries[1];
    const edited = { ...m, entries: [m.entries[0], { ...rentEntry, amountMinor: 1200_00, overridden: true }] };
    const synced = reconcileRecurring(edited, [salary, rent, { ...rent, id: 'r9', label: 'Gym', amountMinor: 50_00 }], 20);
    expect(synced.entries.filter((e) => e.recurringId === 'r2')).toHaveLength(1);
    expect(synced.entries.find((e) => e.recurringId === 'r2')?.amountMinor).toBe(1200_00);
    expect(reconcileRecurring(edited, [salary], 30).entries.map((e) => e.label)).toEqual(['Salary']);
  });

  it('lets a recurring entry carry its own date and note without detaching from sync', () => {
    const m = openMonth('2026-12', [salary, rent], 10);
    const dated = editEntry(m.entries[0], { date: '2026-12-08', note: 'paid late' });
    expect(dated.overridden).toBeUndefined();
    const synced = reconcileRecurring({ ...m, entries: [dated, m.entries[1]] }, [{ ...salary, amountMinor: 3200_00 }, rent], 20);
    const s2 = synced.entries.find((e) => e.recurringId === 'r1');
    expect(s2).toMatchObject({ amountMinor: 3200_00, date: '2026-12-08', note: 'paid late' });
    expect(editEntry(m.entries[0], { amountMinor: 2900_00 }).overridden).toBe(true);
    expect(editEntry(m.entries[0], { amountMinor: 3000_00 }).overridden).toBeUndefined();
    expect(editEntry(dated, { note: '  ' }).note).toBeUndefined();
  });

  it('keeps a deleted recurring entry deleted across sync', () => {
    const m = openMonth('2026-11', [salary, rent], 10);
    const without = removeEntry(m, m.entries[1].id);
    expect(without.dismissedRecurringIds).toEqual(['r2']);
    const synced = reconcileRecurring(without, [salary, rent], 20);
    expect(synced.entries.map((e) => e.label)).toEqual(['Salary']);
  });

  it('returns the same object when nothing changed', () => {
    const m = openMonth('2026-11', [salary, rent]);
    expect(reconcileRecurring(m, [salary, rent])).toBe(m);
  });

  it('keeps the savings target out of the spendable amount', () => {
    const m = openMonth('2026-11', [salary, rent]);
    expect(monthTotals(m, 500_00)).toMatchObject({ remaining: 2000_00, target: 500_00, spendable: 1500_00 });
    expect(monthTotals({ ...m, savingsTargetMinor: 800_00 }, 500_00).spendable).toBe(1200_00);
    expect(dailyAllowance(m, '2026-11-21', 500_00)).toBe(Math.floor(1500_00 / 10));
  });

  it('freezes the default target onto finished months only', () => {
    const months = { '2026-10': openMonth('2026-10', []), '2026-11': { ...openMonth('2026-11', []), savingsTargetMinor: 800_00 }, '2026-12': openMonth('2026-12', []) };
    const out = freezeTargets(months, '2026-12', 500_00);
    expect(out['2026-10'].savingsTargetMinor).toBe(500_00);
    expect(out['2026-11'].savingsTargetMinor).toBe(800_00);
    expect(out['2026-12'].savingsTargetMinor).toBeUndefined();
    expect(freezeTargets(out, '2026-12', 900_00)).toBe(out);
  });

  it('computes the daily allowance', () => {
    const m = openMonth('2026-11', [salary, rent]);
    expect(dailyAllowance(m, '2026-11-21')).toBe(Math.floor(2000_00 / 10));
    expect(dailyAllowance(m, '2026-10-21')).toBeNull();
    const broke = { ...m, entries: [...m.entries, { ...m.entries[1], id: 'x', amountMinor: 5000_00 }] };
    expect(dailyAllowance(broke, '2026-11-21')).toBe(0);
  });

  it('sorts newest first so a new entry lands on top of recurring ones', () => {
    const m = openMonth('2026-11', [rent], 1);
    const manual = { ...m.entries[0], id: 'm', source: 'manual' as const, date: '2026-11-11', createdAt: 2 };
    expect(sortEntries([...m.entries, manual]).map((e) => e.id)).toEqual(['m', m.entries[0].id]);
  });

  it('fills only the months that are missing, never an existing one', () => {
    expect(missingMonthKeys(['2026-09', '2026-11'], '2026-11')).toEqual(['2026-10']);
    expect(missingMonthKeys(['2026-11'], '2026-11')).toEqual([]);
    expect(missingMonthKeys(['2026-09'], '2026-11')).toEqual(['2026-10', '2026-11']);
    expect(missingMonthKeys([], '2026-11')).toEqual([]);
    expect(missingMonthKeys(['2026-10', '2027-03'], '2026-11')).toEqual(['2026-11']);
    // a hand-added month far back does not widen the range when firstMonth is known
    expect(missingMonthKeys(['2025-10', '2026-11'], '2026-12', '2026-11')).toEqual(['2026-12']);
    expect(missingMonthKeys([], '2026-12', '2026-11')).toEqual(['2026-11', '2026-12']);
  });

  it('lists the month keys between two months', () => {
    expect(monthKeysBetween('2026-10', '2027-01')).toEqual(['2026-11', '2026-12', '2027-01']);
    expect(monthKeysBetween('2026-11', '2026-11')).toEqual([]);
  });

  it('groups spending by category, largest first', () => {
    const m = openMonth('2026-11', [rent]);
    const withFood = { ...m, entries: [...m.entries, { id: 'e', kind: 'expense' as const, label: 'x', amountMinor: 1200_00, categoryId: 'food' as const, date: '2026-11-02', source: 'manual' as const, createdAt: 1 }] };
    expect(spentByCategory(withFood)).toEqual([{ categoryId: 'food', amount: 1200_00 }, { categoryId: 'home', amount: 1000_00 }]);
  });
});

describe('history', () => {
  const data: AppData = {
    schemaVersion: 3,
    settings: { userName: '', homeCurrency: 'USD', localCurrency: null, localRate: null, display: 'home' },
    categories: defaultCategories(),
    recurring: [salary, rent],
    months: {
      '2026-09': openMonth('2026-09', [salary, rent]),
      '2026-10': { ...openMonth('2026-10', [salary, rent]), entries: [...openMonth('2026-10', [salary, rent]).entries, { id: 'e', kind: 'expense', label: 'Trip', amountMinor: 2500_00, categoryId: 'fun', date: '2026-10-05', source: 'manual', createdAt: 1 }] },
      '2026-11': openMonth('2026-11', [salary, rent]),
    },
  };

  it('sums leftover of finished months plus what the live month has kept, overspend reduces it', () => {
    expect(savedSoFar(data, '2026-11')).toBe(2000_00 + (2000_00 - 2500_00) + 2000_00);
    expect(savedSoFar(data, '2026-10')).toBe(2000_00 + (2000_00 - 2500_00));
  });

  it('builds the month series with running totals and met flags', () => {
    const series = monthSeries(data, '2026-11', 1500_00);
    expect(series.map((p) => p.key)).toEqual(['2026-09', '2026-10', '2026-11']);
    expect(series.map((p) => p.cumulative)).toEqual([2000_00, 1500_00, 3500_00]);
    expect(series.map((p) => p.met)).toEqual([true, false, true]);
    expect(series[2].finished).toBe(false);
  });

  it('summarises a year', () => {
    const y = yearSummary(data, 2026);
    expect(y.months).toHaveLength(12);
    expect(y.months.filter((m) => m.exists)).toHaveLength(3);
    expect(y.totals.income).toBe(9000_00);
    expect(y.totals.spent).toBe(3000_00 + 2500_00);
    expect(y.spentByCategory[0]).toEqual({ categoryId: 'home', amount: 3000_00 });
    expect(y.incomeByCategory).toEqual([{ categoryId: null, amount: 9000_00 }]);
  });

  it('puts free entries in their own bucket', () => {
    const m = openMonth('2026-11', [salary]);
    expect(totalsByCategory(m, 'income')).toEqual([{ categoryId: null, amount: 3000_00 }]);
  });

  it('rejects shaped-but-broken backups', () => {
    expect(isAppData(data, '2026-11')).toBe(true);
    const clone = () => JSON.parse(JSON.stringify(data)) as AppData;
    const badAmount = clone();
    (badAmount.months['2026-10'].entries[0] as unknown as Record<string, unknown>).amountMinor = '1000';
    expect(isAppData(badAmount, '2026-11')).toBe(false);
    const badDate = clone();
    badDate.months['2026-10'].entries[0].date = '2026-13-05';
    expect(isAppData(badDate, '2026-11')).toBe(false);
    const future = clone();
    future.months['2027-03'] = openMonth('2027-03', []);
    expect(isAppData(future, '2026-11')).toBe(false);
    expect(isAppData({ schemaVersion: 3, settings: {}, recurring: [], months: {} })).toBe(false);
  });

  it('does not re-seed categories the user deleted', () => {
    expect(migrate({ ...data, categories: [] }).categories).toEqual([]);
  });

  it('migrates a schema-2 document by adding default categories', () => {
    const old = { ...data, schemaVersion: 2 } as AppData;
    delete (old as Partial<AppData>).categories;
    const next = migrate(old);
    expect(next.schemaVersion).toBe(3);
    expect(next.categories.find((c) => c.id === 'home')?.kind).toBe('expense');
  });
});
