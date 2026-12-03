---
status: accepted
---

# Months snapshot Recurrings; only the current Month follows later changes

A Month is opened with copies of every Recurring as entries dated the 1st, and those copies live inside the Month. While a Month is the current one it is kept in sync with the Recurring list (amount or label edits, additions, removals). Once a Month is in the past it is frozen: raising your salary in December must not rewrite October.

The alternative, computing each Month's recurring lines on the fly from the Recurring list, is simpler to write but makes history unstable and forces a "valid from / valid to" range on every Recurring. Copying is cheap (a handful of entries per Month) and keeps every Month a self-contained record.

## Addendum, 2026-11-13

Editing a recurring-sourced Entry inside a Month marks it `overridden`. Sync then leaves that Entry alone (it still disappears if its Recurring is removed). Without this, any later Recurring change or even an app restart silently reverted the user's edit, which the entry form had promised would stick for that Month.
