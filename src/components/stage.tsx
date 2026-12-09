import { useState, type ReactNode } from 'react';
import { Platform, StyleSheet, View, useWindowDimensions, type LayoutChangeEvent } from 'react-native';

import { MaxColumnWidth, Radius, Shadow, Size, Space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ColumnFrameContext, type ColumnFrame } from './column-frame';
import { MonthsRail, useRail } from './months-drawer';

/**
 * Phone-shaped everywhere. On a wide web window the app is one column, max 420, radius 36, on the
 * darker stage with a soft shadow; past `Breakpoint.rail` the Months rail stands left of it. On a phone
 * the column is edge to edge. The column's frame is measured and shared, so sheets open over the column, not the window.
 */
export function Stage({ children, rail = false }: { children: ReactNode; rail?: boolean }) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const wide = Platform.OS === 'web' && width > MaxColumnWidth + Space.stage * 2;
  const railFits = useRail();
  const showRail = rail && railFits;
  const [frame, setFrame] = useState<ColumnFrame | null>(null);
  function measure(e: LayoutChangeEvent) {
    const { x, width: w } = e.nativeEvent.layout;
    if (frame?.x !== x || frame?.width !== w) setFrame({ x, width: w });
  }
  return (
    <ColumnFrameContext value={frame}>
      <View style={[styles.stage, { backgroundColor: theme.stage }, wide && styles.stageWide]}>
        {showRail && <MonthsRail />}
        <View onLayout={measure} style={[styles.column, { backgroundColor: theme.bg }, wide && [styles.columnWide, { borderColor: theme.line }]]}>
          {children}
        </View>
      </View>
    </ColumnFrameContext>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, minHeight: 0, flexDirection: 'row', justifyContent: 'center', alignItems: 'stretch' },
  stageWide: { paddingVertical: Space.stage, gap: Space.stage },
  column: { flex: 1, minHeight: 0, maxWidth: MaxColumnWidth, overflow: 'hidden' },
  columnWide: { borderRadius: Radius.column, borderWidth: Size.hairline, boxShadow: Shadow.column },
});
