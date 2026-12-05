import { usePathname, useRouter } from 'expo-router';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { Animated, Modal, Platform, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Breakpoint, MaxColumnWidth, Motion, Opacity, Radius, Size, Space } from '@/constants/theme';
import { currentMonth, yearOf } from '@/domain/dates';
import { closedMonths, monthSeries } from '@/domain/history';
import { monthTotals, spentByCategory } from '@/domain/month';
import type { MonthKey } from '@/domain/types';
import { useTheme } from '@/hooks/use-theme';
import { useStore } from '@/store/use-store';

import { Button } from './button';
import { DrawerNav, type NavPage } from './drawer-nav';
import { PastMonthSheet } from './past-month-sheet';
import { Poster } from './poster';
import { ClimbingLine } from './saved-line';
import { ThemedText } from './themed-text';
import { YearMarker } from './year-marker';
import { YearSheet } from './year-sheet';

/** Wider than `Breakpoint.rail` on web the drawer is a persistent rail left of the column. */
export function useRail(): boolean {
  const { width } = useWindowDimensions();
  return Platform.OS === 'web' && width > Breakpoint.rail;
}

/** Set by a back link (see `useMenuBack`) so Home opens the drawer when it comes back into focus. */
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
/** The climbing line under "Months" spans the drawer inside its padding. */
const lineWidth = Size.rail - (Space.posterGutter + Space.sm + Size.hairline) * 2;

/** Which nav row a path belongs to; a finished Month marks none. */
function pageOf(pathname: string): NavPage | null {
  if (pathname === '/') return 'home';
  if (pathname === '/analytics') return 'analytics';
  if (pathname === '/settings') return 'settings';
  return null;
}

type ListProps = { onGo: (page: NavPage) => void; onOpen: (m: MonthKey) => void; onClose?: () => void };

/**
 * The drawer's content: the nav block ("This month", "Analytics" with Saved so far, "Settings"), then the "Months"
 * label, the climbing line, year markers and finished posters newest first, then "Add a past month". The Live Month
 * is not among the posters; "This month" is Home, and Home is the Live Month.
 */
function DrawerList({ onGo, onOpen, onClose }: ListProps) {
  const theme = useTheme();
  const pathname = usePathname();
  const data = useStore((s) => s.data);
  const current = currentMonth();
  const defaultTarget = data.settings.savingsTargetMinor ?? 0;
  const finished = useMemo(() => closedMonths(data, current), [data, current]);
  // Running total after each recorded month, oldest first, the live one last: the points of the climbing line.
  const points = useMemo(() => monthSeries(data, current, defaultTarget).map((p) => ({ value: p.cumulative, live: !p.finished })), [data, current, defaultTarget]);
  const saved = points[points.length - 1]?.value ?? 0;
  const [year, setYear] = useState<number | null>(null);
  const [past, setPast] = useState(false);

  return (
    <>
      {onClose && (
        <View style={styles.header}>
          <Pressable onPress={onClose} hitSlop={Space.md} accessibilityRole="button" accessibilityLabel="Close" style={({ pressed }) => pressed && styles.pressed}>
            <ThemedText color="fg2">Close</ThemedText>
          </Pressable>
        </View>
      )}
      <DrawerNav current={pageOf(pathname)} saved={saved} onGo={onGo} />
      <View style={[styles.months, { borderTopColor: theme.line }]}>
        <ThemedText type="caps" color="fg2">
          Months
        </ThemedText>
        {points.length > 0 && <ClimbingLine points={points} width={lineWidth} height={Size.sparkHeight} stroke={Size.sparkStroke} dot={Size.sparkDot} />}
      </View>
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

/**
 * Goes where a drawer row or poster points. From Home a page is pushed; from any other page it replaces that page,
 * so the back link always leads to Home. "This month" returns to Home; on Home it does nothing.
 */
function useGo() {
  const router = useRouter();
  const pathname = usePathname();
  const go = (target: Parameters<typeof router.push>[0]) => {
    if (pathname === '/') router.push(target);
    else router.replace(target);
  };
  return {
    page: (page: NavPage) => {
      if (page === pageOf(pathname)) return;
      if (page === 'home') router.dismissTo('/');
      else go(page === 'analytics' ? '/analytics' : '/settings');
    },
    month: (m: MonthKey) => go({ pathname: '/month', params: { m } }),
  };
}

/**
 * The back link on Analytics, Settings and a finished Month. On a phone it returns to Home and opens the drawer, so
 * the user lands where they came from; with the rail always visible it simply goes Home and says so.
 */
export function useMenuBack(label: string): { label: string; onPress: () => void } {
  const router = useRouter();
  const rail = useRail();
  if (rail) return { label: 'This month', onPress: () => router.dismissTo('/') };
  return {
    label,
    onPress: () => {
      requestDrawer();
      if (router.canGoBack()) router.back();
      else router.replace('/');
    },
  };
}

/** The persistent rail on wide screens, left of the phone column. */
export function MonthsRail() {
  const theme = useTheme();
  const go = useGo();
  return (
    <View style={[styles.rail, { backgroundColor: theme.bg, borderColor: theme.line }]}>
      <ScrollView contentContainerStyle={styles.list}>
        <DrawerList onGo={go.page} onOpen={go.month} />
      </ScrollView>
    </View>
  );
}

/** On phones: slides in from the left over Home. The backdrop, Close and opening a Month all close it. */
export function MonthsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const go = useGo();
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
              <DrawerList
                onGo={(page) => {
                  onClose();
                  go.page(page);
                }}
                onOpen={(m) => {
                  onClose();
                  go.month(m);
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
  header: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: Space.sm, paddingTop: Space.sm },
  months: { gap: Space.md, marginTop: Space.sm, paddingTop: Space.posterGutter, paddingHorizontal: Space.sm, borderTopWidth: Size.hairline },
  empty: { paddingHorizontal: Space.sm, paddingTop: Space.md },
  past: { paddingTop: Space.sm },
  pressed: { opacity: Opacity.pressed },
});
