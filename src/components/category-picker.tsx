import { Size } from '@/constants/theme';
import { categoriesOf } from '@/domain/categories';
import type { CategoryId, EntryKind } from '@/domain/types';
import { useStore } from '@/store/use-store';

import { CategoryIcon } from './category-icon';
import { Chips } from './chips';

type Props = { kind: EntryKind; value: CategoryId | null; onChange: (id: CategoryId | null) => void };

/** Chips for the categories of one kind, "Free" first, each with its circle icon. */
export function CategoryPicker({ kind, value, onChange }: Props) {
  const categories = useStore((s) => s.data.categories);
  const options = [
    { value: null, label: 'Free', leading: (selected: boolean) => <CategoryIcon category={undefined} size={Size.chipCircle} selected={selected} /> },
    ...categoriesOf(categories, kind).map((c) => ({
      value: c.id,
      label: c.name,
      leading: (selected: boolean) => <CategoryIcon category={c} size={Size.chipCircle} selected={selected} />,
    })),
  ];
  return <Chips<CategoryId | null> label="Category" options={options} value={value} onChange={onChange} />;
}
