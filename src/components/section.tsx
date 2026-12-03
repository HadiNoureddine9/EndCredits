import { Children, Fragment, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Size, Space } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

type Props = {
  label: string;
  /** Right of the label, in `fg3`: usually the section total. */
  total?: ReactNode;
  /** `rows` (default): hairline between children. `stack`: spaced children, for form fields. */
  kind?: 'rows' | 'stack';
  /** Shown as a `small` line when there are no children. */
  empty?: string;
  children?: ReactNode;
};

/** A caps label with an optional total on the right, then rows separated by hairlines. No box. */
export function Section({ label, total, kind = 'rows', empty, children }: Props) {
  const theme = useTheme();
  const items = Children.toArray(children).filter(Boolean);
  return (
    <View>
      <View style={styles.head}>
        <ThemedText type="caps" color="fg2">
          {label}
        </ThemedText>
        {total}
      </View>
      {items.length === 0 && empty ? (
        <ThemedText type="small" color="fg2" style={styles.empty}>
          {empty}
        </ThemedText>
      ) : kind === 'stack' ? (
        <View style={styles.stack}>{items}</View>
      ) : (
        items.map((child, i) => (
          <Fragment key={i}>
            {i > 0 && <View style={[styles.hairline, { backgroundColor: theme.line }]} />}
            {child}
          </Fragment>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingBottom: Space.xs },
  hairline: { height: Size.hairline },
  stack: { paddingTop: Space.md, gap: Space.lg },
  empty: { paddingVertical: Space.md },
});
