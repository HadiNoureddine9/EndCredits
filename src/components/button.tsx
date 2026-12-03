import { useEffect, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { Motion, Opacity, Radius, Shadow, Size, Space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

type Props = {
  title: string;
  /** `primary`: lamp with a glow. `quiet`: panel2 with a line border. `destructive`: `over` text, no fill, second tap. */
  variant?: 'primary' | 'quiet' | 'destructive';
  /** Destructive only: the title after the first tap. The action runs on the second tap. */
  confirmTitle?: string;
  /** Destructive only: runs on the first tap, before arming. Return false to refuse (and show why inline). */
  beforeArm?: () => boolean;
  onPress: () => void;
  disabled?: boolean;
  /** `full` (default) fills the width; `grow` shares a row; `fit` hugs its label. */
  width?: 'full' | 'grow' | 'fit';
  /** Defaults to the title. */
  accessibilityLabel?: string;
};

export function Button({ title, variant = 'primary', confirmTitle, beforeArm, onPress, disabled, width = 'full', accessibilityLabel }: Props) {
  const theme = useTheme();
  const [armed, setArmed] = useState(false);
  const destructive = variant === 'destructive';

  // An armed destructive button disarms on its own, so a later tap meant as a first tap never fires the action.
  useEffect(() => {
    if (!armed) return;
    const timer = setTimeout(() => setArmed(false), Motion.disarm);
    return () => clearTimeout(timer);
  }, [armed]);

  function press() {
    if (destructive && !armed) {
      if (beforeArm && !beforeArm()) return;
      return setArmed(true);
    }
    setArmed(false);
    onPress();
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? (armed && confirmTitle ? confirmTitle : title)}
      disabled={disabled}
      onPress={press}
      style={({ pressed }) => [
        styles.base,
        styles[width],
        variant === 'primary' && { backgroundColor: theme.lamp, boxShadow: Shadow.primary },
        variant === 'quiet' && { backgroundColor: theme.panel2, borderColor: theme.line, borderWidth: Size.hairline },
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}>
      <ThemedText type="buttonCaps" color={variant === 'primary' ? 'onLamp' : destructive ? 'over' : 'fg'} numberOfLines={1}>
        {armed && confirmTitle ? confirmTitle : title}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: Size.button,
    paddingHorizontal: Space.poster,
    borderRadius: Radius.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
  full: { width: '100%' },
  grow: { flex: 1 },
  fit: {},
  disabled: { opacity: Opacity.disabled },
  pressed: { opacity: Opacity.pressed },
});
