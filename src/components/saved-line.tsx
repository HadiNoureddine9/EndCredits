import { StyleSheet, View } from 'react-native';

import { Fit, Size, Space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { MoneyText } from './money-text';
import { ThemedText } from './themed-text';

type Props = {
  saved: number;
  /** Saved so far after each finished month, oldest first. The line climbs through them. */
  history: number[];
};

/** "Saved so far" with the total in `in` and a small climbing line across the finished months. */
export function SavedLine({ saved, history }: Props) {
  return (
    <View style={styles.line}>
      <View>
        <ThemedText type="caps" color="fg2">
          Saved so far
        </ThemedText>
        <MoneyText amount={saved} type="savedNum" color={saved < 0 ? 'over' : 'in'} fit={Fit.stat} whole style={styles.value} />
      </View>
      {history.length > 0 && <Sparkline values={[0, ...history]} />}
    </View>
  );
}

/** A polyline drawn with rotated Views, so no SVG dependency is needed. */
function Sparkline({ values }: { values: number[] }) {
  const theme = useTheme();
  const w = Size.sparkWidth;
  const h = Size.sparkHeight;
  const pad = Size.sparkDot / 2 + 1;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const points = values.map((v, i) => ({
    x: pad + ((w - pad * 2) * i) / Math.max(1, values.length - 1),
    y: pad + (h - pad * 2) * (1 - (v - min) / span),
  }));
  const last = points[points.length - 1];
  const color = values[values.length - 1] < 0 ? theme.over : theme.in;
  return (
    <View style={{ width: w, height: h }} accessible={false}>
      {points.slice(1).map((p, i) => {
        const a = points[i];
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
              top: a.y - Size.sparkStroke / 2,
              width: length,
              height: Size.sparkStroke,
              borderRadius: Size.sparkStroke / 2,
              backgroundColor: color,
              transformOrigin: '0% 50%',
              transform: [{ rotate: `${angle}deg` }],
            }}
          />
        );
      })}
      <View style={{ position: 'absolute', left: last.x - Size.sparkDot / 2, top: last.y - Size.sparkDot / 2, width: Size.sparkDot, height: Size.sparkDot, borderRadius: Size.sparkDot / 2, backgroundColor: color }} />
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Space.posterGutter, paddingTop: Space.posterGutter, paddingBottom: Space.unit / 2, paddingHorizontal: Space.sm },
  value: { marginTop: Space.xs },
});
