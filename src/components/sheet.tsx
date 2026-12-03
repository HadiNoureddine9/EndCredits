import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MaxColumnWidth, Opacity, Radius, Size, Space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

type Props = {
  visible: boolean;
  title: string;
  onClose: () => void;
  /** While true the backdrop does nothing and Close needs a second tap, labelled "Discard". */
  dirty?: boolean;
  children: ReactNode;
};

/** Slides up over the dark: `panel`, 20 radius top corners, a grabber, the title in `display`, Close in `fg2`. */
export function Sheet({ visible, title, onClose, dirty = false, children }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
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

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={requestClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.fill}>
        <Pressable
          style={[styles.backdrop, { backgroundColor: theme.stage }]}
          onPress={dirty ? undefined : onClose}
          accessibilityLabel={dirty ? undefined : 'Close'}
        />
        <View style={styles.align} pointerEvents="box-none">
          <View style={[styles.panel, { backgroundColor: theme.panel, paddingBottom: Space.sheet + insets.bottom }]}>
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
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  backdrop: { ...StyleSheet.absoluteFill, opacity: Opacity.backdrop },
  align: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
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
