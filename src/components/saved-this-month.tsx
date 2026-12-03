import type { MonthTotals } from '@/domain/month';

import { MoneyText } from './money-text';
import { ThemedText } from './themed-text';

/**
 * One `small` line under "Saved so far" about the Live Month: what it has kept, and how that sits against its target.
 * Amounts are whole units, like the number above.
 */
export function SavedThisMonth({ totals }: { totals: MonthTotals }) {
  const { remaining, spendable, target } = totals;
  const kept = <MoneyText amount={remaining} type="small" color="fg2" whole />;
  if (target === 0) {
    return (
      <ThemedText type="small" color="fg2">
        {kept} kept this month
      </ThemedText>
    );
  }
  const goal = <MoneyText amount={target} type="small" color="fg2" whole />;
  return (
    <ThemedText type="small" color="fg2">
      {kept} kept · <MoneyText amount={Math.abs(spendable)} type="small" color="fg2" whole />{' '}
      {spendable >= 0 ? <>above the {goal} target</> : <>to go for the {goal} target</>}
    </ThemedText>
  );
}
