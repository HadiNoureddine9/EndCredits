# End Credits

A deliberately simple personal budgeting app: you set what comes in and goes out every month, then log the rest as it happens. Exists because existing apps bury the basics under features.

## Language

**Month**:
The unit of budgeting. One Month holds everything that happened in one calendar month. A new Month opens by itself when the previous one ends; old Months are kept.
_Avoid_: Period, budget, cycle

**Live Month**:
The Month that contains today. The only Month whose Entries still change as Recurrings change, and the only one with a Daily Allowance.
_Avoid_: Current month, open month, this month (in code)

**Finished Month**:
Any Month before the Live Month. Frozen: nothing in it changes when Recurrings change. Its Remaining is counted in Saved.
_Avoid_: Past month, closed month, archived month

**Recurring Income**:
An amount that is added to every Month automatically, such as a salary.
_Avoid_: Monthly income, fixed income, salary (salary is one example of it)

**Recurring Expense**:
An amount that is deducted from every Month automatically, such as rent or a subscription.
_Avoid_: Fixed expense, monthly expense, bill

**Entry**:
A single income or expense inside a Month, either logged by hand or copied in from a Recurring when the Month opened.
_Avoid_: Transaction, record, item, line

**Home Currency**:
The currency all Months are kept in. Defaults to USD.
_Avoid_: Base currency, main currency

**Local Currency**:
A second currency the user can switch the display to, converted from Home Currency at one rate set in Settings. Nothing is stored in it.
_Avoid_: Secondary currency

**Remaining**:
What is left in a Month: its income minus its expenses. Can go below zero.
_Avoid_: Balance, left, available

**Savings Target**:
The amount the user wants to keep aside in a Month. A default lives in Settings; any Month can override it; a Finished Month keeps the target it had. Shown on screen as "Save each month".
_Avoid_: Goal, budget, savings plan

**Spendable**:
Remaining minus the Savings Target. What can still be spent this Month without touching the goal. The number in the hero.
_Avoid_: Available, left, budget

**Daily Allowance**:
Spendable divided by the days left in the Live Month, today included. The one smart number.
_Avoid_: Daily budget, per-day

**Kept**:
A single Month's Remaining, shown on Home for the Live Month as "Kept this month" against its Savings Target.
_Avoid_: Saved this month, surplus

**Saved**:
The running sum of Remaining across every recorded Month, the Live Month included. Lives in Analytics, where each Month's share is listed. An overspent Month reduces it.
_Avoid_: Savings, surplus, rollover

**Category**:
A user-defined label with an icon for Entries of one kind (income or expense). Categories have no limits; they exist for the breakdown only. The app starts with a default set the user can rename, delete or extend.
_Avoid_: Tag, envelope, bucket

**Note**:
Free text attached to one Entry in one Month. A recurring Entry can carry its own date and Note each Month without stopping it from following later changes to its Recurring.
_Avoid_: Description, memo, comment

**Free Entry**:
An Entry with no Category. Allowed for both income and expenses; shown as its own bucket in breakdowns.
_Avoid_: Uncategorized, other, misc

**Year Summary**:
What a finished year shows: totals across its twelve Months.
_Avoid_: Yearly report, annual view
