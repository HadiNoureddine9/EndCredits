import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';

import { Motion, Space } from '@/constants/theme';
import { dateLabel, daysInMonth, monthLabel } from '@/domain/dates';
import type { MonthTotals } from '@/domain/month';
import type { MonthKey } from '@/domain/types';
import { useFormatMoney } from '@/hooks/use-format-money';

import { BigNumber } from './big-number';
import { Button } from './button';
import { DayRuler } from './day-ruler';
import { Glow } from './glow';
import { wholeUnits } from './money-text';
import { StatusLine } from './status-line';
import { ThemedText } from './themed-text';

type Props = {
  month: MonthKey;
  totals: MonthTotals;
  /** Width inside the gutters, for the number to fit. */
  width: number;
  /** Left of the top row: the Months button on Home, the back link on a finished Month. */
  left: ReactNode;
  /** Right of the top row: the gear. */
  right?: ReactNode;
} & (
  | { live: true; today: number; allowance: number; unlit?: false }
  /** First run: nothing set up yet. The hero reads "Set up this month" with one button. */
  | { live: true; today: number; unlit: true; onSetup: () => void }
  | { live?: false }
);

/** "November" from "November 2026". */
export function monthName(month: MonthKey): string {
  return monthLabel(month).replace(/ \d+$/, '');
}

/** "$83.77 a day for 20 more days", the amount in `fg`. */
export function allowanceLine(format: (n: number) => string, allowance: number, daysLeft: number) {
  const span = daysLeft === 1 ? 'for today' : `for ${daysLeft} more days`;
  if (allowance <= 0) return { strong: 'Nothing left', rest: ` ${span}` };
  return { strong: format(allowance), rest: ` a day ${span}` };
}

/**
 * The top of a Month. Live: the status line, the name, caption "Spendable", the number with the glow, the allowance,
 * the "Keeping aside" line and the day ruler lit to today. Finished: "Left over" or "Overspent", Remaining, the
 * "Target was" line, no allowance, the ruler fully lit.
 */
export function MonthHero(props: Props) {
  const { month, totals, width, left, right } = props;
  const format = useFormatMoney();
  const live = props.live === true;
  const unlit = live && props.unlit === true;
  const days = daysInMonth(month);
  const year = month.slice(0, 4);
  const [fade] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: Motion.fade, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [fade]);

  const amount = live ? totals.spendable : totals.remaining;
  const over = totals.remaining < 0;
  const tag = unlit ? 'Nothing set up yet' : over ? 'Overspent' : live ? 'Spendable' : 'Left over';
  const hasTarget = totals.target > 0;
  const met = totals.remaining >= totals.target;
  const allowance = live && !unlit ? allowanceLine(format, props.allowance, days - props.today + 1) : null;
  const whole = (n: number) => wholeUnits(format(n));

  return (
    <View style={styles.hero}>
      {!unlit && <Glow kind="hero" left="50%" top="0%" />}
      <View style={styles.nav}>
        {left}
        {live && <StatusLine day={props.today} days={days} allowance={unlit || props.allowance <= 0 ? undefined : whole(props.allowance)} />}
        {right}
      </View>
      <ThemedText type="displayHero" style={styles.name} numberOfLines={1}>
        {monthName(month)}
        {!live && (
          <>
            {' '}
            <ThemedText type="displayHero" color="fg3" style={styles.year}>
              {year}
            </ThemedText>
          </>
        )}
      </ThemedText>
      <ThemedText type="caps" color={over && !unlit ? 'over' : 'fg2'} style={styles.tag}>
        {tag}
      </ThemedText>

      {unlit ? (
        <>
          <ThemedText type="displayHero" style={styles.setupTitle}>
            Set up this month
          </ThemedText>
          <ThemedText color="fg2" style={styles.sub}>
            Tell the app what comes in and goes out every month, and it will tell you what you can spend.
          </ThemedText>
          <View style={styles.setup}>
            <Button title="Set up" onPress={props.onSetup} />
          </View>
        </>
      ) : (
        <>
          <Animated.View style={[styles.big, { opacity: fade }]}>
            <BigNumber amount={amount} size="hero" width={width} glow />
          </Animated.View>
          {allowance && (
            <ThemedText color="fg2" style={styles.sub}>
              <ThemedText type="bodyStrong" color="fg">
                {allowance.strong}
              </ThemedText>
              {allowance.rest}
            </ThemedText>
          )}
          {hasTarget && live && (
            <ThemedText type="small" color="fg2" style={styles.keep} numberOfLines={1}>
              Keeping {whole(totals.target)} aside · {whole(totals.remaining)} left in total
            </ThemedText>
          )}
          {hasTarget && !live && (
            <ThemedText type="small" color={met ? 'in' : 'over'} style={styles.keep} numberOfLines={1}>
              Target was {whole(totals.target)}
            </ThemedText>
          )}
        </>
      )}

      <View style={styles.ruler}>
        <DayRuler days={days} today={unlit ? 0 : live ? props.today : null} hero />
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
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { paddingTop: Space.poster, paddingHorizontal: Space.gutter, paddingBottom: Space.poster, overflow: 'hidden' },
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Space.md },
  name: { marginTop: Space.posterGutter },
  year: { fontStyle: 'normal', fontSize: 26, lineHeight: 44 },
  tag: { marginTop: Space.lg, letterSpacing: 1.5 },
  big: { marginTop: Space.unit + 2 },
  setupTitle: { marginTop: Space.sm },
  setup: { marginTop: Space.lg },
  sub: { marginTop: Space.strip },
  keep: { marginTop: Space.xs },
  ruler: { marginTop: Space.lg },
  days: { flexDirection: 'row', justifyContent: 'space-between', marginTop: Space.unit + 2 },
});
