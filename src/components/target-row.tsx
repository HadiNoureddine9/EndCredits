import { StyleSheet, View } from 'react-native';

import { Fit, Space } from '@/constants/theme';
import type { MonthTotals } from '@/domain/month';
import { useFormatMoney } from '@/hooks/use-format-money';

import { wholeUnits } from './money-text';
import { Row } from './row';
import { ThemedText } from './themed-text';

type Props = {
  totals: MonthTotals;
  /** This Month has its own target, different from the default in Settings. */
  overridden: boolean;
  live: boolean;
  onPress: () => void;
};

/** "Save each month · $500", with where it comes from. Tapping opens the "Save each month" sheet. */
export function TargetRow({ totals, overridden, live, onPress }: Props) {
  const format = useFormatMoney();
  const amount = wholeUnits(format(totals.target, { compact: format(totals.target).length > Fit.meta }));
  const title = totals.target > 0 ? `Save each month · ${amount}` : 'Save each month';
  const subtitle = overridden ? `Set for this Month only` : totals.target > 0 ? 'The default from Settings' : live ? 'Keep some of this Month aside' : 'Nothing was kept aside';
  return (
    <View style={styles.wrap}>
      <Row
        title={title}
        subtitle={subtitle}
        right={
          <ThemedText type="backCaps" color="fg2">
            Edit
          </ThemedText>
        }
        onPress={onPress}
      />
    </View>
  );
}

const styles = StyleSheet.create({ wrap: { paddingHorizontal: Space.gutter } });
