import { useFocusEffect, useRouter } from 'expo-router';
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { type ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';

import { EntryForm } from '@/components/entry-form';
import { Gear } from '@/components/gear';
import { wholeUnits } from '@/components/money-text';
import { Poster } from '@/components/poster';
import { RecurringSheet } from '@/components/recurring-sheet';
import { SavedLine } from '@/components/saved-line';
import { Screen } from '@/components/screen';
import { Slate } from '@/components/slate';
import { StatusLine } from '@/components/status-line';
import { YearMarker } from '@/components/year-marker';
import { YearSheet } from '@/components/year-sheet';
import { Fit, MaxColumnWidth, Size, Space } from '@/constants/theme';
import { currentMonth, daysInMonth, todayKey, yearOf } from '@/domain/dates';
import { closedMonths } from '@/domain/history';
import { dailyAllowance, monthTotals, spentByCategory } from '@/domain/month';
import type { EntryKind, MonthKey } from '@/domain/types';
import { useFormatMoney } from '@/hooks/use-format-money';
import { useStore } from '@/store/use-store';

/** Where the strip was scrolled to when a month was entered, so "Months" comes back to the same place. */
let stripOffset = 0;

/** The landing: the montage of months. */
export default function MonthsScreen() {
  const router = useRouter();
  const format = useFormatMoney();
  const { width } = useWindowDimensions();
  const today = todayKey();
  const current = currentMonth();
  const day = Number(today.slice(8, 10));
  const days = daysInMonth(current);

  const data = useStore((s) => s.data);
  const ensureMonth = useStore((s) => s.ensureMonth);
  useEffect(() => {
    ensureMonth(current);
  }, [ensureMonth, current, data.recurring]);

  const live = data.months[current];
  const liveTotals = useMemo(() => monthTotals(live), [live]);
  const allowance = live ? (dailyAllowance(live, today) ?? 0) : 0;
  const finished = closedMonths(data, current);
  // Running total after each finished month, oldest first: the points of the Saved line.
  const savedHistory = [...finished].reverse().reduce<number[]>((acc, m) => [...acc, (acc[acc.length - 1] ?? 0) + monthTotals(m).remaining], []);
  const saved = savedHistory[savedHistory.length - 1] ?? 0;
  const firstRun = data.recurring.length === 0 && (live?.entries.length ?? 0) === 0;

  const [adding, setAdding] = useState<EntryKind | null>(null);
  const [setup, setSetup] = useState(false);
  const [year, setYear] = useState<number | null>(null);

  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  useFocusEffect(
    useCallback(() => {
      scrollRef.current?.scrollTo({ y: stripOffset, animated: false });
    }, []),
  );

  const posterWidth = Math.min(width, MaxColumnWidth) - (Space.posterGutter + Space.poster + Size.hairline) * 2;
  const open = (m: MonthKey) => router.push({ pathname: '/month', params: { m } });
  const whole = (n: number) => wholeUnits(format(n, { compact: format(n).length > Fit.stat }));

  return (
    <Screen scrollRef={scrollRef} onScroll={(e) => (stripOffset = e.nativeEvent.contentOffset.y)} slate={<Slate onExpense={() => setAdding('expense')} onIncome={() => setAdding('income')} />}>
      <View style={styles.top}>
        <StatusLine day={day} days={days} allowance={firstRun ? undefined : whole(allowance)} />
        <Gear onPress={() => router.push('/settings')} />
      </View>

      <View style={styles.strip}>
        <SavedLine saved={saved} history={savedHistory} />
        <YearMarker year={yearOf(current)} onPress={() => setYear(yearOf(current))} />
        {firstRun ? (
          <Poster live unlit month={current} today={day} totals={liveTotals} byCategory={[]} width={posterWidth} onPress={() => setSetup(true)} />
        ) : (
          <Poster live month={current} today={day} allowance={allowance} totals={liveTotals} byCategory={spentByCategory(live)} width={posterWidth} onPress={() => open(current)} />
        )}
        {finished.map((m, i) => {
          const y = yearOf(m.key);
          const previous = i === 0 ? yearOf(current) : yearOf(finished[i - 1].key);
          return (
            <Fragment key={m.key}>
              {y !== previous && <YearMarker year={y} onPress={() => setYear(y)} />}
              <Poster month={m.key} totals={monthTotals(m)} byCategory={spentByCategory(m)} width={posterWidth} onPress={() => open(m.key)} />
            </Fragment>
          );
        })}
      </View>

      {adding && <EntryForm month={current} kind={adding} onClose={() => setAdding(null)} />}
      {setup && <RecurringSheet setup onClose={() => setSetup(false)} />}
      {year !== null && <YearSheet year={year} onClose={() => setYear(null)} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Space.gutter, paddingTop: Space.gutter, paddingBottom: Space.unit + 2 },
  strip: { paddingTop: Space.sm, paddingHorizontal: Space.posterGutter, gap: Space.strip },
});
