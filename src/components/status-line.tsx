import { StyleSheet } from 'react-native';

import { ThemedText } from './themed-text';

type Props = {
  day: number;
  days: number;
  /** Already formatted, whole units: "$83". Omitted on a finished Month and before setup. */
  allowance?: string;
};

/** "Day 11 of 30 · $83 a day", the allowance in `lamp`. Shrinks before its neighbours on the top row. */
export function StatusLine({ day, days, allowance }: Props) {
  return (
    <ThemedText type="statusCaps" color="fg2" numberOfLines={1} style={styles.line}>
      Day {day} of {days}
      {allowance ? (
        <>
          {' · '}
          <ThemedText type="statusCaps" color="lamp">
            {allowance}
          </ThemedText>
          {' a day'}
        </>
      ) : null}
    </ThemedText>
  );
}

const styles = StyleSheet.create({ line: { flexShrink: 1 } });
