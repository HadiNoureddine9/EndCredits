import { StyleSheet, View } from 'react-native';

import { Shadow, Size } from '@/constants/theme';

/**
 * The single radial glow DESIGN.md allows: an invisible point whose large soft shadow lights the
 * area behind a hero number. Positioned by its parent with `top`/`left` as percentages.
 */
export function Glow({ kind, left, top }: { kind: 'hero' | 'poster'; left: `${number}%`; top: `${number}%` }) {
  return <View pointerEvents="none" style={[styles.blob, { left, top, boxShadow: kind === 'hero' ? Shadow.heroGlow : Shadow.posterGlow }]} />;
}

const styles = StyleSheet.create({
  blob: { position: 'absolute', width: Size.glowBlob, height: Size.glowBlob, borderRadius: Size.glowBlob },
});
