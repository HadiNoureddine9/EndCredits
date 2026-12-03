import { type ComponentRef, type ReactNode, type RefObject } from 'react';
import { ScrollView, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  /** Rendered outside the scroll view, pinned to the bottom: the slate. Content pads to clear it. */
  slate?: ReactNode;
  scrollRef?: RefObject<ComponentRef<typeof ScrollView> | null>;
  onScroll?: (e: NativeSyntheticEvent<NativeScrollEvent>) => void;
  children: ReactNode;
};

/** The page: `bg`, content scrolls, the slate floats over the bottom. Screens set their own gutters. */
export function Screen({ slate, scrollRef, onScroll, children }: Props) {
  const theme = useTheme();
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]} edges={['top', 'left', 'right']}>
      <ScrollView
        ref={scrollRef}
        onScroll={onScroll}
        scrollEventThrottle={32}
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: slate ? Space.slateClearance : Space.gutter }}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic">
        {children}
      </ScrollView>
      {slate ? <View style={styles.slate}>{slate}</View> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // `minHeight: 0` keeps every link of the chain bounded, so the ScrollView scrolls instead of growing to its content.
  safe: { flex: 1, minHeight: 0 },
  scroll: { flex: 1, minHeight: 0 },
  slate: { position: 'absolute', left: Space.posterGutter, right: Space.posterGutter, bottom: Space.slateBottom },
});
