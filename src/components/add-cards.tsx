import { Pressable, StyleSheet, View } from 'react-native';

import { Opacity, Radius, Shadow, Size, Space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

type Props = { onExpense: () => void; onIncome: () => void };

/** The two quick-add cards under the hero: "Add expense" in `lamp`, "Add income" quiet. Each has a one-line hint. */
export function AddCards({ onExpense, onIncome }: Props) {
  return (
    <View style={styles.row}>
      <AddCard accent title="Add expense" hint="Coffee, taxi, lunch" onPress={onExpense} />
      <AddCard title="Add income" hint="A refund, a side job" onPress={onIncome} />
    </View>
  );
}

function AddCard({ accent, title, hint, onPress }: { accent?: boolean; title: string; hint: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={hint}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        accent ? { backgroundColor: theme.lamp, boxShadow: Shadow.primary } : { backgroundColor: theme.panel2, borderColor: theme.line, borderWidth: Size.hairline },
        pressed && styles.pressed,
      ]}>
      <ThemedText type="buttonCaps" color={accent ? 'onLamp' : 'fg'} numberOfLines={1}>
        {title}
      </ThemedText>
      <ThemedText type="small" color={accent ? 'onLamp' : 'fg2'} numberOfLines={1} style={accent && styles.hint}>
        {hint}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: Space.strip, paddingHorizontal: Space.gutter },
  card: { flex: 1, minWidth: 0, padding: Space.card, borderRadius: Radius.control, gap: Space.xs },
  hint: { opacity: Opacity.hint },
  pressed: { opacity: Opacity.pressed },
});
