import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { MaxColumnWidth, Fit, Space } from '@/constants/theme';
import { categoryById } from '@/domain/categories';
import { currentMonth, dateLabel, todayKey } from '@/domain/dates';
import { savedSoFar } from '@/domain/history';
import { dailyAllowance, monthTotals, sortEntries } from '@/domain/month';
import type { Category, Entry, EntryKind, MonthKey } from '@/domain/types';
import { useStore } from '@/store/use-store';

import { AddCards } from './add-cards';
import { BackLink } from './back-link';
import { CategoryIcon } from './category-icon';
import { EntryForm } from './entry-form';
import { Gear } from './gear';
import { MoneyText } from './money-text';
import { MonthHero } from './month-hero';
import { MonthsButton } from './months-button';
import { MonthsDrawer, consumeDrawerRequest, requestDrawer, useRail } from './months-drawer';
import { RecurringSheet } from './recurring-sheet';
import { Row } from './row';
import { Screen } from './screen';
import { Section } from './section';
import { Stats } from './stats';
import { TargetRow } from './target-row';
import { TargetSheet } from './target-sheet';

/**
 * One Month, live or finished: the hero, the two add cards, the stats, the Target row, then the credits (Out, In).
 * Home is the Live Month with the Months button; a finished Month has the "Months" back link instead.
 */
export function MonthPage({ month }: { month: MonthKey }) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const rail = useRail();
  const today = todayKey();
  const current = currentMonth();
  const live = month === current;
  const home = live;

  const data = useStore((s) => s.data);
  const ensureMonth = useStore((s) => s.ensureMonth);
  useEffect(() => {
    ensureMonth(month);
  }, [ensureMonth, month, data.recurring]);

  const defaultTarget = data.settings.savingsTargetMinor ?? 0;
  const record = data.months[month];
  const totals = useMemo(() => monthTotals(record, defaultTarget), [record, defaultTarget]);
  const allowance = record ? (dailyAllowance(record, today, defaultTarget) ?? 0) : 0;
  const saved = useMemo(() => savedSoFar(data, current), [data, current]);
  const entries = useMemo(() => sortEntries(record?.entries ?? []), [record]);
  const expenses = entries.filter((e) => e.kind === 'expense');
  const income = entries.filter((e) => e.kind === 'income');
  const firstRun = live && data.recurring.length === 0 && entries.length === 0;

  const [adding, setAdding] = useState<EntryKind | null>(null);
  const [editing, setEditing] = useState<Entry | null>(null);
  const [setup, setSetup] = useState(false);
  const [target, setTarget] = useState(false);
  const [drawer, setDrawer] = useState(false);

  // A finished Month's "Months" link brings the drawer back with Home. Only Home renders the drawer, so a
  // consumed request elsewhere changes nothing.
  const onFocus = useCallback(() => {
    if (consumeDrawerRequest()) setDrawer(true);
  }, [setDrawer]);
  useFocusEffect(onFocus);

  const heroWidth = Math.min(width, MaxColumnWidth) - Space.gutter * 2;
  const back = () => {
    requestDrawer();
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };
  const total = (n: number) => <MoneyText amount={n} type="caps" color="fg3" shrink={Fit.row} />;
  const left = home ? rail ? <View /> : <MonthsButton onPress={() => setDrawer(true)} /> : <BackLink label="Months" onPress={back} />;
  const gear = <Gear onPress={() => router.push('/settings')} />;
  const day = Number(today.slice(8, 10));

  return (
    <Screen>
      {firstRun ? (
        <MonthHero live unlit month={month} today={day} totals={totals} width={heroWidth} left={left} right={gear} onSetup={() => setSetup(true)} />
      ) : live ? (
        <MonthHero live month={month} today={day} allowance={allowance} totals={totals} width={heroWidth} left={left} right={gear} />
      ) : (
        <MonthHero month={month} totals={totals} width={heroWidth} left={left} right={gear} />
      )}

      <AddCards onExpense={() => setAdding('expense')} onIncome={() => setAdding('income')} />

      <View style={styles.stats}>
        <Stats
          items={[
            { label: 'In', amount: totals.income, tone: 'income' },
            { label: 'Out', amount: totals.spent },
            ...(live ? [{ label: 'Saved so far', amount: saved }] : []),
          ]}
        />
      </View>

      <TargetRow totals={totals} overridden={record?.savingsTargetMinor !== undefined} live={live} onPress={() => setTarget(true)} />

      <View style={styles.credits}>
        <Section label="Out" total={total(totals.spent)} empty="Nothing spent yet.">
          {expenses.map((e) => (
            <EntryRow key={e.id} entry={e} category={categoryById(data.categories, e.categoryId)} onPress={() => setEditing(e)} />
          ))}
        </Section>
        <Section label="In" total={total(totals.income)} empty="Nothing in yet.">
          {income.map((e) => (
            <EntryRow key={e.id} entry={e} category={categoryById(data.categories, e.categoryId)} onPress={() => setEditing(e)} />
          ))}
        </Section>
      </View>

      {adding && <EntryForm month={month} kind={adding} onClose={() => setAdding(null)} />}
      {editing && <EntryForm month={month} kind={editing.kind} existing={editing} onClose={() => setEditing(null)} />}
      {setup && <RecurringSheet setup onClose={() => setSetup(false)} />}
      {target && <TargetSheet month={month} onClose={() => setTarget(false)} />}
      {home && !rail && <MonthsDrawer open={drawer} onClose={() => setDrawer(false)} />}
    </Screen>
  );
}

function EntryRow({ entry, category, onPress }: { entry: Entry; category: Category | undefined; onPress: () => void }) {
  const when = entry.source === 'recurring' ? 'every month' : dateLabel(entry.date);
  return (
    <Row
      leading={<CategoryIcon category={category} />}
      title={entry.label}
      subtitle={category ? `${category.name} · ${when}` : when}
      right={<MoneyText amount={entry.amountMinor} tone={entry.kind === 'income' ? 'income' : 'neutral'} shrink={Fit.row} />}
      onPress={onPress}
    />
  );
}

const styles = StyleSheet.create({
  stats: { paddingHorizontal: Space.gutter, paddingTop: Space.section },
  credits: { paddingHorizontal: Space.gutter, paddingTop: Space.sm, gap: Space.section },
});
