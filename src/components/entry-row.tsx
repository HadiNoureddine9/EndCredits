import { Fit } from '@/constants/theme';
import { dateLabel } from '@/domain/dates';
import type { Category, Entry } from '@/domain/types';

import { CategoryIcon } from './category-icon';
import { MoneyText } from './money-text';
import { Row } from './row';

/** One Entry as a row: category circle, label, "Category · Oct 12" (or "every month"), the amount. */
export function EntryRow({ entry, category, onPress }: { entry: Entry; category: Category | undefined; onPress: () => void }) {
  const when = entry.source === 'recurring' ? 'every month' : dateLabel(entry.date);
  return (
    <Row
      leading={<CategoryIcon category={category} />}
      title={entry.label}
      subtitle={category ? `${category.name} · ${when}` : when}
      right={<MoneyText amount={entry.amountMinor} tone={entry.kind === 'income' ? 'income' : 'neutral'} shrink={Fit.row} />}
      onPress={onPress}
    />
  );
}
