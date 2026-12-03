import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Derived, Fit, Opacity, Radius, Size, Space } from '@/constants/theme';
import { categoryById } from '@/domain/categories';
import { daysInMonth, monthLabel } from '@/domain/dates';
import type { CategoryTotal, MonthTotals } from '@/domain/month';
import type { MonthKey } from '@/domain/types';
import { useFormatMoney } from '@/hooks/use-format-money';
import { useTheme } from '@/hooks/use-theme';
import { useStore } from '@/store/use-store';

import { BigNumber } from './big-number';
import { wholeUnits } from './money-text';
import { CategoryStrip } from './category-strip';
import { DayRuler } from './day-ruler';
import { Glow } from './glow';
import { ThemedText } from './themed-text';

type Props = {
  month: MonthKey;
  totals: MonthTotals;
  byCategory: CategoryTotal[];
  /** Width inside the poster, for the number to fit. */
  width: number;
  onPress: () => void;
} & (
  | { live: true; today: number; allowance: number; unlit?: false }
  | { live: true; today: number; unlit: true }
  | { live?: false }
);

/** "November" from "November 2026". */
export function monthName(month: MonthKey): string {
  return monthLabel(month).replace(/ \d+$/, '');
}

/** "$83.77 a day for 20 more days", the amount in `fg`. */
export function allowanceLine(format: (n: number) => string, allowance: number, daysLeft: number, scene: 'poster' | 'hero') {
  const span = daysLeft === 1 ? 'for today' : scene === 'poster' ? `for ${daysLeft} more days` : `for the next ${daysLeft} days`;
  if (allowance <= 0) return { strong: 'Nothing left', rest: ` ${span}` };
  return { strong: format(allowance), rest: ` a day ${span}` };
}

/**
 * One month as a film poster. Live: name at 40, Remaining at 76 with the glow, the allowance, the
 * day ruler, the category strip and the meta line. Finished: shorter, "Left over" or "Overspent".
 */
export function Poster(props: Props) {
  const { month, totals, byCategory, width, onPress } = props;
  const theme = useTheme();
  const format = useFormatMoney();
  const categories = useStore((s) => s.data.categories);
  const [hover, setHover] = useState(false);
  const live = props.live === true;
  const unlit = live && props.unlit === true;
  const over = totals.remaining < 0;
  const days = daysInMonth(month);
  const tag = unlit ? 'Nothing set up yet' : over ? 'Overspent' : live ? 'Remaining' : 'Left over';
  const top = byCategory.slice(0, 3).map((r) => categoryById(categories, r.categoryId)?.name ?? 'Free');
  const short = (n: number) => wholeUnits(format(n, { compact: format(n).length > Fit.meta }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={unlit ? 'Set up this month' : `${monthLabel(month)}, ${tag} ${format(totals.remaining)}`}
      onPress={onPress}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      style={({ pressed }) => [
        styles.poster,
        { backgroundColor: theme.panel, borderColor: hover ? Derived.hoverLine : theme.line },
        hover && styles.lift,
        live && styles.live,
        pressed && styles.pressed,
      ]}>
      {live && !unlit && <Glow kind="poster" left="20%" top="0%" />}
      <ThemedText type={live ? 'displayLive' : 'displayDone'}>{monthName(month)}</ThemedText>
      <ThemedText type="caps" color={over && !unlit ? 'over' : 'fg2'} style={styles.tag}>
        {tag}
      </ThemedText>

      {unlit ? (
        <>
          <ThemedText type="displayDone" style={styles.big}>
            Set up this month
          </ThemedText>
          <ThemedText type="posterSub" color="fg2" style={styles.sub}>
            Tell the app what comes in and goes out every month.
          </ThemedText>
          <View style={styles.ruler}>
            <DayRuler days={days} today={0} />
          </View>
        </>
      ) : (
        <>
          <View style={styles.big}>
            <BigNumber amount={totals.remaining} size={live ? 'live' : 'done'} width={width} glow={live} />
          </View>
          {live && 'allowance' in props && <Allowance allowance={props.allowance} daysLeft={days - props.today + 1} />}
          {live && (
            <View style={styles.ruler}>
              <DayRuler days={days} today={props.today} />
            </View>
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
        </>
      )}
    </Pressable>
  );
}

function Allowance({ allowance, daysLeft }: { allowance: number; daysLeft: number }) {
  const format = useFormatMoney();
  const line = allowanceLine((n) => format(n), allowance, daysLeft, 'poster');
  return (
    <ThemedText type="posterSub" color="fg2" style={styles.sub}>
      <ThemedText type="posterSubStrong" color="fg">
        {line.strong}
      </ThemedText>
      {line.rest}
    </ThemedText>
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
  live: { paddingBottom: Space.poster + Space.unit / 2 },
  lift: { transform: [{ translateY: -2 }] },
  pressed: { opacity: Opacity.pressed },
  tag: { marginTop: Space.sm },
  big: { marginTop: Space.strip },
  sub: { marginTop: Space.sm },
  ruler: { marginTop: Space.lg },
  strip: { marginTop: Space.posterGutter },
  meta: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', columnGap: Space.md, marginTop: Space.strip },
  top: { flexShrink: 1 },
});
