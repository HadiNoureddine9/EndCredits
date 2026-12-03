import { StyleSheet, View } from 'react-native';

import { Space } from '@/constants/theme';

import { Button } from './button';

/** The bottom quick-add bar: "+ Expense" in `lamp`, "+ In" quiet. Never a floating circle. */
export function Slate({ onExpense, onIncome }: { onExpense: () => void; onIncome: () => void }) {
  return (
    <View style={styles.slate}>
      <Button title="+ Expense" accessibilityLabel="Add expense" width="grow" onPress={onExpense} />
      <Button title="+ In" accessibilityLabel="Add income" variant="quiet" width="fit" onPress={onIncome} />
    </View>
  );
}

const styles = StyleSheet.create({
  slate: { flexDirection: 'row', gap: Space.sm },
});
