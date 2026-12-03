import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, StyleSheet } from 'react-native';

import { Opacity, Size, Space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

/** The "Months" button on Home: a filmstrip glyph and the caps label. Opens the Months drawer. */
export function MonthsButton({ onPress }: { onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Months" onPress={onPress} hitSlop={Space.sm} style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <MaterialCommunityIcons name="filmstrip" size={Size.monthsGlyph} color={theme.fg2} />
      <ThemedText type="backCaps" color="fg2">
        Months
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { flexDirection: 'row', alignItems: 'center', gap: Space.sm, paddingVertical: Space.xs + 2 },
  pressed: { opacity: Opacity.pressed },
});
