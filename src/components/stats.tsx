import { StyleSheet, View } from 'react-native';

import { Fit, Space } from '@/constants/theme';

import { MoneyText } from './money-text';
import { ThemedText } from './themed-text';

export type Stat = { label: string; amount: number; tone?: 'neutral' | 'income'; signed?: boolean };

/** Up to three label/amount pairs in equal columns: caps label, `statNum` value. */
export function Stats({ items }: { items: Stat[] }) {
  return (
    <View style={styles.grid}>
      {items.slice(0, 3).map((s) => (
        <View key={s.label} style={styles.stat}>
          <ThemedText type="caps" color="fg2" numberOfLines={1}>
            {s.label}
          </ThemedText>
          <MoneyText amount={s.amount} tone={s.tone} signed={s.signed} type="statNum" fit={Fit.stat} whole style={styles.value} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', gap: Space.strip },
  stat: { flex: 1, minWidth: 0 },
  value: { marginTop: Space.unit / 2 },
});
