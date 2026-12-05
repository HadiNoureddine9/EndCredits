import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { type ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Opacity, Size, Space } from '@/constants/theme';
import { useFormatMoney } from '@/hooks/use-format-money';
import { useTheme } from '@/hooks/use-theme';

import { wholeUnits } from './money-text';
import { ThemedText } from './themed-text';

/** The three places the drawer leads to. A finished Month is none of them. */
export type NavPage = 'home' | 'analytics' | 'settings';

type Glyph = ComponentProps<typeof MaterialCommunityIcons>['name'];

type RowProps = { icon: Glyph; label: string; subtitle?: string; current: boolean; onPress: () => void };

/** One nav row: icon, `body` label, optional `small` subtitle. The current page's row has a `lamp` bar and label. */
function NavRow({ icon, label, subtitle, current, onPress }: RowProps) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={subtitle ? `${label}, ${subtitle}` : label}
      accessibilityState={{ selected: current }}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={[styles.mark, current && { backgroundColor: theme.lamp }]} />
      <MaterialCommunityIcons name={icon} size={Size.navGlyph} color={current ? theme.lamp : theme.fg2} />
      <View style={styles.text}>
        <ThemedText color={current ? 'lamp' : 'fg'} numberOfLines={1}>
          {label}
        </ThemedText>
        {subtitle ? (
          <ThemedText type="small" color="fg2" numberOfLines={1}>
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
    </Pressable>
  );
}

type Props = {
  current: NavPage | null;
  /** Saved so far, shown under "Analytics". */
  saved: number;
  onGo: (page: NavPage) => void;
};

/** The top of the drawer: "This month", "Analytics" with Saved so far, "Settings". */
export function DrawerNav({ current, saved, onGo }: Props) {
  const format = useFormatMoney();
  return (
    <View>
      <NavRow icon="filmstrip" label="This month" current={current === 'home'} onPress={() => onGo('home')} />
      <NavRow
        icon="chart-line-variant"
        label="Analytics"
        subtitle={`Saved so far ${wholeUnits(format(saved))}`}
        current={current === 'analytics'}
        onPress={() => onGo('analytics')}
      />
      <NavRow icon="cog-outline" label="Settings" current={current === 'settings'} onPress={() => onGo('settings')} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: Size.rowMin, flexDirection: 'row', alignItems: 'center', gap: Space.md, paddingVertical: Space.row, paddingRight: Space.sm },
  // Always laid out so labels line up; only the current row's bar is lit.
  mark: { alignSelf: 'stretch', width: Size.navMark, borderRadius: Size.navMark / 2 },
  text: { flex: 1, minWidth: 0 },
  pressed: { opacity: Opacity.pressed },
});
