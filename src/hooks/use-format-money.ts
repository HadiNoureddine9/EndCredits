import { useCallback } from 'react';

import { convertMinor, formatMoney } from '@/domain/money';
import { useSettings } from '@/store/use-store';

/** Formats Home Currency minor units in whichever currency the user chose to display. */
export function useFormatMoney() {
  const { homeCurrency, localCurrency, localRate, display } = useSettings();
  const showLocal = display === 'local' && localCurrency && localRate;
  return useCallback(
    (amountMinor: number, opts: { signed?: boolean; compact?: boolean } = {}) =>
      showLocal
        ? formatMoney(convertMinor(amountMinor, homeCurrency, localCurrency, localRate), localCurrency, opts)
        : formatMoney(amountMinor, homeCurrency, opts),
    [homeCurrency, localCurrency, localRate, showLocal],
  );
}
