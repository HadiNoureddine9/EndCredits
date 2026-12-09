import { Fit } from '@/constants/theme';
import { dateLabel, firstDayOf, monthOf } from '@/domain/dates';
import type { Category, Entry, EntryKind } from '@/domain/types';

import { CategoryIcon } from './category-icon';
import { MoneyText } from './money-text';
import { Row } from './row';

/** The verb for when a recurring Entry landed: income is received, an expense is paid. */
export const landedVerb: Record<EntryKind, string> = { income: 'Received', expense: 'Paid' };

/** A recurring Entry still on the 1st has not been given a day of its own this Month. */
export function onDefaultDay(entry: Pick<Entry, 'date'>): boolean {
  return entry.date === firstDayOf(monthOf(entry.date));
}

function whenText(entry: Entry): string {
  if (entry.source !== 'recurring') return dateLabel(entry.date);
  return onDefaultDay(entry) ? 'Every month' : `${landedVerb[entry.kind]} ${dateLabel(entry.date)}`;
}

/** One Entry as a row: category circle, label, "Category · Oct 12" (or "Every month", "Received Dec 8"), its note, the amount. */
export function EntryRow({ entry, category, onPress }: { entry: Entry; category: Category | undefined; onPress: () => void }) {
  const when = whenText(entry);
  return (
    <Row
      leading={<CategoryIcon category={category} />}
      title={entry.label}
      subtitle={category ? `${category.name} · ${when}` : when}
      detail={entry.note}
      right={<MoneyText amount={entry.amountMinor} tone={entry.kind === 'income' ? 'income' : 'neutral'} shrink={Fit.row} />}
      onPress={onPress}
    />
  );
}
