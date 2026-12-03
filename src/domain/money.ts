/**
 * Money helpers. Everything is integer minor units; never use floats for arithmetic between amounts.
 *
 * The minor-unit count comes from a table bundled here, never from the engine's Intl data: Hermes on iOS and
 * ICU on web disagree for several currencies, and a stored integer must mean the same thing on every device.
 */
import type { AppData } from './types';

const ZERO_DIGITS = new Set(['BIF', 'CLP', 'DJF', 'GNF', 'IQD', 'ISK', 'JPY', 'KMF', 'KRW', 'LBP', 'PYG', 'RWF', 'UGX', 'UYI', 'VND', 'VUV', 'XAF', 'XOF', 'XPF']);
const THREE_DIGITS = new Set(['BHD', 'JOD', 'KWD', 'LYD', 'OMR', 'TND']);
const FOUR_DIGITS = new Set(['CLF', 'UYW']);

export function minorUnitsFor(currency: string): number {
  const c = currency.toUpperCase();
  if (ZERO_DIGITS.has(c)) return 0;
  if (THREE_DIGITS.has(c)) return 3;
  if (FOUR_DIGITS.has(c)) return 4;
  return 2;
}

export function isCurrencyCode(code: string): boolean {
  if (!/^[A-Z]{3}$/.test(code)) return false;
  try {
    new Intl.NumberFormat('en', { style: 'currency', currency: code });
    return true;
  } catch {
    return false;
  }
}

/**
 * Digits with at most one decimal point. Commas are thousands separators when a dot is present or when they sit
 * before exactly three digits ("1,234"); otherwise a comma is a decimal point, which many phone keyboards produce ("12,5").
 */
export function normalizeDecimal(input: string): string {
  let s = input.trim().replace(/\s/g, '').replace(/[^\d.,]/g, '');
  const commas = (s.match(/,/g) ?? []).length;
  const thousands = s.includes('.') || commas > 1 || /,\d{3}(?!\d)/.test(s);
  s = thousands ? s.replace(/,/g, '') : s.replace(',', '.');
  const i = s.indexOf('.');
  return i === -1 ? s : s.slice(0, i + 1) + s.slice(i + 1).replace(/\./g, '');
}

/** "12.50" -> 1250. Returns null if not a non-negative number or if it has more decimals than the currency. */
export function parseAmount(input: string, currency = 'USD'): number | null {
  if (input.includes('-')) return null;
  const digits = minorUnitsFor(currency);
  const s = normalizeDecimal(input);
  if (!/^\d*(\.\d*)?$/.test(s) || s === '' || s === '.') return null;
  const [whole = '0', frac = ''] = s.split('.');
  if (frac.length > digits) return null;
  const fracPadded = (frac + '0'.repeat(digits)).slice(0, digits);
  const value = Number(whole || '0') * 10 ** digits + Number(fracPadded || '0');
  return Number.isSafeInteger(value) ? value : null;
}

/** An exchange rate typed by the user. Positive finite number or null. */
export function parseRate(input: string): number | null {
  const s = normalizeDecimal(input);
  if (!/^\d*(\.\d*)?$/.test(s) || s === '' || s === '.') return null;
  const n = Number(s);
  return Number.isFinite(n) && n > 0 ? n : null;
}

interface SymbolInfo { symbol: string; before: boolean; spaced: boolean }
const symbolCache = new Map<string, SymbolInfo>();

/** Where the engine puts the currency symbol for this code, e.g. "$" before, "LBP " before with a space. */
function symbolInfo(currency: string): SymbolInfo {
  const cached = symbolCache.get(currency);
  if (cached) return cached;
  let info: SymbolInfo;
  try {
    const sample = new Intl.NumberFormat('en', { style: 'currency', currency, minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(1);
    const symbol = sample.replace(/[\d\s.,]/g, '');
    const before = sample.indexOf(symbol) < sample.indexOf('1');
    const spaced = /\s/.test(sample);
    info = { symbol: symbol || currency, before, spaced };
  } catch {
    info = { symbol: currency, before: false, spaced: true };
  }
  symbolCache.set(currency, info);
  return info;
}

function groupDigits(whole: string): string {
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * Formats minor units. Compact notation and the sign are produced here, not by Intl, because Hermes ignores
 * those options. Output is always symbol + grouped digits, e.g. "$1,234.50", "-LBP 1,500,000", "+$12.5K".
 */
export function formatMoney(
  amountMinor: number,
  currency = 'USD',
  opts: { signed?: boolean; compact?: boolean } = {},
): string {
  const digits = minorUnitsFor(currency);
  const negative = amountMinor < 0;
  const abs = Math.abs(amountMinor);
  let number: string;

  if (opts.compact && abs >= 1000 * 10 ** digits) {
    const major = abs / 10 ** digits;
    const [n, suffix] = major >= 1e9 ? [1e9, 'B'] : major >= 1e6 ? [1e6, 'M'] : [1e3, 'K'];
    const scaled = major / n;
    const fixed = scaled < 100 ? scaled.toFixed(1).replace(/\.0$/, '') : Math.round(scaled).toString();
    number = groupDigits(fixed.split('.')[0]) + (fixed.includes('.') ? '.' + fixed.split('.')[1] : '') + suffix;
  } else {
    const whole = Math.floor(abs / 10 ** digits).toString();
    const frac = digits ? (abs % 10 ** digits).toString().padStart(digits, '0') : '';
    number = groupDigits(whole) + (digits ? '.' + frac : '');
  }

  const { symbol, before, spaced } = symbolInfo(currency);
  const body = before ? `${symbol}${spaced ? ' ' : ''}${number}` : `${number}${spaced ? ' ' : ''}${symbol}`;
  const sign = negative ? '-' : opts.signed && amountMinor > 0 ? '+' : '';
  return sign + body;
}

/** 1250 -> "12.50" for editing in a text field. Trailing ".00" is kept; callers may trim it. */
export function toEditable(amountMinor: number, currency = 'USD'): string {
  if (amountMinor === 0) return '';
  const digits = minorUnitsFor(currency);
  return (amountMinor / 10 ** digits).toFixed(digits);
}

/** Convert minor units between currencies at `rate` units of `to` per unit of `from`. Display only; never stored. */
export function convertMinor(amountMinor: number, from: string, to: string, rate: number): number {
  const major = amountMinor / 10 ** minorUnitsFor(from);
  return Math.round(major * rate * 10 ** minorUnitsFor(to));
}

/** When the Home Currency changes to one with a different minor-unit count, every stored integer must be rescaled to keep its value. */
export function rescaleAmounts(data: AppData, fromCurrency: string, toCurrency: string): AppData {
  const delta = minorUnitsFor(toCurrency) - minorUnitsFor(fromCurrency);
  if (delta === 0) return data;
  const scale = (n: number) => (delta > 0 ? n * 10 ** delta : Math.round(n / 10 ** -delta));
  return {
    ...data,
    recurring: data.recurring.map((r) => ({ ...r, amountMinor: scale(r.amountMinor) })),
    months: Object.fromEntries(
      Object.entries(data.months).map(([k, m]) => [k, { ...m, entries: m.entries.map((e) => ({ ...e, amountMinor: scale(e.amountMinor) })) }]),
    ),
  };
}
