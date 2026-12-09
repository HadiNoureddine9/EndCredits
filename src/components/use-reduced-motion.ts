import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

const query = '(prefers-reduced-motion: reduce)';

/** On web the answer is known synchronously, so the very first slide already respects it. */
function initial(): boolean {
  return Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(query).matches;
}

/** True when the system asks for less motion (`prefers-reduced-motion` on web). Slides then jump to their end. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(initial);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((on) => live && setReduced(on));
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => {
      live = false;
      sub?.remove();
    };
  }, []);
  return reduced;
}
