import { StyleSheet, View } from 'react-native';

import { Fit, Radius, Size, Space } from '@/constants/theme';
import { categoryById } from '@/domain/categories';
import type { CategoryTotal } from '@/domain/month';
import { useTheme } from '@/hooks/use-theme';
import { useStore } from '@/store/use-store';

import { CategoryIcon } from './category-icon';
import { MoneyText } from './money-text';
import { ThemedText } from './themed-text';

type Props = { rows: CategoryTotal[] };

/** Circle, name and amount on one line, a 5px bar under it on `line` in the category colour. Largest first. */
export function CategoryBars({ rows }: Props) {
  const theme = useTheme();
  const categories = useStore((s) => s.data.categories);
  const max = rows[0]?.amount ?? 0;
  if (rows.length === 0) return null;
  return (
    <View style={styles.list}>
      {rows.map((r) => {
        const cat = categoryById(categories, r.categoryId);
        return (
          <View key={String(r.categoryId)} style={styles.item}>
            <View style={styles.line}>
              <CategoryIcon category={cat} />
              <ThemedText color={cat ? 'fg' : 'fg2'} style={styles.name} numberOfLines={1}>
                {cat ? cat.name : 'Free'}
              </ThemedText>
              <MoneyText amount={r.amount} shrink={Fit.row} />
            </View>
            <View style={[styles.track, { backgroundColor: theme.line }]}>
              <View style={[styles.bar, { width: `${max ? (r.amount / max) * 100 : 0}%`, backgroundColor: cat ? cat.color : theme.fg3 }]} />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: Space.lg, paddingTop: Space.sm },
  item: { gap: Space.sm },
  line: { flexDirection: 'row', alignItems: 'center', gap: Space.md },
  name: { flex: 1 },
  track: { height: Size.strip, borderRadius: Radius.strip, overflow: 'hidden' },
  bar: { height: Size.strip, borderRadius: Radius.strip },
});
