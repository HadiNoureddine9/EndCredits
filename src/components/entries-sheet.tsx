import { Fit } from '@/constants/theme';
import { categoryById } from '@/domain/categories';
import type { Entry, EntryKind } from '@/domain/types';
import { useStore } from '@/store/use-store';

import { EntryRow } from './entry-row';
import { MoneyText } from './money-text';
import { Section } from './section';
import { Sheet } from './sheet';
import { entryCount, kindCaption } from './summary-cards';

type Props = {
  kind: EntryKind;
  /** Newest first (see `sortEntries`). */
  entries: Entry[];
  total: number;
  onEdit: (entry: Entry) => void;
  onClose: () => void;
};

/** Every Entry of one kind in a Month, newest first. Tapping a row edits it. */
export function EntriesSheet({ kind, entries, total, onEdit, onClose }: Props) {
  const categories = useStore((s) => s.data.categories);
  const empty = kind === 'expense' ? 'Nothing spent yet. Tap "Add expense" on the month.' : 'Nothing in yet. Tap "Add income" on the month.';
  return (
    <Sheet visible title={kindCaption[kind]} onClose={onClose}>
      <Section label={entryCount(entries.length)} total={<MoneyText amount={total} type="caps" color="fg3" shrink={Fit.row} />} empty={empty}>
        {entries.map((e) => (
          <EntryRow key={e.id} entry={e} category={categoryById(categories, e.categoryId)} onPress={() => onEdit(e)} />
        ))}
      </Section>
    </Sheet>
  );
}
