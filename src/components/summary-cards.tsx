import { Pressable, StyleSheet, View } from 'react-native';

import { Fit, Opacity, Radius, Size, Space } from '@/constants/theme';
import type { CategoryTotal } from '@/domain/month';
import type { EntryKind } from '@/domain/types';
import { useFormatMoney } from '@/hooks/use-format-money';
import { useTheme } from '@/hooks/use-theme';

import { CategoryStrip } from './category-strip';
import { MoneyText } from './money-text';
import { ThemedText } from './themed-text';

export type Summary = { kind: EntryKind; total: number; count: number; byCategory: CategoryTotal[] };

/** "1 entry" / "4 entries". */
export function entryCount(n: number): string {
  return `${n} ${n === 1 ? 'entry' : 'entries'}`;
}

export const kindCaption: Record<EntryKind, string> = { income: 'In', expense: 'Out' };

type Props = { income: Summary; expense: Summary; onPress: (kind: EntryKind) => void };

/** In and Out side by side: caption, the total in `num` at 28, how many entries, the category strip. Tapping one opens its Entries sheet. */
export function SummaryCards({ income, expense, onPress }: Props) {
  return (
    <View style={styles.row}>
      <SummaryCard summary={income} onPress={() => onPress('income')} />
      <SummaryCard summary={expense} onPress={() => onPress('expense')} />
    </View>
  );
}

function SummaryCard({ summary, onPress }: { summary: Summary; onPress: () => void }) {
  const theme = useTheme();
  const format = useFormatMoney();
  const caption = kindCaption[summary.kind];
  const count = entryCount(summary.count);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${caption}, ${format(summary.total)}, ${count}`}
      accessibilityHint="Opens the list"
      onPress={onPress}
      style={({ pressed }) => [styles.card, { backgroundColor: theme.panel, borderColor: theme.line }, pressed && styles.pressed]}>
      <ThemedText type="caps" color="fg2" numberOfLines={1}>
        {caption}
      </ThemedText>
      <MoneyText amount={summary.total} tone={summary.kind === 'income' ? 'income' : 'neutral'} type="summaryNum" fit={Fit.stat} whole style={styles.total} />
      <ThemedText type="small" color="fg2" numberOfLines={1}>
        {count}
      </ThemedText>
      <View style={styles.strip}>
        <CategoryStrip rows={summary.byCategory} remaining={0} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: Space.strip, paddingHorizontal: Space.gutter },
  card: { flex: 1, minWidth: 0, padding: Space.card, borderRadius: Radius.control, borderWidth: Size.hairline },
  total: { marginTop: Space.xs },
  strip: { marginTop: Space.md },
  pressed: { opacity: Opacity.pressed },
});
