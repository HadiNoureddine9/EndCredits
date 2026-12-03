import { useMemo } from 'react';

import { currentMonth, monthLabel, monthsOfYear } from '@/domain/dates';
import { monthTotals, totalsByCategory, type CategoryTotal, type MonthTotals } from '@/domain/month';
import type { EntryKind } from '@/domain/types';
import { useStore } from '@/store/use-store';

import { CategoryBars } from './category-bars';
import { monthName } from './month-hero';
import { Section } from './section';
import { Sheet } from './sheet';
import { Stats } from './stats';
import { ThemedText } from './themed-text';

/**
 * One year: In, Out and Left over across its finished Months, then spending by category. The live Month is left
 * out and the subtitle says so, so "Left over" here agrees with "Saved so far" on the landing.
 */
export function YearSheet({ year, onClose }: { year: number; onClose: () => void }) {
  const months = useStore((s) => s.data.months);
  const current = currentMonth();
  const { finished, totals, spentByCategory, incomeByCategory } = useMemo(() => {
    const done = monthsOfYear(year).filter((key) => key < current && months[key] !== undefined);
    const sum = (kind: EntryKind): CategoryTotal[] => {
      const acc = new Map<CategoryTotal['categoryId'], number>();
      for (const key of done) {
        for (const { categoryId, amount } of totalsByCategory(months[key], kind)) acc.set(categoryId, (acc.get(categoryId) ?? 0) + amount);
      }
      return [...acc.entries()].map(([categoryId, amount]) => ({ categoryId, amount })).sort((a, b) => b.amount - a.amount);
    };
    return {
      finished: done.length,
      totals: done.reduce<MonthTotals>(
        (acc, key) => {
          const t = monthTotals(months[key]);
          return {
            income: acc.income + t.income,
            spent: acc.spent + t.spent,
            remaining: acc.remaining + t.remaining,
            target: acc.target + t.target,
            spendable: acc.spendable + t.spendable,
          };
        },
        { income: 0, spent: 0, remaining: 0, target: 0, spendable: 0 },
      ),
      spentByCategory: sum('expense'),
      incomeByCategory: sum('income'),
    };
  }, [months, year, current]);
  const live = monthsOfYear(year).includes(current) && months[current] !== undefined;
  const count = `${finished} finished ${finished === 1 ? 'Month' : 'Months'}${live ? ` · ${monthName(current)} not counted` : ''}`;

  return (
    <Sheet visible title={String(year)} onClose={onClose}>
      <ThemedText type="small" color="fg2" accessibilityLabel={live ? `${finished} finished Months. ${monthLabel(current)} is still in progress and not counted.` : undefined}>
        {count}
      </ThemedText>
      <Stats
        items={[
          { label: 'In', amount: totals.income, tone: 'income' },
          { label: 'Out', amount: totals.spent },
          { label: totals.remaining < 0 ? 'Overspent' : 'Left over', amount: totals.remaining },
        ]}
      />
      <Section label="Spending by category" empty={finished === 0 ? 'No finished Month yet.' : 'Nothing spent.'}>
        {spentByCategory.length > 0 ? <CategoryBars rows={spentByCategory} /> : null}
      </Section>
      {incomeByCategory.length > 1 && (
        <Section label="In by category">
          <CategoryBars rows={incomeByCategory} />
        </Section>
      )}
    </Sheet>
  );
}
