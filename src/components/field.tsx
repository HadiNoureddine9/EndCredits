import { useRef, useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { Radius, Size, Space, Type } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';
import { useAutoFocus, type InputRef } from './use-auto-focus';

type Props = TextInputProps & {
  label?: string;
  error?: string | null;
  /** Multi-line only: how many lines are visible before it scrolls. Without it the field is four inputs tall. */
  lines?: number;
};

/** A labelled input on `panel2`: 52 tall, 14 radius, `line` border, `lamp` when focused, `over` on error. */
export function Field({ label, error, style, onFocus, onBlur, multiline, lines, autoFocus, ...rest }: Props) {
  const theme = useTheme();
  const ref = useRef<InputRef>(null);
  const [focused, setFocused] = useState(false);
  useAutoFocus(ref, autoFocus);
  const borderColor = error ? theme.over : focused ? theme.lamp : theme.line;
  const fixed = lines ? lines * Type.body.lineHeight + 2 * Space.md : 0;
  const sized = multiline && lines ? { minHeight: fixed, maxHeight: fixed } : undefined;
  return (
    <View style={styles.wrap}>
      {label ? (
        <ThemedText type="caps" color="fg2">
          {label}
        </ThemedText>
      ) : null}
      <TextInput
        ref={ref}
        placeholderTextColor={theme.fg3}
        multiline={multiline}
        selectTextOnFocus={autoFocus}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[styles.input, multiline && styles.multiline, sized, { backgroundColor: theme.panel2, color: theme.fg, borderColor }, style]}
        {...rest}
      />
      {error ? (
        <ThemedText type="small" color="over">
          {error}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Space.sm },
  input: {
    ...Type.body,
    height: Size.input,
    borderWidth: Size.hairline,
    borderRadius: Radius.control,
    paddingHorizontal: Space.lg,
    paddingVertical: 0,
  },
  multiline: { height: undefined, minHeight: Size.input * 4, paddingVertical: Space.md, textAlignVertical: 'top' },
});
