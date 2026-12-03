import { MonthPage } from '@/components/month-page';
import { currentMonth } from '@/domain/dates';

/** Home is the Live Month. */
export default function HomeScreen() {
  return <MonthPage month={currentMonth()} />;
}
