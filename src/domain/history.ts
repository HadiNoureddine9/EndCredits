/** Across-month views: Saved so far and the Year Summary. Pure functions. */
import { monthsOfYear, yearOf } from './dates';
import { monthTotals, totalsByCategory, type CategoryTotal, type MonthTotals } from './month';
import type { AppData, EntryKind, Month, MonthKey } from './types';

export function closedMonths(data: AppData, current: MonthKey): Month[] {
  return Object.values(data.months)
    .filter((m) => m.key < current)
    .sort((a, b) => (a.key < b.key ? 1 : -1));
}

/** Everything kept so far: what was left over in every finished Month plus what the Live Month has kept up to today. Overspent Months reduce it. */
export function savedSoFar(data: AppData, current: MonthKey): number {
  return Object.values(data.months)
    .filter((m) => m.key <= current)
    .reduce((sum, m) => sum + monthTotals(m).remaining, 0);
}

export interface YearSummary {
  year: number;
  months: (MonthTotals & { key: MonthKey; exists: boolean })[];
  totals: MonthTotals;
  spentByCategory: CategoryTotal[];
  incomeByCategory: CategoryTotal[];
}

export function yearSummary(data: AppData, year: number): YearSummary {
  const months = monthsOfYear(year).map((key) => {
    const m = data.months[key];
    return { key, exists: m !== undefined, ...monthTotals(m) };
  });
  const totals = months.reduce<MonthTotals>(
    (acc, m) => ({
      income: acc.income + m.income,
      spent: acc.spent + m.spent,
      remaining: acc.remaining + m.remaining,
      target: acc.target + m.target,
      spendable: acc.spendable + m.spendable,
    }),
    { income: 0, spent: 0, remaining: 0, target: 0, spendable: 0 },
  );
  const sumByCategory = (kind: EntryKind): CategoryTotal[] => {
    const acc = new Map<CategoryTotal['categoryId'], number>();
    for (const key of monthsOfYear(year)) {
      for (const { categoryId, amount } of totalsByCategory(data.months[key], kind)) {
        acc.set(categoryId, (acc.get(categoryId) ?? 0) + amount);
      }
    }
    return [...acc.entries()].map(([categoryId, amount]) => ({ categoryId, amount })).sort((a, b) => b.amount - a.amount);
  };
  return { year, months, totals, spentByCategory: sumByCategory('expense'), incomeByCategory: sumByCategory('income') };
}

export function yearsWithData(data: AppData): number[] {
  const years = new Set(Object.keys(data.months).map(yearOf));
  return [...years].sort((a, b) => b - a);
}
