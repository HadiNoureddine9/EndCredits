import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Derived, Fit, Opacity, Radius, Size, Space } from '@/constants/theme';
import { categoryById } from '@/domain/categories';
import { monthLabel } from '@/domain/dates';
import type { CategoryTotal, MonthTotals } from '@/domain/month';
import type { MonthKey } from '@/domain/types';
import { useFormatMoney } from '@/hooks/use-format-money';
import { useTheme } from '@/hooks/use-theme';
import { useStore } from '@/store/use-store';

import { BigNumber } from './big-number';
import { CategoryStrip } from './category-strip';
import { wholeUnits } from './money-text';
import { monthName } from './month-hero';
import { ThemedText } from './themed-text';

type Props = {
  month: MonthKey;
  totals: MonthTotals;
  byCategory: CategoryTotal[];
  /** Width inside the poster, for the number to fit. */
  width: number;
  onPress: () => void;
};

/**
 * A finished Month as a film poster: name, "Left over" or "Overspent", the number, "Target was" when a target
 * existed (`in` when met, `over` when missed), the category strip and the meta line.
 */
export function Poster({ month, totals, byCategory, width, onPress }: Props) {
  const theme = useTheme();
  const format = useFormatMoney();
  const categories = useStore((s) => s.data.categories);
  const [hover, setHover] = useState(false);
  const over = totals.remaining < 0;
  const tag = over ? 'Overspent' : 'Left over';
  const hasTarget = totals.target > 0;
  const met = totals.remaining >= totals.target;
  const top = byCategory.slice(0, 3).map((r) => categoryById(categories, r.categoryId)?.name ?? 'Free');
  const short = (n: number) => wholeUnits(format(n, { compact: format(n).length > Fit.meta }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${monthLabel(month)}, ${tag} ${format(totals.remaining)}${hasTarget ? `, target ${met ? 'met' : 'missed'}` : ''}`}
      onPress={onPress}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      style={({ pressed }) => [styles.poster, { backgroundColor: theme.panel, borderColor: hover ? Derived.hoverLine : theme.line }, hover && styles.lift, pressed && styles.pressed]}>
      <ThemedText type="displayDone">{monthName(month)}</ThemedText>
      <ThemedText type="caps" color={over ? 'over' : 'fg2'} style={styles.tag}>
        {tag}
      </ThemedText>
      <View style={styles.big}>
        <BigNumber amount={totals.remaining} size="done" width={width} />
      </View>
      {hasTarget && (
        <ThemedText type="small" color={met ? 'in' : 'over'} style={styles.target} numberOfLines={1}>
          Target was {wholeUnits(format(totals.target))}
        </ThemedText>
      )}
      <View style={styles.strip}>
        <CategoryStrip rows={byCategory} remaining={totals.remaining} />
      </View>
      <View style={styles.meta}>
        <ThemedText type="small" color="fg2" numberOfLines={1}>
          In{' '}
          <ThemedText type="smallStrong" color="fg">
            {short(totals.income)}
          </ThemedText>
        </ThemedText>
        <ThemedText type="small" color="fg2" numberOfLines={1}>
          Out{' '}
          <ThemedText type="smallStrong" color="fg">
            {short(totals.spent)}
          </ThemedText>
        </ThemedText>
        {top.length > 0 && (
          <ThemedText type="small" color="fg2" numberOfLines={1} style={styles.top}>
            {top.join(' · ')}
          </ThemedText>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  poster: {
    borderRadius: Radius.poster,
    borderWidth: Size.hairline,
    paddingTop: Space.poster,
    paddingHorizontal: Space.poster,
    paddingBottom: Space.poster - Space.unit / 2,
    overflow: 'hidden',
  },
  lift: { transform: [{ translateY: -2 }] },
  pressed: { opacity: Opacity.pressed },
  tag: { marginTop: Space.sm },
  big: { marginTop: Space.strip },
  target: { marginTop: Space.xs },
  strip: { marginTop: Space.posterGutter },
  meta: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', columnGap: Space.md, marginTop: Space.strip },
  top: { flexShrink: 1 },
});
