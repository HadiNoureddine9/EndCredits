import { ThemedText } from './themed-text';

type Props = {
  day: number;
  days: number;
  /** Already formatted, whole units: "$83". Omitted on the month scene and before setup. */
  allowance?: string;
};

/** "Day 11 of 30 · $83 a day", the allowance in `lamp`. */
export function StatusLine({ day, days, allowance }: Props) {
  return (
    <ThemedText type="statusCaps" color="fg2" numberOfLines={1}>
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
