import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { MaxColumnWidth, Space } from '@/constants/theme';
import { currentMonth, todayKey } from '@/domain/dates';
import { dailyAllowance, monthTotals, sortEntries, totalsByCategory } from '@/domain/month';
import type { Entry, EntryKind, MonthKey } from '@/domain/types';
import { useStore } from '@/store/use-store';

import { AddCards } from './add-cards';
import { BackLink } from './back-link';
import { Button } from './button';
import { EntriesSheet } from './entries-sheet';
import { EntryForm } from './entry-form';
import { Gear } from './gear';
import { MonthHero, monthName } from './month-hero';
import { MonthsButton } from './months-button';
import { MonthsDrawer, consumeDrawerRequest, requestDrawer, useRail } from './months-drawer';
import { RecurringSheet } from './recurring-sheet';
import { KeptThisMonth } from './kept-this-month';
import { Screen } from './screen';
import { SummaryCards } from './summary-cards';
import { TargetRow } from './target-row';
import { TargetSheet } from './target-sheet';

/**
 * One Month, live or finished: the hero, the two add cards, the In and Out summaries (each opens its Entries sheet),
 * "Kept this month" on Home, then the "Save each month" row. Home is the Live Month with the Months button; a finished
 * Month has the "Months" back link instead and ends with "Delete this month".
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
  const deleteMonth = useStore((s) => s.deleteMonth);
  useEffect(() => {
    ensureMonth(month);
  }, [ensureMonth, month, data.recurring]);

  const defaultTarget = data.settings.savingsTargetMinor ?? 0;
  const record = data.months[month];
  const totals = useMemo(() => monthTotals(record, defaultTarget), [record, defaultTarget]);
  const allowance = record ? (dailyAllowance(record, today, defaultTarget) ?? 0) : 0;
  const entries = useMemo(() => sortEntries(record?.entries ?? []), [record]);
  const expenses = entries.filter((e) => e.kind === 'expense');
  const income = entries.filter((e) => e.kind === 'income');
  const firstRun = live && data.recurring.length === 0 && entries.length === 0;

  const byCategory = useMemo(() => ({ income: totalsByCategory(record, 'income'), expense: totalsByCategory(record, 'expense') }), [record]);

  const [adding, setAdding] = useState<EntryKind | null>(null);
  const [editing, setEditing] = useState<Entry | null>(null);
  const [listing, setListing] = useState<EntryKind | null>(null);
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

      <View style={styles.summaries}>
        <SummaryCards
          income={{ kind: 'income', total: totals.income, count: income.length, byCategory: byCategory.income }}
          expense={{ kind: 'expense', total: totals.spent, count: expenses.length, byCategory: byCategory.expense }}
          onPress={setListing}
        />
      </View>

      {live && (
        <View style={styles.kept}>
          <KeptThisMonth totals={totals} />
        </View>
      )}

      <TargetRow totals={totals} overridden={record?.savingsTargetMinor !== undefined} live={live} onPress={() => setTarget(true)} />

      {!live && (
        <View style={styles.delete}>
          <Button
            variant="destructive"
            title="Delete this month"
            confirmTitle={`Tap again to delete ${monthName(month)}`}
            onPress={() => {
              deleteMonth(month);
              router.dismissTo('/');
            }}
          />
        </View>
      )}

      {listing && (
        <EntriesSheet
          kind={listing}
          entries={listing === 'expense' ? expenses : income}
          total={listing === 'expense' ? totals.spent : totals.income}
          onEdit={(e) => {
            // The edit form replaces the list, so Close always lands back on the page.
            setListing(null);
            setEditing(e);
          }}
          onClose={() => setListing(null)}
        />
      )}
      {adding && <EntryForm month={month} kind={adding} onClose={() => setAdding(null)} />}
      {editing && <EntryForm month={month} kind={editing.kind} existing={editing} onClose={() => setEditing(null)} />}
      {setup && <RecurringSheet setup onClose={() => setSetup(false)} />}
      {target && <TargetSheet month={month} onClose={() => setTarget(false)} />}
      {home && !rail && <MonthsDrawer open={drawer} onClose={() => setDrawer(false)} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  summaries: { paddingTop: Space.strip },
  kept: { paddingHorizontal: Space.gutter, paddingTop: Space.section },
  delete: { paddingHorizontal: Space.gutter, paddingTop: Space.section },
});
