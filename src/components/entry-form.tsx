import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Size, Space } from '@/constants/theme';

import { categoryById } from '@/domain/categories';
import { dateLabel, firstDayOf, isValidDateKey, monthLabel, monthOf, todayKey } from '@/domain/dates';
import { parseAmount, toEditable } from '@/domain/money';
import type { DateKey, Entry, EntryKind, MonthKey } from '@/domain/types';
import { useStore } from '@/store/use-store';

import { AmountField, editable } from './amount-field';
import { Button } from './button';
import { CategoryCreate, newCategoryTitle } from './category-editor';
import { CategoryPicker, useLabelCategory } from './category-picker';
import { Chips } from './chips';
import { DayPicker } from './day-picker';
import { landedVerb, onDefaultDay } from './entry-row';
import { Field } from './field';
import { Sheet } from './sheet';
import { ThemedText } from './themed-text';

type Props = {
  month: MonthKey;
  kind: EntryKind;
  existing?: Entry;
  onClose: () => void;
};

/** Today, Yesterday, or Other: the third option reveals a grid of every day in the Month. */
type When = 'today' | 'yesterday' | 'other';

function yesterdayKey(): DateKey {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return todayKey(d);
}

/** Add or edit one Entry in a Month. */
export function EntryForm({ month, kind, existing, onClose }: Props) {
  const settings = useStore((s) => s.data.settings);
  const categories = useStore((s) => s.data.categories);
  const addEntry = useStore((s) => s.addEntry);
  const updateEntry = useStore((s) => s.updateEntry);
  const deleteEntry = useStore((s) => s.deleteEntry);
  const rememberCategory = useStore((s) => s.rememberCategory);
  const currency = settings.homeCurrency;

  const today = todayKey();
  const yesterday = yesterdayKey();
  const live = monthOf(today) === month;
  // The quick days only exist while the Month is live; yesterday drops out on the 1st, when it belongs to the Month before.
  const quick: { value: When; label: string }[] = live
    ? [{ value: 'today', label: 'Today' }, ...(monthOf(yesterday) === month ? [{ value: 'yesterday' as const, label: 'Yesterday' }] : []), { value: 'other', label: 'Other' }]
    : [];

  // Income starts Free; expenses reuse the last category picked, if it still exists.
  const remembered = settings.lastCategory?.[kind] ?? null;
  const initial = {
    amount: existing ? editable(toEditable(existing.amountMinor, currency)) : '',
    label: existing?.label ?? '',
    categoryId: existing ? existing.categoryId : kind === 'expense' && categoryById(categories, remembered) ? remembered : null,
    date: existing?.date ?? (live ? today : firstDayOf(month)),
    note: existing?.note ?? '',
  };
  const fromRecurring = existing?.source === 'recurring';
  const whenOf = (d: DateKey): When => (!live ? 'other' : d === today ? 'today' : d === yesterday && monthOf(yesterday) === month ? 'yesterday' : 'other');
  const [amount, setAmount] = useState(initial.amount);
  const [label, setLabel] = useState(initial.label);
  const { categoryId, pick, matchLabel } = useLabelCategory(kind, initial.categoryId);
  const [date, setDate] = useState(initial.date);
  const [note, setNote] = useState(initial.note);
  // A recurring Entry still on the 1st has no day of its own yet: it reads "Expected Dec 1" and no chip is lit until one is picked.
  const [picked, setPicked] = useState(!(fromRecurring && existing && onDefaultDay(existing)));
  const [creating, setCreating] = useState(false);
  const [createDirty, setCreateDirty] = useState(false);
  // Coming back from the create step must not re-focus and select the amount: a stray key would wipe it.
  const [visitedCreate, setVisitedCreate] = useState(false);
  const onCreateDirty = useCallback((d: boolean) => setCreateDirty(d), []);
  const openCreate = () => {
    setVisitedCreate(true);
    setCreating(true);
  };
  const [when, setWhen] = useState<When | null>(() => (picked ? whenOf(initial.date) : null));
  const [amountError, setAmountError] = useState<string | null>(null);
  const [dateError, setDateError] = useState<string | null>(null);

  const dirty =
    amount !== initial.amount ||
    label !== initial.label ||
    categoryId !== initial.categoryId ||
    date !== initial.date ||
    note !== initial.note ||
    (creating && createDirty);
  const isExpense = kind === 'expense';
  const showingLocal = settings.display === 'local' && !!settings.localCurrency;
  const typedMinor = parseAmount(amount, currency);
  const amountChanged = !!existing && typedMinor !== null && typedMinor !== existing.amountMinor;
  // Finished Months have no quick days, so the day grid is always open there.
  const showDays = quick.length === 0 || when === 'other';

  function pickWhen(next: When) {
    setWhen(next);
    setDateError(null);
    if (next === 'other') return;
    setPicked(true);
    setDate(next === 'today' ? today : yesterday);
  }

  function pickDay(next: DateKey) {
    setPicked(true);
    setDate(next);
    setDateError(null);
  }

  function submit() {
    const amountMinor = parseAmount(amount, currency);
    const badAmount = amountMinor === null || amountMinor === 0;
    const badDate = !isValidDateKey(date) || monthOf(date) !== month;
    setAmountError(badAmount ? 'Enter an amount' : null);
    setDateError(badDate ? `Must be a day in ${monthLabel(month)}` : null);
    if (badAmount || badDate) return;
    const input = {
      kind,
      amountMinor,
      label: label.trim() || categoryById(categories, categoryId)?.name || (isExpense ? 'Expense' : 'Income'),
      categoryId,
      date,
      note: note.trim() || undefined,
    };
    if (existing) updateEntry(month, existing.id, input);
    else addEntry(month, input);
    rememberCategory(kind, categoryId);
    onClose();
  }

  const title = existing ? `Edit ${kind}` : isExpense ? 'Add expense' : 'Add income';

  // The create step replaces the body inside the same sheet (no nested Modal); the typed fields stay in state underneath.
  if (creating) {
    return (
      <Sheet visible dirty={dirty} title={newCategoryTitle(kind)} onClose={onClose}>
        <CategoryCreate
          kind={kind}
          onCreated={(id) => {
            pick(id);
            setCreating(false);
          }}
          onCancel={() => setCreating(false)}
          onDirtyChange={onCreateDirty}
        />
      </Sheet>
    );
  }

  const dateBlock = (
    <View style={styles.block}>
      {quick.length > 0 ? (
        <Chips<When | null> label={fromRecurring ? `${landedVerb[kind]} on` : 'Date'} options={quick} value={when} onChange={(w) => w && pickWhen(w)} />
      ) : (
        <ThemedText type="caps" color="fg2">
          {fromRecurring ? `${landedVerb[kind]} on` : 'Date'}
        </ThemedText>
      )}
      {(!picked || !showDays) && (
        <ThemedText type="small" color="fg2">
          {picked ? dateLabel(date) : `Expected ${dateLabel(date)}`}
        </ThemedText>
      )}
      {showDays && <DayPicker month={month} value={picked ? date : null} today={today} onChange={pickDay} />}
      {dateError ? (
        <ThemedText type="small" color="over">
          {dateError}
        </ThemedText>
      ) : null}
    </View>
  );
  const noteField = (
    <Field
      label="Note"
      value={note}
      onChangeText={setNote}
      placeholder="Anything to remember about it"
      autoCapitalize="sentences"
      multiline
      lines={Size.noteLines}
    />
  );

  return (
    <Sheet visible dirty={dirty} title={title} onClose={onClose}>
      <AmountField
        value={amount}
        onChangeText={(t) => {
          setAmount(t);
          if (amountError) setAmountError(null);
        }}
        onSubmit={submit}
        currency={currency}
        // On a recurring Entry the date is the likely edit, so the keyboard stays down.
        autoFocus={!visitedCreate && !fromRecurring}
        error={amountError}
        note={showingLocal ? `Entered in ${currency}` : undefined}
      />
      {fromRecurring && (
        <>
          {dateBlock}
          {noteField}
          <ThemedText type="small" color="fg2">
            Date and note are for this month only.{' '}
            <ThemedText type="small" color={amountChanged ? 'fg' : 'fg2'}>
              Changing the amount here stops it following the monthly amount in Settings.
            </ThemedText>
          </ThemedText>
        </>
      )}
      <Field
        label="What"
        value={label}
        onChangeText={(t) => {
          setLabel(t);
          matchLabel(t);
        }}
        placeholder={isExpense ? 'Groceries' : 'Freelance'}
        autoCapitalize="sentences"
      />
      <CategoryPicker kind={kind} value={categoryId} onChange={pick} onNew={openCreate} />
      {!fromRecurring && (
        <>
          {dateBlock}
          {noteField}
        </>
      )}
      <Button title={existing ? 'Save' : 'Add'} onPress={submit} />
      {existing && (
        <Button
          variant="destructive"
          title="Delete"
          confirmTitle="Tap again to delete"
          onPress={() => {
            deleteEntry(month, existing.id);
            onClose();
          }}
        />
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  block: { gap: Space.sm },
});
