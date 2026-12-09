/**
 * Every token in DESIGN.md, and nothing else. Components reference these; no hex, size or
 * spacing literal lives anywhere outside this file. Single dark theme.
 */
import '@/global.css';

import { Platform, type TextStyle } from 'react-native';

export const Colors = {
  /** Behind the phone column on wide screens. */
  stage: '#09090B',
  /** Page. */
  bg: '#0F0E10',
  /** Posters, sheets. */
  panel: '#161518',
  /** Quiet buttons, inputs. */
  panel2: '#1D1B1F',
  /** Text and amounts. */
  fg: '#F3EEE6',
  /** Labels, subtitles. */
  fg2: '#9A948C',
  /** Year markers, ruler labels, hints. */
  fg3: '#5A5650',
  /** Separators, unlit ruler marks, borders. */
  line: '#26232A',
  /** The accent: primary button, lit ruler, selected state. */
  lamp: '#FFB347',
  /** Glow behind hero numbers and the primary button. */
  lampSoft: 'rgba(255,179,71,0.16)',
  /** Text on the accent. */
  onLamp: '#1A1206',
  /** Money in. */
  in: '#8FD0A0',
  /** Overspent. */
  over: '#FF6A5C',
} as const;

export type ColorToken = keyof typeof Colors;
export type Theme = typeof Colors;

/**
 * Derived colors from the approved mock (docs/ux/cinematic-mock.html) that DESIGN.md's table does
 * not name: the warm centre of the two radial glows, the poster hover border, and the tint of a
 * category colour behind its icon.
 */
export const Derived = {
  /** Centre of the glow behind the month hero (mock: `.hero` gradient). */
  heroGlow: '#2A2117',
  /** Centre of the glow on the live poster (mock: `.poster.now` gradient). */
  posterGlow: '#1F1A14',
  /** Poster border while hovered. */
  hoverLine: '#3A3640',
  /** Icon circle behind a selected chip's glyph, on `lamp`. */
  onLampSoft: 'rgba(26,18,6,0.18)',
  /** Hex alpha appended to a category colour for the circle behind its icon (0.16). */
  tintAlpha: '29',
} as const;

/** Family names as registered with expo-font (see `constants/fonts.ts`), with real CSS fallbacks on web. */
const family = (name: string, fallback: string) => (Platform.OS === 'web' ? `${name}, ${fallback}` : name);

export const Fonts = {
  display: family('BodoniModa', '"Bodoni 72", Didot, Georgia, serif'),
  num: family('BarlowCondensed', '"Arial Narrow", "Helvetica Neue", Arial, sans-serif'),
  text: family('Barlow', '"Helvetica Neue", Arial, sans-serif'),
} as const;

const tabular: TextStyle['fontVariant'] = ['tabular-nums'];
const display: TextStyle = { fontFamily: Fonts.display, fontStyle: 'italic', fontWeight: '400' };
const num: TextStyle = { fontFamily: Fonts.num, fontVariant: tabular };
const caps: TextStyle = { fontFamily: Fonts.num, fontWeight: '600', textTransform: 'uppercase' };
const text: TextStyle = { fontFamily: Fonts.text, fontWeight: '400' };

/** The type scale from DESIGN.md "Type". Tracking is given there in em; here it is in points. */
export const Type = {
  /** Month name on the live poster. */
  displayLive: { ...display, fontSize: 40, lineHeight: 40, letterSpacing: -0.4 },
  /** Month name on a finished poster. */
  displayDone: { ...display, fontSize: 30, lineHeight: 30, letterSpacing: -0.3 },
  /** Month name in the month hero. */
  displayHero: { ...display, fontSize: 44, lineHeight: 44, letterSpacing: -0.4 },
  /** Sheet titles. */
  displayTitle: { ...display, fontSize: 26, lineHeight: 30 },
  /** Year markers. */
  year: { ...display, fontSize: 15, lineHeight: 20 },

  /** The number in the month hero. */
  heroNum: { ...num, fontWeight: '700', fontSize: 96, lineHeight: 88, letterSpacing: -2 },
  /** "Saved so far" at the top of Analytics (`heroNum` at 56). */
  analyticsNum: { ...num, fontWeight: '700', fontSize: 56, lineHeight: 52, letterSpacing: -1.2 },
  /** The number on the live poster. */
  posterNum: { ...num, fontWeight: '700', fontSize: 76, lineHeight: 72, letterSpacing: -1.5 },
  /** The number on a finished poster (mock: 36px). */
  posterNumDone: { ...num, fontWeight: '700', fontSize: 36, lineHeight: 34, letterSpacing: -0.7 },
  /** Saved so far. */
  savedNum: { ...num, fontWeight: '700', fontSize: 26, lineHeight: 26 },
  /** The three stats in the hero. */
  statNum: { ...num, fontWeight: '600', fontSize: 22, lineHeight: 26 },
  /** Row amounts. */
  num: { ...num, fontWeight: '600', fontSize: 20, lineHeight: 24 },
  /** The total on an In or Out summary card (`num` at 28). */
  summaryNum: { ...num, fontWeight: '600', fontSize: 28, lineHeight: 32 },

  /** Status line. */
  statusCaps: { ...caps, fontSize: 15, lineHeight: 20, letterSpacing: 0.9 },
  /** Buttons and the title on an add card. */
  buttonCaps: { ...caps, fontWeight: '700', fontSize: 17, lineHeight: 20, letterSpacing: 1.4 },
  /** The "Months" back link and the Months button. */
  backCaps: { ...caps, fontWeight: '500', fontSize: 14, lineHeight: 20, letterSpacing: 1.4 },
  /** Section labels, poster tags, field labels. */
  caps: { ...caps, fontSize: 11, lineHeight: 14, letterSpacing: 1.3 },
  /** Day labels under the hero ruler. */
  rulerCaps: { ...caps, fontWeight: '500', fontSize: 11, lineHeight: 14, letterSpacing: 1.1 },

  /** Row titles, inputs, sentences. */
  body: { ...text, fontSize: 15, lineHeight: 20 },
  bodyStrong: { ...text, fontWeight: '600', fontSize: 15, lineHeight: 20 },
  /** The allowance line on a poster (mock: 14px). */
  posterSub: { ...text, fontSize: 14, lineHeight: 20 },
  posterSubStrong: { ...text, fontWeight: '600', fontSize: 14, lineHeight: 20, fontVariant: tabular },
  /** Subtitles. */
  small: { ...text, fontSize: 13, lineHeight: 18 },
  smallStrong: { ...text, fontWeight: '500', fontSize: 13, lineHeight: 18, fontVariant: tabular },
} as const satisfies Record<string, TextStyle>;

export type TypeToken = keyof typeof Type;

/** 4pt grid. */
export const Space = {
  unit: 4,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  /** Page gutter inside the column. */
  gutter: 22,
  /** Around posters. */
  posterGutter: 14,
  /** Inside a poster. */
  poster: 18,
  /** Between posters in the strip. */
  strip: 10,
  sheet: 20,
  section: 22,
  /** Inside an add card. */
  card: 14,
  /** Vertical padding of a row. */
  row: 11,
  /** The stage around the phone column on wide screens. */
  stage: 16,
} as const;

export const Radius = {
  poster: 18,
  sheet: 20,
  control: 14,
  column: 36,
  mark: 2,
  strip: 3,
} as const;

export const Size = {
  rowMin: 50,
  button: 52,
  input: 52,
  grabberWidth: 36,
  grabberHeight: 4,
  /**
   * How far a sheet rises as it fades in. Kept under half the smallest target in a sheet (a 40 chip), so a tap aimed
   * at where a chip or field will be lands on it even on the first frame.
   */
  sheetRise: 12,
  /** Day ruler marks: poster, hero; today is taller by `rulerLift`. */
  rulerMark: 10,
  rulerMarkHero: 12,
  rulerLift: 4,
  rulerGap: 3,
  strip: 5,
  stripGap: 2,
  categoryCircle: 28,
  categoryGlyph: 14,
  chipCircle: 22,
  chipGlyph: 12,
  iconTarget: 44,
  chevron: 10,
  chevronThickness: 2,
  hairline: 1,
  sparkWidth: 120,
  sparkHeight: 34,
  sparkStroke: 2,
  sparkDot: 6,
  /** The climbing line drawn large on Analytics: height, stroke and point size. */
  chartHeight: 120,
  chartStroke: 3,
  chartDot: 8,
  /** The invisible blob whose shadow is a radial glow. */
  glowBlob: 1,
  /** The drawer on a phone and the rail on a wide screen. */
  rail: 300,
  /** The three-line glyph on Home's "Menu" button. */
  menuGlyph: 18,
  /** Icons on the drawer's nav rows, and the bar that marks the current page's row. */
  navGlyph: 20,
  navMark: 3,
  /** How far back "Add a past month" offers: two years. */
  pastMonths: 24,
  /** One day in the day grid the "Other" date option reveals. */
  dayCell: 40,
  /** Visible lines of the Note field on an Entry. */
  noteLines: 3,
} as const;

/** Window widths at which the layout changes. */
export const Breakpoint = {
  /** Wider than this the drawer is a persistent rail left of the column. */
  rail: 900,
} as const;

/**
 * Sheets rise and fade in; this is how long (under 250), and how long to wait before focusing a field inside one. `disarm`: how long a
 * destructive button stays on its second-tap title. `notice`: how long a one-line confirmation stays on screen.
 */
export const Motion = { sheet: 220, drawer: 260, fade: 400, hover: 250, disarm: 3000, notice: 4000 } as const;

/**
 * Character counts past which money changes how it fits. `stat` and `meta`: compact notation ("$1.3M") in stats, the
 * Saved line and poster meta. `big`: the whole part of a hero or poster number; past it, every poster and hero goes
 * compact the same way. `row`: row amounts and section totals shrink instead, never compact. `amount`: the amount
 * field shrinks as more digits are typed.
 */
export const Fit = { stat: 10, row: 11, meta: 10, big: 11, amount: 8 } as const;

/** Floors, as a share of the base size, for text that shrinks to fit; and the width of a condensed numeral in em. */
export const Scale = { minRow: 0.7, minInput: 0.5, condensedGlyph: 0.47 } as const;

/** Tabular numerals for any text that is money but not in a money type style. */
export const Tabular: TextStyle = { fontVariant: tabular };

export const Opacity = {
  pressed: 0.6,
  disabled: 0.4,
  backdrop: 0.6,
  /** Lit ruler marks. */
  lit: 0.8,
  /** The hint line on the accent add card. */
  hint: 0.72,
} as const;

/** Box and text shadows. The only glows in the app. */
export const Shadow = {
  column: '0 40px 120px rgba(0,0,0,0.6)',
  primary: `0 10px 40px ${Colors.lampSoft}`,
  heroGlow: `0 0 150px 110px ${Derived.heroGlow}`,
  posterGlow: `0 0 120px 70px ${Derived.posterGlow}`,
  heroText: { textShadowColor: Colors.lampSoft, textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 60 },
  posterText: { textShadowColor: Colors.lampSoft, textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 40 },
} as const;

/** Phone-shaped everywhere: the whole app is one column this wide at most. */
export const MaxColumnWidth = 420;
