import type { Category, CategoryId, EntryKind } from './types';

/** Curated MaterialCommunityIcons names the user can pick from. Keep it short; a wall of icons is worse than none. */
export const CATEGORY_ICONS: readonly string[] = [
  'silverware-fork-knife', 'cart', 'coffee', 'glass-cocktail',
  'car', 'bus', 'airplane',
  'home', 'lightning-bolt', 'water', 'wifi', 'cellphone',
  'heart-pulse', 'pill', 'dumbbell',
  'movie', 'gamepad-variant', 'music', 'beach',
  'shopping', 'tshirt-crew', 'gift',
  'school', 'book-open-variant', 'paw', 'baby-carriage',
  'cash', 'briefcase', 'laptop', 'chart-line', 'hand-coin', 'bank', 'piggy-bank',
  'tools', 'palette', 'star', 'tag',
];

/**
 * No gray (reads as disabled), no blue (DESIGN.md forbids it), and nothing close to the accent amber,
 * the income green or the overspend red, so category colors never impersonate a semantic color.
 */
export const CATEGORY_COLORS: readonly string[] = [
  '#8B5CF6', '#EC4899', '#14B8A6', '#84CC16', '#F97316', '#D946EF', '#A16207', '#E11D48', '#A855F7', '#94A3B8',
];

export const DEFAULT_ICON = 'tag';

/** Pick the least-used color so new categories stay distinguishable. */
export function nextColor(existing: readonly Category[]): string {
  const counts = CATEGORY_COLORS.map((c) => existing.filter((e) => e.color === c).length);
  return CATEGORY_COLORS[counts.indexOf(Math.min(...counts))];
}

export function nextSortOrder(existing: readonly Category[]): number {
  return existing.reduce((max, c) => Math.max(max, c.sortOrder), -1) + 1;
}

/** Starting set. Ids are stable words so older data that used them keeps pointing at the right category. */
export function defaultCategories(): Category[] {
  const expense: [CategoryId, string, string][] = [
    ['food', 'Food', 'silverware-fork-knife'],
    ['coffee', 'Coffee shop', 'coffee'],
    ['transport', 'Transport', 'car'],
    ['home', 'Home', 'home'],
    ['health', 'Health', 'heart-pulse'],
    ['fun', 'Fun', 'movie'],
    ['shopping', 'Shopping', 'shopping'],
    ['other', 'Other', 'tag'],
  ];
  const income: [CategoryId, string, string][] = [
    ['salary', 'Salary', 'briefcase'],
    ['freelance', 'Freelance', 'laptop'],
  ];
  const all: Category[] = [];
  const add = (kind: EntryKind, rows: [CategoryId, string, string][]) =>
    rows.forEach(([id, name, icon]) =>
      all.push({ id, kind, name, icon, color: CATEGORY_COLORS[all.length % CATEGORY_COLORS.length], sortOrder: all.length }),
    );
  add('expense', expense);
  add('income', income);
  return all;
}

export function categoriesOf(categories: readonly Category[], kind: EntryKind): Category[] {
  return categories.filter((c) => c.kind === kind).sort((a, b) => a.sortOrder - b.sortOrder);
}

export function categoryById(categories: readonly Category[], id: CategoryId | null): Category | undefined {
  return id === null ? undefined : categories.find((c) => c.id === id);
}
