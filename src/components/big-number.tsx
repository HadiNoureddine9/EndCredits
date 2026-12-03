import { StyleSheet, View, type TextStyle } from 'react-native';

import { Fit, Scale, Shadow, Type, type ColorToken } from '@/constants/theme';
import { useFormatMoney } from '@/hooks/use-format-money';

import { ThemedText } from './themed-text';

type Props = {
  amount: number;
  /** `hero` 96px, `live` 76px, `done` 36px. */
  size: 'hero' | 'live' | 'done';
  /** Width available to the number; it shrinks to fit rather than wrap. */
  width: number;
  /** Negative amounts read "−$140" in `over`. */
  color?: ColorToken;
  glow?: boolean;
};

const MINUS = '−';

/**
 * A poster-scale amount: cents at half size in `fg2`, aligned to the top. Never wraps. One rule for every
 * poster and hero: every digit is shown, shrinking to fit the column, while the whole part is at most
 * `Fit.big` characters; past that the number goes compact ("LBP 151.7M") at whatever size fits.
 */
export function BigNumber({ amount, size, width, color, glow }: Props) {
  const format = useFormatMoney();
  const base = size === 'hero' ? Type.heroNum : size === 'live' ? Type.posterNum : Type.posterNumDone;
  const negative = amount < 0;
  const sign = negative ? MINUS : '';
  const tone: ColorToken = color ?? (negative ? 'over' : 'fg');

  const standard = split(format(Math.abs(amount)));
  const compact = standard.whole.length > Fit.big;
  const whole = sign + (compact ? format(Math.abs(amount), { compact: true }) : standard.whole);
  const cents = compact ? '' : standard.cents;
  const fontSize = fitSize(whole, cents, base.fontSize, width);
  const ratio = fontSize / base.fontSize;
  const main: TextStyle = { fontSize, lineHeight: base.lineHeight * ratio, letterSpacing: base.letterSpacing * ratio };
  const half: TextStyle = { fontSize: fontSize / 2, lineHeight: (base.lineHeight * ratio) / 2, letterSpacing: 0 };
  const shadow = glow ? (size === 'hero' ? Shadow.heroText : Shadow.posterText) : undefined;

  return (
    <View style={styles.line} accessibilityLabel={format(amount)}>
      {/* No `numberOfLines` here: on web it clips the text-shadow to a box. The size fit keeps it on one line. */}
      <ThemedText type={size === 'hero' ? 'heroNum' : size === 'live' ? 'posterNum' : 'posterNumDone'} color={tone} style={[main, shadow]}>
        {whole}
      </ThemedText>
      {cents ? (
        <ThemedText type={size === 'hero' ? 'heroNum' : size === 'live' ? 'posterNum' : 'posterNumDone'} color="fg2" style={[half, styles.cents]} numberOfLines={1}>
          {cents}
        </ThemedText>
      ) : null}
    </View>
  );
}

/** "$1,675.50" -> whole "$1,675", cents ".50". Zero cents and currencies without minor units show none. */
function split(text: string): { whole: string; cents: string } {
  const m = /^(.*)(\.\d+)$/.exec(text);
  return m && /[1-9]/.test(m[2]) ? { whole: m[1], cents: m[2] } : { whole: m ? m[1] : text, cents: '' };
}

/** Largest font size, up to `base`, at which the condensed digits fit in `width`. */
function fitSize(whole: string, cents: string, base: number, width: number): number {
  const ems = estimate(whole) + estimate(cents) / 2;
  if (ems === 0 || width <= 0) return base;
  return Math.min(base, Math.floor(width / ems));
}

/** Width in em of a string set in the condensed numeral face. */
function estimate(text: string): number {
  let ems = 0;
  for (const ch of text) {
    if (ch === '.' || ch === ',') ems += 0.22;
    else if (ch === ' ') ems += 0.2;
    else ems += Scale.condensedGlyph;
  }
  return ems;
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'flex-start' },
  cents: { paddingTop: 2 },
});

