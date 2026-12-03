import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { Motion, Space } from '@/constants/theme';
import { dateLabel, daysInMonth } from '@/domain/dates';
import type { MonthTotals } from '@/domain/month';
import type { MonthKey } from '@/domain/types';
import { useFormatMoney } from '@/hooks/use-format-money';

import { BackLink } from './back-link';
import { BigNumber } from './big-number';
import { DayRuler } from './day-ruler';
import { Glow } from './glow';
import { allowanceLine, monthName } from './poster';
import { Stats } from './stats';
import { StatusLine } from './status-line';
import { ThemedText } from './themed-text';

type Props = {
  month: MonthKey;
  totals: MonthTotals;
  /** Width inside the gutters, for the number to fit. */
  width: number;
  onBack: () => void;
} & ({ live: true; today: number; allowance: number; saved: number } | { live?: false });

/**
 * The top of a month: back link and status line, the name with its year small and upright, the
 * tag, the number with the glow, the allowance, the day ruler with its labels, and three stats.
 * A finished month has no allowance, a fully lit ruler and no Saved stat.
 */
export function MonthHero(props: Props) {
  const { month, totals, width, onBack } = props;
  const format = useFormatMoney();
  const live = props.live === true;
  const over = totals.remaining < 0;
  const days = daysInMonth(month);
  const year = month.slice(0, 4);
  const [fade] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: Motion.fade, useNativeDriver: true }).start();
  }, [fade]);
  const line = live ? allowanceLine((n) => format(n), props.allowance, days - props.today + 1, 'hero') : null;

  return (
    <View style={styles.hero}>
      <Glow kind="hero" left="50%" top="0%" />
      <View style={styles.nav}>
        <BackLink label="Months" onPress={onBack} />
        {live && <StatusLine day={props.today} days={days} />}
      </View>
      <ThemedText type="displayHero" style={styles.name}>
        {monthName(month)}{' '}
        <ThemedText type="displayHero" color="fg3" style={styles.year}>
          {year}
        </ThemedText>
      </ThemedText>
      <ThemedText type="caps" color={over ? 'over' : 'fg2'} style={styles.tag}>
        {over ? 'Overspent' : live ? 'Remaining' : 'Left over'}
      </ThemedText>
      <Animated.View style={[styles.big, { opacity: fade }]}>
        <BigNumber amount={totals.remaining} size="hero" width={width} glow />
      </Animated.View>
      {line && (
        <ThemedText color="fg2" style={styles.sub}>
          <ThemedText type="bodyStrong" color="fg">
            {line.strong}
          </ThemedText>
          {line.rest}
        </ThemedText>
      )}
      <View style={styles.ruler}>
        <DayRuler days={days} today={live ? props.today : null} hero />
      </View>
      <View style={styles.days}>
        <ThemedText type="rulerCaps" color="fg3">
          {dateLabel(`${month}-01`)}
        </ThemedText>
        {live && (
          <ThemedText type="rulerCaps" color="fg3">
            Today
          </ThemedText>
        )}
        <ThemedText type="rulerCaps" color="fg3">
          {dateLabel(`${month}-${days}`)}
        </ThemedText>
      </View>
      <View style={styles.stats}>
        <Stats
          items={[
            { label: 'In', amount: totals.income, tone: 'income' },
            { label: 'Out', amount: totals.spent },
            ...(live ? [{ label: 'Saved', amount: props.saved }] : []),
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { paddingTop: Space.poster, paddingHorizontal: Space.gutter, paddingBottom: Space.sheet, overflow: 'hidden' },
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Space.lg },
  name: { marginTop: Space.posterGutter },
  year: { fontStyle: 'normal', fontSize: 26, lineHeight: 44 },
  tag: { marginTop: Space.poster, letterSpacing: 1.5 },
  big: { marginTop: Space.unit + 2 },
  sub: { marginTop: Space.strip },
  ruler: { marginTop: Space.poster },
  days: { flexDirection: 'row', justifyContent: 'space-between', marginTop: Space.unit + 2 },
  stats: { marginTop: Space.poster },
});
