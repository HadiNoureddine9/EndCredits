---
status: accepted
---

# Amounts are stored only in the Home Currency; Local Currency is a display conversion

Every amount in the data is integer minor units of the Home Currency. A Local Currency and a single user-entered rate exist only in Settings, and conversion happens at render time. No entry carries its own currency or rate.

The alternative, logging an entry in either currency with the rate of that day, is more faithful to reality but means a rate per entry, historic rate drift in totals, and a second currency in every calculation. For a personal tracker the daily rate difference is noise; the simplicity is worth more. Revisit only if the user actually holds balances in two currencies.
