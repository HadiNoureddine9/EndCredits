import { useRef, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Fit, Scale, Size, Space, Type } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';
import { useAutoFocus, type InputRef } from './use-auto-focus';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  /** ISO code; its symbol is shown as the prefix. */
  currency: string;
  autoFocus?: boolean;
  /** Inline error under the field. */
  error?: string | null;
  /** One `small` line under the field, e.g. "Entered in USD". */
  note?: string;
  /** Return on the keyboard. */
  onSubmit?: () => void;
};

/**
 * The first field of every sheet: the amount at `posterNum` size, the currency symbol in `fg2`, a rule under it.
 * Past `Fit.amount` digits the type shrinks (to `Scale.minInput`) so what was typed is never clipped.
 */
export function AmountField({ value, onChangeText, currency, autoFocus, error, note, onSubmit }: Props) {
  const theme = useTheme();
  const ref = useRef<InputRef>(null);
  const [focused, setFocused] = useState(false);
  useAutoFocus(ref, autoFocus);
  const ratio = value.length > Fit.amount ? Math.max(Scale.minInput, Fit.amount / value.length) : 1;
  const sized = ratio < 1 ? { fontSize: Type.posterNum.fontSize * ratio } : undefined;
  return (
    <View style={styles.wrap}>
      <ThemedText type="caps" color="fg2">
        Amount
      </ThemedText>
      <View style={styles.line}>
        <ThemedText type="posterNum" color="fg2">
          {currencySymbol(currency)}
        </ThemedText>
        <TextInput
          ref={ref}
          value={value}
          onChangeText={(t) => onChangeText(digitsOnly(t))}
          placeholder="0"
          placeholderTextColor={theme.fg3}
          keyboardType="decimal-pad"
          inputMode="decimal"
          returnKeyType="done"
          onSubmitEditing={onSubmit}
          blurOnSubmit={false}
          selectTextOnFocus
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          accessibilityLabel="Amount"
          style={[styles.input, sized, { color: theme.fg }]}
        />
      </View>
      <View style={[styles.rule, { backgroundColor: error ? theme.over : focused ? theme.lamp : theme.line }]} />
      {error ? (
        <ThemedText type="small" color="over">
          {error}
        </ThemedText>
      ) : note ? (
        <ThemedText type="small" color="fg2">
          {note}
        </ThemedText>
      ) : null}
    </View>
  );
}

/** Digits and at most one decimal separator; everything else is dropped as it is typed. */
function digitsOnly(text: string): string {
  const cleaned = text.replace(/,/g, '.').replace(/[^\d.]/g, '');
  const [whole, ...rest] = cleaned.split('.');
  return rest.length ? `${whole}.${rest.join('')}` : whole;
}

/** "1200.00" -> "1200" for editing; keeps real fractions like "12.50". */
export function editable(text: string): string {
  return text.replace(/\.0+$/, '');
}

function currencySymbol(currency: string): string {
  try {
    const part = new Intl.NumberFormat('en', { style: 'currency', currency, currencyDisplay: 'narrowSymbol' })
      .formatToParts(0)
      .find((p) => p.type === 'currency');
    return part?.value ?? currency;
  } catch {
    return currency;
  }
}

const styles = StyleSheet.create({
  wrap: { gap: Space.sm },
  line: { flexDirection: 'row', alignItems: 'center', gap: Space.sm },
  input: { ...Type.posterNum, flex: 1, padding: 0, margin: 0, minWidth: 0 },
  rule: { height: Size.hairline },
});
