# Flows

The journeys the app must make smooth. The UI designer builds to these; the UX tester tests against them. Each flow lists the steps, the maximum number of taps from start to done, and what "done" looks like.

## F0. Open the app

Start: any day, data exists.

1. The app opens on Home: the Live Month's hero with Spendable and the day ruler, two add cards under it.
2. The status line says "Day 11 of 30 · $83 a day" without opening anything.

Max taps: 0. Done: the user knows where they stand before touching the screen.

## F1. First launch to a working Month

Start: fresh install, nothing stored.

1. App opens on Home with an unlit hero that reads "Set up this month". No splash tour, no sign-up, no permissions.
2. A single setup prompt explains in one sentence what to do and has one button.
3. Tapping it asks for monthly income first (name prefilled "Salary", amount focused with the keyboard open), then offers to add monthly expenses one by one, then a clear Done.
4. Back on Home, the hero is lit with Spendable and the day ruler, and the "Add expense" card is the obvious next step.

Max taps to a working Month with one income and one expense: 8. Done: user understands the number at the top without reading anything else.

## F2. Log an expense

Start: Home.

1. Tap the "Add expense" card.
2. Amount field is already focused with the keyboard open. Type the amount.
3. Optionally type what it was and pick a category. Category defaults to the last one used.
4. Tap Add. Sheet closes, the poster or hero number and the daily allowance update, and inside a Month the new row is on top of Out.

Max taps: 3 plus typing the amount. Done: the big number changed and the user saw it change.

## F3. Fix a mistake

1. Tap the row.
2. Change the amount or label, tap Save; or tap Delete, then confirm.

Max taps: 3. Done: the row and the hero reflect the fix.

## F4. Change what happens every month

1. Settings, tap the recurring item.
2. Edit amount, Save.
3. The current Month reflects the new amount. Past Months do not.

Max taps: 4. Done: the user is told, in the sheet, that past months are untouched.

## F5. Look back

1. Tap "Months". The drawer shows Saved so far and every finished Month as a poster with Left over or Overspent, whether its target was met, and its category strip.
2. Tapping a poster opens that Month: same layout, no allowance, the ruler fully lit, "Months" returns to the drawer.
3. Tapping a year marker opens a Year sheet: In, Out, Left over for the year and spending by category.

Max taps: 2 to answer "how did October go?", 2 to see the year. Done: no reading required beyond the poster.

## F6. Month rollover

Start: the clock passes the end of a Month.

1. Opening the app shows the new Live Month on Home with recurring items already in place, the default savings target applied and Spendable computed. The previous Month has become a finished poster in the drawer.
2. The previous Month's leftover is now in Saved so far.
3. No prompt, no action required.

Done: nothing to do. The user should not even notice a transition happened.

## F11. Fill in a past month

1. Months drawer, "Add a past month". Pick a month from a list of the ones that don't exist yet, newest first, going back two years.
2. The month opens with the recurring income and expenses already in it and the default savings target. Log what else happened.

Max taps: 3. Done: the month is a poster in the drawer and counts toward Saved so far.

## F12. See In and Out in detail

1. Home shows In and Out as summaries: the total, how many entries, the top categories.
2. Tapping In or Out opens a sheet with every entry of that kind, newest first; tapping an entry edits it.

Max taps: 1 to see the list. Done: Home stays short; detail is one tap away.

## F13. Analytics

1. Months drawer, "Analytics". The page shows the cumulative saved line across every recorded month, then one row per month: in, out, kept, target, met or missed, newest first, then category totals for the chosen year.
2. Tapping a month row opens that Month.

Max taps: 1 to see it. Done: the user can explain where the running total came from.

## F14. Delete a month

1. Open a finished Month, scroll to the bottom, "Delete this month", tap again to confirm. Back on Home; the Month is gone from the drawer and from Analytics.

Max taps: 4. Done: the Live Month never offers this.

## F10. Set how much to save

1. Home, tap the Target row. Type an amount, Save. The hero's Spendable and the daily allowance drop by that amount at once.
2. Settings, "Save each month": set the default. New Months start with it; a Month with its own target keeps it.
3. In the Target sheet, "Use default" removes the override.

Max taps: 3 plus typing. Done: the user sees the hero number change and the "Keeping $X aside" line under it.

## F7. Switch display currency

1. Gear, Settings, enter local currency code and rate.
2. Tap the currency toggle.
3. Every amount in the app shows in the local currency. Toggle back restores.

Max taps: 3 plus typing. Done: nothing was converted in storage, only displayed.

## F8. Backup and restore

1. Gear, Settings, Export. A file downloads (web) or the share sheet opens (phone).
2. Settings, Import, paste, confirm. The app now shows the restored data.

Done: the user trusts that their data is theirs.

## Rules that apply to every flow

- Every sheet opens with the field the user most likely wants already focused.
- Nothing asks for confirmation except deletion and erase-all, and those use a second tap, never a dialog.
- Empty states say what to do next in one sentence and offer the action.
- Errors appear inline under the field, never as alerts.
- A date is chosen with Today, Yesterday or a third option that reveals the field. Nobody types an ISO date on a phone by default.
- Back and Close always work and never lose typed input without a second tap.
- The hero number and both add cards are visible without scrolling on a 375x667 screen.
