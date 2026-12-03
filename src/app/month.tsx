import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { CategoryIcon } from '@/components/category-icon';
import { EntryForm } from '@/components/entry-form';
import { MoneyText } from '@/components/money-text';
import { MonthHero } from '@/components/month-hero';
import { Row } from '@/components/row';
import { Screen } from '@/components/screen';
import { Section } from '@/components/section';
import { Slate } from '@/components/slate';
import { Fit, MaxColumnWidth, Space } from '@/constants/theme';
import { categoryById } from '@/domain/categories';
import { currentMonth, dateLabel, todayKey } from '@/domain/dates';
import { savedSoFar } from '@/domain/history';
import { dailyAllowance, monthTotals, sortEntries } from '@/domain/month';
import type { Category, Entry, EntryKind, MonthKey } from '@/domain/types';
import { useStore } from '@/store/use-store';

/** One month: the hero, then the credits (Out, then In). `?m=YYYY-MM`, defaults to the current month. */
export default function MonthScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const params = useLocalSearchParams<{ m?: string }>();
  const today = todayKey();
  const current = currentMonth();
  const month: MonthKey = params.m && /^\d{4}-\d{2}$/.test(params.m) && params.m <= current ? params.m : current;
  const live = month === current;

  const data = useStore((s) => s.data);
  const ensureMonth = useStore((s) => s.ensureMonth);
  useEffect(() => {
    ensureMonth(month);
  }, [ensureMonth, month, data.recurring]);

  const record = data.months[month];
  const totals = useMemo(() => monthTotals(record), [record]);
  const allowance = record ? (dailyAllowance(record, today) ?? 0) : 0;
  const saved = useMemo(() => savedSoFar(data, current), [data, current]);
  const entries = useMemo(() => sortEntries(record?.entries ?? []), [record]);
  const expenses = entries.filter((e) => e.kind === 'expense');
  const income = entries.filter((e) => e.kind === 'income');

  const [adding, setAdding] = useState<EntryKind | null>(null);
  const [editing, setEditing] = useState<Entry | null>(null);

  const heroWidth = Math.min(width, MaxColumnWidth) - Space.gutter * 2;
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const total = (n: number) => <MoneyText amount={n} type="caps" color="fg3" shrink={Fit.row} />;

  return (
    <Screen slate={<Slate onExpense={() => setAdding('expense')} onIncome={() => setAdding('income')} />}>
      {live ? (
        <MonthHero live month={month} today={Number(today.slice(8, 10))} allowance={allowance} saved={saved} totals={totals} width={heroWidth} onBack={back} />
      ) : (
        <MonthHero month={month} totals={totals} width={heroWidth} onBack={back} />
      )}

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
  credits: { paddingHorizontal: Space.gutter, paddingTop: Space.unit + 2, gap: Space.section },
});
