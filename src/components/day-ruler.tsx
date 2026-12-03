import { StyleSheet, View } from 'react-native';

import { Opacity, Radius, Size } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  days: number;
  /** 1-based day of the month that is today; `null` lights every mark (a finished month); `0` lights none. */
  today: number | null;
  /** The hero's ruler is slightly taller. */
  hero?: boolean;
};

/** Film perforations: one mark per day, lit in `lamp` up to today, today in `fg` and taller. */
export function DayRuler({ days, today, hero }: Props) {
  const theme = useTheme();
  const height = hero ? Size.rulerMarkHero : Size.rulerMark;
  const current = today === null ? days + 1 : today;
  return (
    <View style={styles.ruler} accessibilityLabel={today ? `Day ${today} of ${days}` : undefined}>
      {Array.from({ length: days }, (_, i) => {
        const d = i + 1;
        const lit = d < current;
        const isToday = d === current;
        return (
          <View
            key={d}
            style={[
              styles.mark,
              { height, backgroundColor: isToday ? theme.fg : lit ? theme.lamp : theme.line },
              lit && styles.lit,
              isToday && { height: height + Size.rulerLift, marginTop: -Size.rulerLift / 2 },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  ruler: { flexDirection: 'row', alignItems: 'flex-start', gap: Size.rulerGap },
  mark: { flex: 1, borderRadius: Radius.mark },
  lit: { opacity: Opacity.lit },
});
