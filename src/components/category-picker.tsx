import { useState } from 'react';

import { Size } from '@/constants/theme';
import { categoriesOf } from '@/domain/categories';
import type { CategoryId, EntryKind } from '@/domain/types';
import { useStore } from '@/store/use-store';

import { CategoryIcon } from './category-icon';
import { Chips } from './chips';

type Props = {
  kind: EntryKind;
  value: CategoryId | null;
  onChange: (id: CategoryId | null) => void;
  /** When given, a final "+ New" chip calls it instead of selecting. */
  onNew?: () => void;
};

/** Sentinel for the "+ New" chip; never a stored id. */
const NEW = '+new';

/** Chips for the categories of one kind, "Free" first, each with its circle icon, "+ New" last. */
export function CategoryPicker({ kind, value, onChange, onNew }: Props) {
  const categories = useStore((s) => s.data.categories);
  const options = [
    { value: null, label: 'Free', leading: (selected: boolean) => <CategoryIcon category={undefined} size={Size.chipCircle} selected={selected} /> },
    ...categoriesOf(categories, kind).map((c) => ({
      value: c.id,
      label: c.name,
      leading: (selected: boolean) => <CategoryIcon category={c} size={Size.chipCircle} selected={selected} />,
    })),
    ...(onNew ? [{ value: NEW, label: '+ New' }] : []),
  ];
  return <Chips<CategoryId | null> label="Category" options={options} value={value} onChange={(id) => (id === NEW ? onNew?.() : onChange(id))} />;
}

/**
 * Category state for a form with a label: while the user has not picked a chip, a label that exactly
 * matches a Category name of this kind (case-insensitive) selects it, and un-matching restores `initial`.
 */
export function useLabelCategory(kind: EntryKind, initial: CategoryId | null) {
  const categories = useStore((s) => s.data.categories);
  const [categoryId, setCategoryId] = useState<CategoryId | null>(initial);
  const [picked, setPicked] = useState(false);
  const [matched, setMatched] = useState(false);

  function pick(id: CategoryId | null) {
    setPicked(true);
    setMatched(false);
    setCategoryId(id);
  }

  function matchLabel(label: string) {
    if (picked) return;
    const needle = label.trim().toLowerCase();
    const hit = needle ? categoriesOf(categories, kind).find((c) => c.name.toLowerCase() === needle) : undefined;
    if (hit) {
      setCategoryId(hit.id);
      setMatched(true);
    } else if (matched) {
      setCategoryId(initial);
      setMatched(false);
    }
  }

  return { categoryId, pick, matchLabel };
}
