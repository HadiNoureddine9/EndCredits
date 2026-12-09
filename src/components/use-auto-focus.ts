import { useEffect, type ComponentRef, type RefObject } from 'react';
import { Platform, TextInput } from 'react-native';

import { Motion } from '@/constants/theme';

export type InputRef = ComponentRef<typeof TextInput>;

/** Whether the user has already put the cursor in some other field. */
function otherFieldFocused(el: InputRef): boolean {
  if (Platform.OS === 'web') {
    const active = typeof document === 'undefined' ? null : document.activeElement;
    const tag = active?.tagName;
    return active !== (el as unknown) && (tag === 'INPUT' || tag === 'TEXTAREA');
  }
  const focused = TextInput.State.currentlyFocusedInput();
  return focused != null && focused !== el;
}

/**
 * Focus a field once its sheet has finished sliding in, and select its text so typing replaces it.
 * `autoFocus` on the input is unreliable when one sheet replaces another, so this is imperative.
 * If the user tapped into another field during the slide, that field keeps the focus: the first tap always wins.
 */
export function useAutoFocus(ref: RefObject<InputRef | null>, enabled: boolean | undefined) {
  useEffect(() => {
    if (!enabled) return;
    const timer = setTimeout(() => {
      const el = ref.current as (InputRef & { select?: () => void }) | null;
      if (!el || otherFieldFocused(el)) return;
      el.focus();
      el.select?.(); // web: DOM selection; native relies on `selectTextOnFocus`
    }, Motion.sheet);
    return () => clearTimeout(timer);
  }, [enabled, ref]);
}
