import { Pressable, StyleSheet, View } from 'react-native';

import { Fit, Opacity, Size, Space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { MoneyText } from './money-text';
import { ThemedText } from './themed-text';

/** One point of the climbing line: the running total after a Month, and whether that Month is the live one. */
export type SavedPoint = { value: number; live: boolean };

type Props = {
  saved: number;
  /** Saved so far after each recorded month, oldest first. The line climbs through them. */
  points: SavedPoint[];
  /** Tapping opens Analytics. */
  onPress?: () => void;
};

/** "Saved so far" with the total in `in` and a small climbing line across the recorded months. */
export function SavedLine({ saved, points, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={onPress ? 'Saved so far' : undefined}
      accessibilityHint={onPress ? 'Opens Analytics' : undefined}
      style={({ pressed }) => [styles.line, pressed && styles.pressed]}>
      <View>
        <ThemedText type="caps" color="fg2">
          Saved so far
        </ThemedText>
        <MoneyText amount={saved} type="savedNum" color={saved < 0 ? 'over' : 'in'} fit={Fit.stat} whole style={styles.value} />
      </View>
      {points.length > 0 && <ClimbingLine points={points} width={Size.sparkWidth} height={Size.sparkHeight} stroke={Size.sparkStroke} dot={Size.sparkDot} />}
    </Pressable>
  );
}

type LineProps = { points: SavedPoint[]; width: number; height: number; stroke: number; dot: number };

/**
 * A polyline drawn with rotated Views, so no SVG dependency is needed. Starts at zero; one point per recorded
 * Month. Finished Months are drawn in `in` (`over` below zero), the live Month in `fg2`.
 */
export function ClimbingLine({ points, width: w, height: h, stroke, dot }: LineProps) {
  const theme = useTheme();
  const pad = dot / 2 + 1;
  const all: SavedPoint[] = [{ value: 0, live: false }, ...points];
  const values = all.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const xy = all.map((p, i) => ({
    x: pad + ((w - pad * 2) * i) / Math.max(1, all.length - 1),
    y: pad + (h - pad * 2) * (1 - (p.value - min) / span),
  }));
  const color = (p: SavedPoint) => (p.live ? theme.fg2 : p.value < 0 ? theme.over : theme.in);
  // A dot on every Month when there is room for them; otherwise only on the last one.
  const step = (w - pad * 2) / Math.max(1, all.length - 1);
  const dots = step >= dot * 2 ? xy.slice(1) : xy.slice(-1);
  const first = all.length - dots.length;
  return (
    <View style={{ width: w, height: h }} accessible={false}>
      {xy.slice(1).map((p, i) => {
        const a = xy[i];
        const dx = p.x - a.x;
        const dy = p.y - a.y;
        const length = Math.hypot(dx, dy);
        const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
        return (
          <View
            key={i}
            style={{
              position: 'absolute',
              left: a.x,
              top: a.y - stroke / 2,
              width: length,
              height: stroke,
              borderRadius: stroke / 2,
              backgroundColor: color(all[i + 1]),
              transformOrigin: '0% 50%',
              transform: [{ rotate: `${angle}deg` }],
            }}
          />
        );
      })}
      {dots.map((p, i) => (
        <View
          key={`dot-${i}`}
          style={{ position: 'absolute', left: p.x - dot / 2, top: p.y - dot / 2, width: dot, height: dot, borderRadius: dot / 2, backgroundColor: color(all[first + i]) }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Space.posterGutter, paddingTop: Space.posterGutter, paddingBottom: Space.unit / 2, paddingHorizontal: Space.sm },
  value: { marginTop: Space.xs },
  pressed: { opacity: Opacity.pressed },
});
