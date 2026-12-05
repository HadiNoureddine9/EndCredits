import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, StyleSheet } from 'react-native';

import { Opacity, Size, Space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

/** The "Menu" button on Home: a three-line glyph and the caps label, at least 44pt tall. Opens the drawer. */
export function MenuButton({ onPress }: { onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Menu" onPress={onPress} hitSlop={Space.sm} style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <MaterialCommunityIcons name="menu" size={Size.menuGlyph} color={theme.fg2} />
      <ThemedText type="backCaps" color="fg2">
        Menu
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { flexDirection: 'row', alignItems: 'center', gap: Space.sm, minHeight: Size.iconTarget, minWidth: Size.iconTarget },
  pressed: { opacity: Opacity.pressed },
});
