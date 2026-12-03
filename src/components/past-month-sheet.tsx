import { useMemo } from 'react';

import { Size } from '@/constants/theme';
import { addMonths, currentMonth, monthLabel } from '@/domain/dates';
import type { MonthKey } from '@/domain/types';
import { useStore } from '@/store/use-store';

import { Row } from './row';
import { Section } from './section';
import { Sheet } from './sheet';
import { ThemedText } from './themed-text';

/** Months the user can still fill in: the last two years before the Live Month, newest first, minus the ones that exist. */
export function useMissingPastMonths(): MonthKey[] {
  const months = useStore((s) => s.data.months);
  return useMemo(() => {
    const now = currentMonth();
    return Array.from({ length: Size.pastMonths }, (_, i) => addMonths(now, -(i + 1))).filter((k) => !months[k]);
  }, [months]);
}

/** Pick a month that does not exist yet. Tapping one creates it with the Recurrings and the default target, then opens it. */
export function PastMonthSheet({ onPick, onClose }: { onPick: (key: MonthKey) => void; onClose: () => void }) {
  const missing = useMissingPastMonths();
  const addPastMonth = useStore((s) => s.addPastMonth);
  return (
    <Sheet visible title="Add a past month" onClose={onClose}>
      <ThemedText type="small" color="fg2">
        It opens with your Recurring Income and Expenses already in it. Log what else happened.
      </ThemedText>
      <Section label="Not filled in yet" empty="Every month of the last two years is already here.">
        {missing.map((key) => (
          <Row
            key={key}
            title={monthLabel(key)}
            right={
              <ThemedText type="backCaps" color="fg2">
                Add
              </ThemedText>
            }
            onPress={() => {
              addPastMonth(key);
              onClose();
              onPick(key);
            }}
          />
        ))}
      </Section>
    </Sheet>
  );
}
