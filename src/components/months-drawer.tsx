import { usePathname, useRouter } from 'expo-router';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { Animated, Modal, Platform, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Breakpoint, MaxColumnWidth, Motion, Opacity, Radius, Size, Space } from '@/constants/theme';
import { currentMonth, yearOf } from '@/domain/dates';
import { closedMonths } from '@/domain/history';
import { monthTotals, spentByCategory } from '@/domain/month';
import type { MonthKey } from '@/domain/types';
import { useTheme } from '@/hooks/use-theme';
import { useStore } from '@/store/use-store';

import { Button } from './button';
import { PastMonthSheet } from './past-month-sheet';
import { Poster } from './poster';
import { SavedLine } from './saved-line';
import { ThemedText } from './themed-text';
import { YearMarker } from './year-marker';
import { YearSheet } from './year-sheet';

/** Wider than `Breakpoint.rail` on web the drawer is a persistent rail left of the column. */
export function useRail(): boolean {
  const { width } = useWindowDimensions();
  return Platform.OS === 'web' && width > Breakpoint.rail;
}

/** Set by a finished Month's "Months" link so Home opens the drawer when it comes back into focus. */
let reopen = false;
export function requestDrawer() {
  reopen = true;
}
export function consumeDrawerRequest(): boolean {
  const r = reopen;
  reopen = false;
  return r;
}

/** Width inside a poster in the drawer, for the number to fit. */
const posterWidth = Size.rail - (Space.posterGutter + Space.poster + Size.hairline) * 2;

/**
 * The drawer's content: "Saved so far" with the climbing line, then year markers and finished posters newest first,
 * then "Add a past month". The Live Month is not here; Home is the Live Month.
 */
function MonthsList({ onOpen, onClose }: { onOpen: (m: MonthKey) => void; onClose?: () => void }) {
  const data = useStore((s) => s.data);
  const current = currentMonth();
  const defaultTarget = data.settings.savingsTargetMinor ?? 0;
  const finished = useMemo(() => closedMonths(data, current), [data, current]);
  // Running total after each finished month, oldest first: the points of the Saved line.
  const history = useMemo(
    () => [...finished].reverse().reduce<number[]>((acc, m) => [...acc, (acc[acc.length - 1] ?? 0) + monthTotals(m).remaining], []),
    [finished],
  );
  const saved = history[history.length - 1] ?? 0;
  const [year, setYear] = useState<number | null>(null);
  const [past, setPast] = useState(false);

  return (
    <>
      <View style={styles.header}>
        <ThemedText type="displayTitle">Months</ThemedText>
        {onClose && (
          <Pressable onPress={onClose} hitSlop={Space.md} accessibilityRole="button" accessibilityLabel="Close" style={({ pressed }) => pressed && styles.pressed}>
            <ThemedText color="fg2">Close</ThemedText>
          </Pressable>
        )}
      </View>
      <SavedLine saved={saved} history={history} />
      {finished.length === 0 ? (
        <ThemedText type="small" color="fg2" style={styles.empty}>
          No finished Month yet. This month becomes a poster here when it ends.
        </ThemedText>
      ) : (
        finished.map((m, i) => {
          const y = yearOf(m.key);
          const previous = i === 0 ? null : yearOf(finished[i - 1].key);
          return (
            <Fragment key={m.key}>
              {y !== previous && <YearMarker year={y} onPress={() => setYear(y)} />}
              <Poster month={m.key} totals={monthTotals(m, defaultTarget)} byCategory={spentByCategory(m)} width={posterWidth} onPress={() => onOpen(m.key)} />
            </Fragment>
          );
        })
      )}
      <View style={styles.past}>
        <Button title="Add a past month" variant="quiet" onPress={() => setPast(true)} />
      </View>
      {year !== null && <YearSheet year={year} onClose={() => setYear(null)} />}
      {past && <PastMonthSheet onPick={onOpen} onClose={() => setPast(false)} />}
    </>
  );
}

/** Opens a finished Month. From inside a Month the page is replaced, so "Months" always leads back to Home. */
function useOpenMonth() {
  const router = useRouter();
  const pathname = usePathname();
  return (m: MonthKey) => {
    const target = { pathname: '/month', params: { m } } as const;
    if (pathname === '/month') router.replace(target);
    else router.push(target);
  };
}

/** The persistent rail on wide screens, left of the phone column. */
export function MonthsRail() {
  const theme = useTheme();
  const open = useOpenMonth();
  return (
    <View style={[styles.rail, { backgroundColor: theme.bg, borderColor: theme.line }]}>
      <ScrollView contentContainerStyle={styles.list}>
        <MonthsList onOpen={open} />
      </ScrollView>
    </View>
  );
}

/** On phones: slides in from the left over Home. The backdrop, Close and opening a Month all close it. */
export function MonthsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const openMonth = useOpenMonth();
  const [shown, setShown] = useState(open);
  const [progress] = useState(() => new Animated.Value(0));
  // Mount at once when asked to open; unmount only after the slide out has finished.
  if (open && !shown) setShown(true);

  useEffect(() => {
    const slide = Animated.timing(progress, { toValue: open ? 1 : 0, duration: Motion.drawer, useNativeDriver: Platform.OS !== 'web' });
    slide.start(({ finished }) => {
      if (finished && !open) setShown(false);
    });
    return () => slide.stop();
  }, [open, progress]);

  if (!shown) return null;
  const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [-Size.rail, 0] });
  const backdrop = progress.interpolate({ inputRange: [0, 1], outputRange: [0, Opacity.backdrop] });

  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose}>
      <Animated.View style={[styles.backdrop, { backgroundColor: theme.stage, opacity: backdrop }]} pointerEvents="none" />
      <Pressable style={styles.fill} onPress={onClose} accessibilityLabel="Close" />
      <View style={styles.align} pointerEvents="box-none">
        <View style={styles.column} pointerEvents="box-none">
          <Animated.View style={[styles.panel, { backgroundColor: theme.panel, borderColor: theme.line, paddingTop: insets.top, transform: [{ translateX }] }]}>
            <ScrollView contentContainerStyle={[styles.list, { paddingBottom: Space.gutter + insets.bottom }]}>
              <MonthsList
                onOpen={(m) => {
                  onClose();
                  openMonth(m);
                }}
                onClose={onClose}
              />
            </ScrollView>
          </Animated.View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFill },
  backdrop: { ...StyleSheet.absoluteFill },
  align: { ...StyleSheet.absoluteFill, alignItems: 'center' },
  column: { flex: 1, width: '100%', maxWidth: MaxColumnWidth, alignItems: 'flex-start' },
  panel: { width: Size.rail, flex: 1, borderRightWidth: Size.hairline },
  rail: { width: Size.rail, flexGrow: 0, flexShrink: 0, minHeight: 0, borderWidth: Size.hairline, borderRadius: Radius.column, overflow: 'hidden' },
  list: { paddingTop: Space.posterGutter, paddingHorizontal: Space.posterGutter, paddingBottom: Space.gutter, gap: Space.strip },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Space.sm, paddingTop: Space.sm },
  empty: { paddingHorizontal: Space.sm, paddingTop: Space.md },
  past: { paddingTop: Space.sm },
  pressed: { opacity: Opacity.pressed },
});
