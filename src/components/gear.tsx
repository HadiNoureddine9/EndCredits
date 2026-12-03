import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, StyleSheet } from 'react-native';

import { Opacity, Size, Space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** The one unlabelled icon: a 36px ring with a gear, opens Settings. */
export function Gear({ onPress }: { onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Settings"
      onPress={onPress}
      hitSlop={Space.sm}
      style={({ pressed }) => [styles.ring, { borderColor: theme.line }, pressed && styles.pressed]}>
      <MaterialCommunityIcons name="cog-outline" size={Size.gearGlyph} color={theme.fg2} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ring: {
    width: Size.gear,
    height: Size.gear,
    borderRadius: Size.gear / 2,
    borderWidth: Size.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: Opacity.pressed },
});
