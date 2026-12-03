import { useState } from 'react';

import { monthLabel } from '@/domain/dates';
import { parseAmount, toEditable } from '@/domain/money';
import type { MonthKey } from '@/domain/types';
import { useFormatMoney } from '@/hooks/use-format-money';
import { useStore } from '@/store/use-store';

import { AmountField, editable } from './amount-field';
import { Button } from './button';
import { wholeUnits } from './money-text';
import { Sheet } from './sheet';
import { ThemedText } from './themed-text';

type AmountSheetProps = {
  title: string;
  initialMinor: number;
  note: string;
  /** One `small` sentence under the note. */
  explain?: string;
  onSave: (amountMinor: number) => void;
  /** A quiet second button, e.g. "Use default". */
  secondary?: { title: string; onPress: () => void };
  onClose: () => void;
};

/** One amount, focused and selected on open, a note, Save. Zero means no target. */
function AmountSheet({ title, initialMinor, note, explain, onSave, secondary, onClose }: AmountSheetProps) {
  const currency = useStore((s) => s.data.settings.homeCurrency);
  const initial = initialMinor > 0 ? editable(toEditable(initialMinor, currency)) : '';
  const [amount, setAmount] = useState(initial);
  const [error, setError] = useState<string | null>(null);

  function submit() {
    const minor = amount.trim() === '' ? 0 : parseAmount(amount, currency);
    if (minor === null) return setError('Enter an amount, or leave it empty for none');
    onSave(minor);
    onClose();
  }

  return (
    <Sheet visible dirty={amount !== initial} title={title} onClose={onClose}>
      <AmountField
        value={amount}
        onChangeText={(t) => {
          setAmount(t);
          if (error) setError(null);
        }}
        onSubmit={submit}
        currency={currency}
        autoFocus
        error={error}
        note={note}
      />
      {explain && (
        <ThemedText type="small" color="fg2">
          {explain}
        </ThemedText>
      )}
      <Button title="Save" onPress={submit} />
      {secondary && <Button title={secondary.title} variant="quiet" onPress={secondary.onPress} />}
    </Sheet>
  );
}

/** This Month's savings target. "Use default" removes the override. */
export function TargetSheet({ month, onClose }: { month: MonthKey; onClose: () => void }) {
  const format = useFormatMoney();
  const record = useStore((s) => s.data.months[month]);
  const defaultTarget = useStore((s) => s.data.settings.savingsTargetMinor ?? 0);
  const setMonthTarget = useStore((s) => s.setMonthTarget);
  const overridden = record?.savingsTargetMinor !== undefined;
  const current = record?.savingsTargetMinor ?? defaultTarget;
  const fallback = defaultTarget > 0 ? `Default for every month is ${wholeUnits(format(defaultTarget))}, set in Settings` : 'No default is set in Settings';
  return (
    <AmountSheet
      title="Save each month"
      initialMinor={current}
      note={fallback}
      explain={`What to keep aside in ${monthLabel(month)}. Spendable and the daily allowance leave it untouched.`}
      onSave={(minor) => setMonthTarget(month, minor)}
      secondary={
        overridden
          ? {
              title: 'Use default',
              onPress: () => {
                setMonthTarget(month, null);
                onClose();
              },
            }
          : undefined
      }
      onClose={onClose}
    />
  );
}

/** Settings: the default savings target every new Month starts with. */
export function DefaultTargetSheet({ onClose }: { onClose: () => void }) {
  const defaultTarget = useStore((s) => s.data.settings.savingsTargetMinor ?? 0);
  const updateSettings = useStore((s) => s.updateSettings);
  return (
    <AmountSheet
      title="Save each month"
      initialMinor={defaultTarget}
      note="Every month, unless a Month sets its own"
      explain="New Months start with this target. A Month with its own target keeps it. Leave it empty to keep nothing aside."
      onSave={(minor) => updateSettings({ savingsTargetMinor: minor })}
      onClose={onClose}
    />
  );
}
