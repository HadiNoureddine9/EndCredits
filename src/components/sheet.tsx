import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MaxColumnWidth, Motion, Opacity, Radius, Size, Space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { useColumnFrame } from './column-frame';
import { ThemedText } from './themed-text';
import { useReducedMotion } from './use-reduced-motion';

type Props = {
  visible: boolean;
  title: string;
  onClose: () => void;
  /** While true the backdrop does nothing and Close needs a second tap, labelled "Discard". */
  dirty?: boolean;
  children: ReactNode;
};

/**
 * Slides up over the dark: `panel`, 20 radius top corners, a grabber, the title in `display`, Close in `fg2`.
 *
 * Taps must land from the first frame. So the modal itself never moves (its backdrop covers the window at once and
 * only fades, nothing falls through to the page underneath), and the panel sits over the column's frame (the rail
 * to its left stays dimmed) and rises only `Size.sheetRise` as it fades in over `Motion.sheet`: every chip and field
 * is already under the finger where it will end up. With reduced motion it is simply there.
 */
export function Sheet({ visible, title, onClose, dirty = false, children }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const column = useColumnFrame();
  const reduced = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(0));
  const [shown, setShown] = useState(visible);
  // Mount at once when asked to open; unmount only after the slide out has finished.
  if (visible && !shown) setShown(true);

  useEffect(() => {
    // Reduced motion: a zero-length timing, so the sheet is simply there (and gone) on the next frame.
    const slide = Animated.timing(progress, {
      toValue: visible ? 1 : 0,
      duration: reduced ? 0 : Motion.sheet,
      easing: visible ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    });
    slide.start(({ finished }) => {
      if (finished && !visible) setShown(false);
    });
    return () => slide.stop();
  }, [visible, reduced, progress]);
  const [armed, setArmed] = useState(false);
  const [wasDirty, setWasDirty] = useState(dirty);
  if (wasDirty !== dirty) {
    // Disarm whenever the form's dirtiness changes, so "Discard" never lingers.
    setWasDirty(dirty);
    setArmed(false);
  }

  function requestClose() {
    if (dirty && !armed) return setArmed(true);
    setArmed(false);
    onClose();
  }

  if (!shown) return null;
  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [Size.sheetRise, 0] });
  const backdrop = progress.interpolate({ inputRange: [0, 1], outputRange: [0, Opacity.backdrop] });

  return (
    <Modal visible transparent animationType="none" onRequestClose={requestClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.fill}>
        <Animated.View style={[styles.backdrop, { backgroundColor: theme.stage, opacity: backdrop }]} pointerEvents="none" />
        <Pressable style={styles.backdrop} onPress={dirty || !visible ? undefined : onClose} accessibilityLabel={dirty ? undefined : 'Close'} />
        <View style={[styles.align, column && { left: column.x, width: column.width }]} pointerEvents="box-none">
          <Animated.View
            pointerEvents={visible ? 'auto' : 'none'}
            style={[styles.panel, { backgroundColor: theme.panel, paddingBottom: Space.sheet + insets.bottom, opacity: progress, transform: [{ translateY }] }]}>
            <View style={[styles.grabber, { backgroundColor: theme.line }]} />
            <View style={styles.header}>
              <ThemedText type="displayTitle" numberOfLines={1} style={styles.title}>
                {title}
              </ThemedText>
              <Pressable onPress={requestClose} hitSlop={Space.md} accessibilityRole="button" style={({ pressed }) => pressed && styles.pressed}>
                <ThemedText color={armed ? 'over' : 'fg2'}>{armed ? 'Discard' : 'Close'}</ThemedText>
              </Pressable>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}>
              {children}
            </ScrollView>
          </Animated.View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  backdrop: { ...StyleSheet.absoluteFill },
  // Over the window by default, the column's frame once the Stage has measured it.
  align: { ...StyleSheet.absoluteFill, justifyContent: 'flex-end', alignItems: 'center' },
  panel: {
    width: '100%',
    maxWidth: MaxColumnWidth,
    maxHeight: '92%',
    borderTopLeftRadius: Radius.sheet,
    borderTopRightRadius: Radius.sheet,
    paddingTop: Space.sm,
  },
  grabber: {
    alignSelf: 'center',
    width: Size.grabberWidth,
    height: Size.grabberHeight,
    borderRadius: Size.grabberHeight / 2,
    marginBottom: Space.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Space.lg,
    paddingHorizontal: Space.sheet,
    paddingBottom: Space.lg,
  },
  title: { flexShrink: 1 },
  pressed: { opacity: Opacity.pressed },
  body: { paddingHorizontal: Space.sheet, paddingBottom: Space.sheet, gap: Space.section },
});
