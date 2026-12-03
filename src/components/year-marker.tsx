import { Pressable, StyleSheet, View } from 'react-native';

import { Opacity, Size, Space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

/** The year in italic `fg3` with a hairline running to the right edge. Tap for the Year sheet. */
export function YearMarker({ year, onPress }: { year: number; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Year ${year}`} onPress={onPress} style={({ pressed }) => [styles.marker, pressed && styles.pressed]}>
      <ThemedText type="year" color="fg3">
        {year}
      </ThemedText>
      <View style={[styles.rule, { backgroundColor: theme.line }]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  marker: { flexDirection: 'row', alignItems: 'center', gap: Space.md, paddingTop: Space.posterGutter, paddingBottom: Space.unit / 2, paddingHorizontal: Space.sm },
  rule: { flex: 1, height: Size.hairline },
  pressed: { opacity: Opacity.pressed },
});
