import { StyleSheet } from 'react-native';

import { Scale, Type } from '@/constants/theme';
import { useFormatMoney } from '@/hooks/use-format-money';

import { ThemedText, type ThemedTextProps } from './themed-text';

type Props = Omit<ThemedTextProps, 'children'> & {
  amount: number;
  /** `income`: money in, always `in`. `neutral`: `fg`, `over` only below zero. */
  tone?: 'neutral' | 'income';
  signed?: boolean;
  /** Stats, Saved line, poster meta: switch to compact notation when the string is longer than this many characters. */
  fit?: number;
  /** Rows, section totals, category bars: never compact. Past this many characters the font shrinks (to `Scale.minRow`), then wraps. */
  shrink?: number;
  /** Drop the cents, as on the Saved line and poster meta. */
  whole?: boolean;
};

/** Money in the display currency, tabular, colored only when DESIGN.md says so. */
export function MoneyText({ amount, tone = 'neutral', signed, fit, shrink, whole, type = 'num', color, style, ...rest }: Props) {
  const format = useFormatMoney();
  const resolved = color ?? (tone === 'income' ? 'in' : amount < 0 ? 'over' : 'fg');
  const standard = format(amount, { signed });
  const fitted = fit && standard.length > fit ? format(amount, { signed, compact: true }) : standard;
  const text = whole ? wholeUnits(fitted) : fitted;

  const over = shrink ? text.length / shrink : 1;
  const ratio = over > 1 ? Math.max(Scale.minRow, 1 / over) : 1;
  const base = Type[type];
  const scaled = ratio < 1 ? { fontSize: base.fontSize * ratio, lineHeight: base.lineHeight * ratio } : undefined;
  // Still too long at the floor: let it wrap rather than hide digits.
  const lines = over > 1 / Scale.minRow ? undefined : 1;

  return (
    <ThemedText type={type} color={resolved} numberOfLines={lines} style={[shrink ? styles.row : undefined, scaled, style]} {...rest}>
      {text}
    </ThemedText>
  );
}

/** "$1,324.50" -> "$1,324"; compact strings like "$1.3M" keep their fraction. */
export function wholeUnits(text: string): string {
  return text.replace(/\.\d{2,}$/, '');
}

const styles = StyleSheet.create({ row: { flexShrink: 1, textAlign: 'right' } });
