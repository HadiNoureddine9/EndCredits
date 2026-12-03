import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { BackLink } from '@/components/back-link';
import { CategoryBars } from '@/components/category-bars';
import { Chips } from '@/components/chips';
import { MoneyText, wholeUnits } from '@/components/money-text';
import { monthName } from '@/components/month-hero';
import { consumeDrawerRequest, requestDrawer } from '@/components/months-drawer';
import { Row } from '@/components/row';
import { ClimbingLine } from '@/components/saved-line';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { Stats } from '@/components/stats';
import { ThemedText } from '@/components/themed-text';
import { Fit, MaxColumnWidth, Size, Space } from '@/constants/theme';
import { currentMonth, yearOf } from '@/domain/dates';
import { monthSeries, yearSummary, yearsWithData, type MonthPoint } from '@/domain/history';
import { useFormatMoney } from '@/hooks/use-format-money';
import { useStore } from '@/store/use-store';

/**
 * A plain page from the drawer: "Saved so far" with the climbing line drawn large, then every recorded Month newest
 * first with In, Out and what it kept, then one year's totals by category.
 */
export default function AnalyticsScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const format = useFormatMoney();
  const data = useStore((s) => s.data);
  const current = currentMonth();
  const defaultTarget = data.settings.savingsTargetMinor ?? 0;

  const series = useMemo(() => monthSeries(data, current, defaultTarget), [data, current, defaultTarget]);
  const newestFirst = useMemo(() => [...series].reverse(), [series]);
  const saved = series[series.length - 1]?.cumulative ?? 0;
  const points = series.map((p) => ({ value: p.cumulative, live: !p.finished }));

  const years = useMemo(() => yearsWithData(data), [data]);
  const [picked, setPicked] = useState<number | null>(null);
  const year = picked ?? years[0] ?? yearOf(current);
  const summary = useMemo(() => yearSummary(data, year), [data, year]);
  const recorded = summary.months.filter((m) => m.exists).length;

  // A Month opened from here asks for the drawer on its way back; this page has none, so the request is dropped
  // rather than left for Home to find later.
  useFocusEffect(
    useCallback(() => {
      consumeDrawerRequest();
    }, []),
  );

  const back = () => {
    requestDrawer();
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };
  const open = (p: MonthPoint) => (p.finished ? router.push({ pathname: '/month', params: { m: p.key } }) : router.dismissTo('/'));
  const whole = (n: number) => wholeUnits(format(n, { compact: format(n).length > Fit.meta }));
  const chartWidth = Math.min(width, MaxColumnWidth) - Space.gutter * 2;

  return (
    <Screen>
      <View style={styles.page}>
        <BackLink label="Months" onPress={back} />

        <View>
          <ThemedText type="caps" color="fg2">
            Saved so far
          </ThemedText>
          <MoneyText amount={saved} type="analyticsNum" color={saved < 0 ? 'over' : 'in'} fit={Fit.stat} whole style={styles.hero} />
          <ThemedText type="small" color="fg2" style={styles.sub}>
            {series.length === 0
              ? 'Nothing recorded yet.'
              : `Across ${series.length} ${series.length === 1 ? 'Month' : 'Months'}, ${monthName(current)} included`}
          </ThemedText>
          {points.length > 0 && (
            <View style={styles.chart}>
              <ClimbingLine points={points} width={chartWidth} height={Size.chartHeight} stroke={Size.chartStroke} dot={Size.chartDot} />
            </View>
          )}
        </View>

        <Section label="Month by month" empty="Nothing recorded yet.">
          {newestFirst.map((p) => (
            <Row
              key={p.key}
              title={`${monthName(p.key)} ${yearOf(p.key)}`}
              subtitle={`In ${whole(p.income)} · Out ${whole(p.spent)}${p.target > 0 ? ` · Target ${whole(p.target)}` : ''}`}
              right={<KeptCell point={p} />}
              onPress={() => open(p)}
            />
          ))}
        </Section>

        {years.length > 0 && (
          <View style={styles.year}>
            <Chips options={years.map((y) => ({ value: String(y), label: String(y) }))} value={String(year)} onChange={(v) => setPicked(Number(v))} />
            <ThemedText type="small" color="fg2">
              {recorded} {recorded === 1 ? 'Month' : 'Months'} recorded in {year}
            </ThemedText>
            <Stats
              items={[
                { label: 'In', amount: summary.totals.income, tone: 'income' },
                { label: 'Out', amount: summary.totals.spent },
                { label: summary.totals.remaining < 0 ? 'Overspent' : 'Kept', amount: summary.totals.remaining },
              ]}
            />
            <Section label="Spending by category" empty="Nothing spent.">
              {summary.spentByCategory.length > 0 ? <CategoryBars rows={summary.spentByCategory} /> : null}
            </Section>
            {summary.incomeByCategory.length > 1 && (
              <Section label="In by category">
                <CategoryBars rows={summary.incomeByCategory} />
              </Section>
            )}
          </View>
        )}
      </View>
    </Screen>
  );
}

/** The kept amount in `num` over a `caps` tag: "Met" in `in`, "Missed" in `over`, "Live" in `fg2`. */
function KeptCell({ point }: { point: MonthPoint }) {
  const tag = !point.finished ? { text: 'Live', color: 'fg2' as const } : point.met ? { text: 'Met', color: 'in' as const } : { text: 'Missed', color: 'over' as const };
  return (
    <View style={styles.cell}>
      <MoneyText amount={point.remaining} shrink={Fit.row} whole />
      <ThemedText type="caps" color={tag.color}>
        {tag.text}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: Space.gutter, paddingTop: Space.poster, gap: Space.section },
  hero: { marginTop: Space.xs },
  sub: { marginTop: Space.xs },
  chart: { marginTop: Space.lg },
  year: { gap: Space.lg },
  cell: { alignItems: 'flex-end', gap: Space.unit / 2 },
});
