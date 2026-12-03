import { StyleSheet, View } from 'react-native';

import { Fit, Space } from '@/constants/theme';
import type { MonthTotals } from '@/domain/month';

import { MoneyText } from './money-text';
import { ThemedText } from './themed-text';

/**
 * "Kept this month" on Home: the Live Month's Remaining in `num` at 28, then one `small` line about the target,
 * "$246 to go for the $2,500 target" or "$754 above the $2,500 target". Nothing under it when there is no target.
 */
export function KeptThisMonth({ totals }: { totals: MonthTotals }) {
  const { remaining, spendable, target } = totals;
  return (
    <View>
      <ThemedText type="caps" color="fg2">
        Kept this month
      </ThemedText>
      <MoneyText amount={remaining} type="summaryNum" fit={Fit.stat} whole style={styles.value} />
      {target > 0 && (
        <ThemedText type="small" color="fg2" style={styles.line}>
          <MoneyText amount={Math.abs(spendable)} type="small" color="fg2" whole />{' '}
          {spendable >= 0 ? 'above' : 'to go for'} the <MoneyText amount={target} type="small" color="fg2" whole /> target
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  value: { marginTop: Space.unit / 2 },
  line: { marginTop: Space.xs },
});
