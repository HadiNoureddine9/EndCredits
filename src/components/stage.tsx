import { type ReactNode } from 'react';
import { Platform, StyleSheet, View, useWindowDimensions } from 'react-native';

import { MaxColumnWidth, Radius, Shadow, Size, Space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/**
 * Phone-shaped everywhere. On a wide web window the app is one column, max 420, radius 36, on the
 * darker stage with a soft shadow; on a phone it is edge to edge.
 */
export function Stage({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const wide = Platform.OS === 'web' && width > MaxColumnWidth + Space.stage * 2;
  return (
    <View style={[styles.stage, { backgroundColor: theme.stage }, wide && styles.stageWide]}>
      <View style={[styles.column, { backgroundColor: theme.bg }, wide && [styles.columnWide, { borderColor: theme.line }]]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, minHeight: 0, alignItems: 'center' },
  stageWide: { paddingVertical: Space.stage },
  column: { flex: 1, minHeight: 0, width: '100%', maxWidth: MaxColumnWidth, overflow: 'hidden' },
  columnWide: { borderRadius: Radius.column, borderWidth: Size.hairline, boxShadow: Shadow.column },
});
