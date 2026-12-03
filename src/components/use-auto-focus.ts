import { useEffect, type ComponentRef, type RefObject } from 'react';
import { type TextInput } from 'react-native';

import { Motion } from '@/constants/theme';

export type InputRef = ComponentRef<typeof TextInput>;

/**
 * Focus a field once its sheet has finished sliding in, and select its text so typing replaces it.
 * `autoFocus` on the input is unreliable when one sheet replaces another, so this is imperative.
 */
export function useAutoFocus(ref: RefObject<InputRef | null>, enabled: boolean | undefined) {
  useEffect(() => {
    if (!enabled) return;
    const timer = setTimeout(() => {
      const el = ref.current as (InputRef & { select?: () => void }) | null;
      if (!el) return;
      el.focus();
      el.select?.(); // web: DOM selection; native relies on `selectTextOnFocus`
    }, Motion.sheet);
    return () => clearTimeout(timer);
  }, [enabled, ref]);
}
