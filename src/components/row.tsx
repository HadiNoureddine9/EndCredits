import { type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Opacity, Size, Space } from '@/constants/theme';

import { ThemedText } from './themed-text';

type Props = {
  /** Left side: usually a `CategoryIcon`. */
  leading?: ReactNode;
  title: string;
  subtitle?: string;
  /** Right side: usually a `MoneyText`. */
  right?: ReactNode;
  onPress?: () => void;
};

/** 28px circle, title with a `small` subtitle, amount right in `num`. The whole row is tappable. */
export function Row({ leading, title, subtitle, right, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={onPress ? (subtitle ? `${title}, ${subtitle}` : title) : undefined}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {leading}
      <View style={styles.text}>
        <ThemedText numberOfLines={1}>{title}</ThemedText>
        {subtitle ? (
          <ThemedText type="small" color="fg2" numberOfLines={1}>
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
      {right}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: Size.rowMin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
    paddingVertical: Space.row,
  },
  text: { flex: 1, minWidth: 0 },
  pressed: { opacity: Opacity.pressed },
});
