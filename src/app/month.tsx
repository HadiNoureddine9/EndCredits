import { useLocalSearchParams } from 'expo-router';

import { MonthPage } from '@/components/month-page';
import { currentMonth } from '@/domain/dates';
import type { MonthKey } from '@/domain/types';

/** A Month opened from the drawer: `?m=YYYY-MM`. A missing or future key falls back to the Live Month. */
export default function MonthScreen() {
  const params = useLocalSearchParams<{ m?: string }>();
  const current = currentMonth();
  const month: MonthKey = params.m && /^\d{4}-\d{2}$/.test(params.m) && params.m <= current ? params.m : current;
  return <MonthPage month={month} />;
}
