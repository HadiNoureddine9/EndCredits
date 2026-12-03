import { StyleSheet, View } from 'react-native';

import { Radius, Size } from '@/constants/theme';
import { categoryById } from '@/domain/categories';
import type { CategoryTotal } from '@/domain/month';
import { useTheme } from '@/hooks/use-theme';
import { useStore } from '@/store/use-store';

type Props = {
  /** Spent per category, largest first. */
  rows: CategoryTotal[];
  /** What was not spent: the remainder of the strip in `line`. Ignored when at or below zero. */
  remaining: number;
};

/** A 5px bar of category colours proportional to spend. Free entries are `fg3`. */
export function CategoryStrip({ rows, remaining }: Props) {
  const theme = useTheme();
  const categories = useStore((s) => s.data.categories);
  const parts = rows.filter((r) => r.amount > 0).map((r) => ({ key: String(r.categoryId), flex: r.amount, color: categoryById(categories, r.categoryId)?.color ?? theme.fg3 }));
  if (remaining > 0) parts.push({ key: 'remaining', flex: remaining, color: theme.line });
  if (parts.length === 0) parts.push({ key: 'empty', flex: 1, color: theme.line });
  return (
    <View style={styles.strip}>
      {parts.map((p) => (
        <View key={p.key} style={{ flex: p.flex, backgroundColor: p.color }} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: { flexDirection: 'row', height: Size.strip, borderRadius: Radius.strip, overflow: 'hidden', gap: Size.stripGap },
});
