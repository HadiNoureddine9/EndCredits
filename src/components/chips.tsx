import { type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Opacity, Radius, Size, Space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

export type ChipOption<T extends string | null> = {
  value: T;
  label: string;
  /** Optional circle before the label; receives whether the chip is selected. */
  leading?: (selected: boolean) => ReactNode;
};

type Props<T extends string | null> = {
  label?: string;
  options: ChipOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

/** A wrapping row of chips on `panel2` with a `line` border; the selected one is `lamp` with `onLamp` text. */
export function Chips<T extends string | null>({ label, options, value, onChange }: Props<T>) {
  const theme = useTheme();
  return (
    <View style={styles.wrap}>
      {label ? (
        <ThemedText type="caps" color="fg2">
          {label}
        </ThemedText>
      ) : null}
      <View style={styles.row}>
        {options.map((o) => {
          const selected = o.value === value;
          return (
            <Pressable
              key={String(o.value)}
              accessibilityRole="button"
              accessibilityLabel={o.label}
              accessibilityState={{ selected }}
              onPress={() => onChange(o.value)}
              style={({ pressed }) => [
                styles.chip,
                selected ? { backgroundColor: theme.lamp, borderColor: theme.lamp } : { backgroundColor: theme.panel2, borderColor: theme.line },
                pressed && styles.pressed,
              ]}>
              {o.leading?.(selected)}
              <ThemedText color={selected ? 'onLamp' : 'fg'}>{o.label}</ThemedText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Space.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: Space.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.sm,
    height: Size.iconTarget - Space.xs,
    paddingLeft: Space.sm + Space.xs,
    paddingRight: Space.lg,
    borderRadius: Radius.control,
    borderWidth: Size.hairline,
  },
  pressed: { opacity: Opacity.pressed },
});
