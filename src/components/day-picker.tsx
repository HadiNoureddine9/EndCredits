import { Pressable, StyleSheet, View } from 'react-native';

import { Opacity, Radius, Size, Space, Tabular } from '@/constants/theme';
import { dateLabel, daysInMonth } from '@/domain/dates';
import type { DateKey, MonthKey } from '@/domain/types';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const WEEK = WEEKDAYS.length;

type Props = {
  month: MonthKey;
  /** The selected day, or `null` for none. */
  value: DateKey | null;
  /** Marked with a `line` border so the user can find it. */
  today: DateKey;
  onChange: (date: DateKey) => void;
};

const dayKey = (month: MonthKey, day: number): DateKey => `${month}-${String(day).padStart(2, '0')}`;

/** Every day of one Month as a week-aligned grid, Monday first. The selected day is `lamp` with `onLamp` text. */
export function DayPicker({ month, value, today, onChange }: Props) {
  const theme = useTheme();
  const [y, m] = month.split('-').map(Number);
  const lead = (new Date(y, m - 1, 1).getDay() + WEEK - 1) % WEEK;
  const cells: (number | null)[] = [...Array<null>(lead).fill(null), ...Array.from({ length: daysInMonth(month) }, (_, i) => i + 1)];
  while (cells.length % WEEK) cells.push(null);
  const weeks = Array.from({ length: cells.length / WEEK }, (_, i) => cells.slice(i * WEEK, (i + 1) * WEEK));

  return (
    <View style={styles.wrap}>
      <View style={styles.week}>
        {WEEKDAYS.map((d, i) => (
          <ThemedText key={i} type="caps" color="fg3" style={styles.head}>
            {d}
          </ThemedText>
        ))}
      </View>
      {weeks.map((week, w) => (
        <View key={w} style={styles.week}>
          {week.map((day, i) => {
            if (day === null) return <View key={i} style={styles.cell} />;
            const key = dayKey(month, day);
            const selected = key === value;
            return (
              <Pressable
                key={i}
                accessibilityRole="button"
                accessibilityLabel={dateLabel(key)}
                accessibilityState={{ selected }}
                onPress={() => onChange(key)}
                style={({ pressed }) => [
                  styles.cell,
                  selected && { backgroundColor: theme.lamp },
                  !selected && key === today && { borderColor: theme.line, borderWidth: Size.hairline },
                  pressed && styles.pressed,
                ]}>
                <ThemedText color={selected ? 'onLamp' : 'fg'} style={Tabular}>
                  {day}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Space.xs },
  week: { flexDirection: 'row', gap: Space.xs },
  head: { flex: 1, textAlign: 'center' },
  cell: { flex: 1, height: Size.dayCell, alignItems: 'center', justifyContent: 'center', borderRadius: Radius.control },
  pressed: { opacity: Opacity.pressed },
});
