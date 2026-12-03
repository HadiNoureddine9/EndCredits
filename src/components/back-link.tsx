import { Pressable, StyleSheet, View } from 'react-native';

import { Opacity, Size, Space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

/** A drawn chevron and a caps label, e.g. "Months". */
export function BackLink({ label, onPress }: { label: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Back to ${label}`} onPress={onPress} hitSlop={Space.sm} style={({ pressed }) => [styles.link, pressed && styles.pressed]}>
      <View style={[styles.chevron, { borderColor: theme.fg2 }]} />
      <ThemedText type="backCaps" color="fg2">
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: { flexDirection: 'row', alignItems: 'center', gap: Space.sm, paddingVertical: Space.xs + 2 },
  chevron: {
    width: Size.chevron,
    height: Size.chevron,
    borderTopWidth: Size.chevronThickness,
    borderLeftWidth: Size.chevronThickness,
    transform: [{ rotate: '-45deg' }],
    marginLeft: Size.chevron / 2,
  },
  pressed: { opacity: Opacity.pressed },
});
