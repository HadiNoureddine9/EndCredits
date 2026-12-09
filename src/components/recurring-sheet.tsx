import { useCallback, useState } from 'react';

import { Fit } from '@/constants/theme';
import { categoriesOf, categoryById } from '@/domain/categories';
import { parseAmount, toEditable } from '@/domain/money';
import type { Category, EntryKind, Recurring } from '@/domain/types';
import { useStore } from '@/store/use-store';

import { AmountField, editable } from './amount-field';
import { Button } from './button';
import { CategoryIcon } from './category-icon';
import { CategoryCreate, newCategoryTitle } from './category-editor';
import { CategoryPicker, useLabelCategory } from './category-picker';
import { Field } from './field';
import { MoneyText } from './money-text';
import { Row } from './row';
import { Section } from './section';
import { Sheet } from './sheet';
import { ThemedText } from './themed-text';

type Props = {
  onClose: () => void;
  /** First run: go straight into Recurring Income, then offer expenses one by one, then Done. */
  setup?: boolean;
};

/** Manage Recurring Income and Expenses. A sheet so it opens from Settings and from first run alike. */
export function RecurringSheet({ onClose, setup = false }: Props) {
  const recurring = useStore((s) => s.data.recurring);
  const categories = useStore((s) => s.data.categories);
  const [editing, setEditing] = useState<Recurring | EntryKind | null>(null);
  const [step, setStep] = useState<{ kind: EntryKind; n: number }>({ kind: 'income', n: 0 });

  if (setup) {
    const income = step.kind === 'income';
    return (
      <RecurringForm
        key={step.n}
        kind={step.kind}
        initialLabel={income ? 'Salary' : step.n === 1 ? 'Rent' : ''}
        note={income ? 'What comes in every month. Each new Month starts with it in place.' : 'What goes out every month, one at a time. Done when finished.'}
        onSubmitted={() => setStep({ kind: 'expense', n: step.n + 1 })}
        onDone={income ? undefined : onClose}
        onClose={onClose}
      />
    );
  }

  if (editing !== null) {
    return (
      <RecurringForm
        existing={typeof editing === 'string' ? undefined : editing}
        kind={typeof editing === 'string' ? editing : editing.kind}
        onSubmitted={() => setEditing(null)}
        onClose={() => setEditing(null)}
      />
    );
  }

  const income = recurring.filter((r) => r.kind === 'income');
  const expenses = recurring.filter((r) => r.kind === 'expense');

  return (
    <Sheet visible title="Recurring" onClose={onClose}>
      <ThemedText type="small" color="fg2">
        Added to every new Month automatically. Changing them updates the current Month too, never past Months.
      </ThemedText>
      <Section label="Income" empty="None yet">
        {income.map((r) => (
          <RecurringRow key={r.id} item={r} category={categoryById(categories, r.categoryId)} onPress={() => setEditing(r)} />
        ))}
      </Section>
      <Button title="Add Recurring Income" variant="quiet" onPress={() => setEditing('income')} />
      <Section label="Expenses" empty="None yet">
        {expenses.map((r) => (
          <RecurringRow key={r.id} item={r} category={categoryById(categories, r.categoryId)} onPress={() => setEditing(r)} />
        ))}
      </Section>
      <Button title="Add Recurring Expense" variant="quiet" onPress={() => setEditing('expense')} />
      <Button title="Done" variant="quiet" onPress={onClose} />
    </Sheet>
  );
}

function RecurringRow({ item, category, onPress }: { item: Recurring; category: Category | undefined; onPress: () => void }) {
  return (
    <Row
      leading={<CategoryIcon category={category} />}
      title={item.label}
      subtitle={category ? `${category.name} · Every month` : 'Every month'}
      right={<MoneyText amount={item.amountMinor} tone={item.kind === 'income' ? 'income' : 'neutral'} shrink={Fit.row} />}
      onPress={onPress}
    />
  );
}

type FormProps = {
  existing?: Recurring;
  kind: EntryKind;
  initialLabel?: string;
  /** One `secondary` line under the amount. */
  note?: string;
  onSubmitted: () => void;
  /** Setup only: a secondary "Done" that ends the setup. */
  onDone?: () => void;
  onClose: () => void;
};

function RecurringForm({ existing, kind, initialLabel = '', note, onSubmitted, onDone, onClose }: FormProps) {
  const currency = useStore((s) => s.data.settings.homeCurrency);
  const categories = useStore((s) => s.data.categories);
  const addRecurring = useStore((s) => s.addRecurring);
  const updateRecurring = useStore((s) => s.updateRecurring);
  const deleteRecurring = useStore((s) => s.deleteRecurring);

  const initial = {
    amount: existing ? editable(toEditable(existing.amountMinor, currency)) : '',
    label: existing?.label ?? initialLabel,
    // A prefilled name picks the Category of the same name, so "Salary" lands on the Salary chip.
    categoryId: existing ? existing.categoryId : initialLabel ? (categoriesOf(categories, kind).find((c) => c.name.toLowerCase() === initialLabel.toLowerCase())?.id ?? null) : null,
  };
  const [amount, setAmount] = useState(initial.amount);
  const [label, setLabel] = useState(initial.label);
  const { categoryId, pick, matchLabel } = useLabelCategory(kind, initial.categoryId);
  const [amountError, setAmountError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [createDirty, setCreateDirty] = useState(false);
  // Coming back from the create step must not re-focus and select the amount: a stray key would wipe it.
  const [visitedCreate, setVisitedCreate] = useState(false);
  const onCreateDirty = useCallback((d: boolean) => setCreateDirty(d), []);
  const openCreate = () => {
    setVisitedCreate(true);
    setCreating(true);
  };
  const isExpense = kind === 'expense';
  const dirty = amount !== initial.amount || label !== initial.label || categoryId !== initial.categoryId || (creating && createDirty);

  function submit() {
    const amountMinor = parseAmount(amount, currency);
    if (amountMinor === null || amountMinor === 0) return setAmountError('Enter an amount');
    setAmountError(null);
    const name = label.trim() || categoryById(categories, categoryId)?.name || (isExpense ? 'Expense' : 'Income');
    const input = { kind, amountMinor, label: name, categoryId };
    if (existing) updateRecurring(existing.id, input);
    else addRecurring(input);
    onSubmitted();
  }

  const title = existing ? 'Edit Recurring' : isExpense ? 'Recurring Expense' : 'Recurring Income';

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
        autoFocus={!visitedCreate}
        error={amountError}
        note={note}
      />
      <Field
        label="Name"
        value={label}
        onChangeText={(t) => {
          setLabel(t);
          matchLabel(t);
        }}
        placeholder={isExpense ? 'Rent' : 'Salary'}
        autoCapitalize="sentences"
      />
      <CategoryPicker kind={kind} value={categoryId} onChange={pick} onNew={openCreate} />
      {existing && (
        <ThemedText type="small" color="fg2">
          Changes apply to this Month and every new one. Past Months stay as they were.
        </ThemedText>
      )}
      <Button title={existing ? 'Save' : 'Add'} onPress={submit} />
      {onDone && <Button title="Done" variant="quiet" onPress={onDone} />}
      {existing && (
        <Button
          variant="destructive"
          title="Remove"
          confirmTitle="Tap again to remove from every Month"
          onPress={() => {
            deleteRecurring(existing.id);
            onSubmitted();
          }}
        />
      )}
    </Sheet>
  );
}
