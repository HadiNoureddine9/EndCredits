# Design

The constitution for every screen. The UI agent reads this before touching a file. If a change isn't justified by a line in here, it doesn't happen. The approved reference is `docs/ux/cinematic-mock.html`: when this file and the mock disagree, the mock wins and this file gets fixed.

## What this app feels like

A dark cinema where each month is a film. You walk in on the montage: the current month lit up on top, the finished ones below as posters. One number glows on each. Tap a poster and you are inside that month. Nothing is decorated; everything is lit.

## Principles

1. **Numbers at poster scale.** The amount is the content. Labels are small, tracked, uppercase, and serve the number.
2. **Home is the Live Month.** The app opens on this month alone: hero, two add cards, then the entries. Finished months live in the Months drawer (a rail on wide screens), each still a poster. There is no tab bar.
3. **One light source.** One accent, tungsten amber, used for the primary action, the lit part of the day ruler, and the glow behind the hero number. Nothing else is amber.
4. **Dark by choice.** A single dark theme. No light mode. The stage behind the phone column on wide screens is darker than the app.
5. **Time is visible.** Every live month shows a day ruler, one mark per day, lit up to today, today taller. The status line says "Day 11 of 30".
6. **Quick add is always one tap away.** Two cards directly under the hero on Home: "Add expense" (accent) and "Add income" (quiet), each with a one-line hint. No floating circle, no bottom slate.
7. **Type carries the personality.** Month names in a high-contrast italic serif. Numbers in a condensed grotesk. Everything else in the matching grotesk.
8. **Motion is light, not decoration.** Entering a month is a push from the right. Sheets fade in with a 12px rise over 220ms, never a full slide, so a tap lands where it aims on the first frame; with reduced motion they just appear. The hero number may settle in with a short fade. Posters lift 2px on hover. Nothing loops.

## Tokens

### Color (single theme)

| Token | Value | Use |
|---|---|---|
| `stage` | `#09090B` | behind the phone column on wide screens |
| `bg` | `#0F0E10` | page |
| `panel` | `#161518` | posters, sheets |
| `panel2` | `#1D1B1F` | quiet buttons, inputs |
| `fg` | `#F3EEE6` | text and amounts |
| `fg2` | `#9A948C` | labels, subtitles |
| `fg3` | `#5A5650` | year markers, ruler labels, hints |
| `line` | `#26232A` | separators, unlit ruler marks, borders |
| `lamp` | `#FFB347` | the accent: primary button, lit ruler, selected state |
| `lampSoft` | `rgba(255,179,71,0.16)` | glow behind hero numbers and the primary button |
| `onLamp` | `#1A1206` | text on the accent |
| `in` | `#8FD0A0` | money in |
| `over` | `#FF6A5C` | overspent |

Category colors come from `CATEGORY_COLORS` in the domain and are used only on category icons and the category strip.

### Type

Fonts are loaded with `expo-font` from the `@expo-google-fonts` packages. Fallbacks: serif, and the system sans.

| Token | Face | Size / line | Weight | Use |
|---|---|---|---|---|
| `display` | Bodoni Moda italic | 40 / 40 on the live poster, 30 / 30 on finished posters, 44 / 44 in the month hero | 400 | month names |
| `heroNum` | Barlow Condensed | 96 / 88, tracking -2 | 700 tabular | the number in the month hero |
| `posterNum` | Barlow Condensed | 76 / 72 live, 44 / 42 finished | 700 tabular | the number on a poster |
| `num` | Barlow Condensed | 20 / 24 | 600 tabular | row amounts, stats |
| `statusCaps` | Barlow Condensed | 15 / 20, tracking 0.06em, uppercase | 600 | status line, slate buttons (17) |
| `caps` | Barlow Condensed | 11 / 14, tracking 0.12em, uppercase | 600 | section labels, poster tags |
| `body` | Barlow | 15 / 20 | 400 | row titles, inputs, sentences |
| `small` | Barlow | 13 / 18 | 400 | subtitles |
| `year` | Bodoni Moda italic | 15 / 20 | 400 | year markers |

Hero and poster numbers show cents at half size in `fg2`, superscript-aligned, as in the mock.

### Space and shape

4pt grid. Page gutter 22 inside the column, 14 around posters. Poster padding 18, radius 18, 1px `line` border. Sheet radius 20 on top corners. Buttons radius 14, height 52. Row height 50 minimum. The phone column is max 420 wide on web, radius 36, with a soft shadow on the stage.

## Screens

**Home (Live Month)**: top row with a "Menu" button on the left (opens the drawer) and the status line. No gear: Settings lives in the drawer. Then the hero: caption "Spendable", the number, "$83 a day for 20 more days", then a `small` line "Keeping $500 aside · $2,000 left in total", the day ruler. Then the two add cards side by side. Then two summary cards, In and Out: the total in `num` at 28, "4 entries", and a category strip; tapping one opens the Entries sheet for that kind (rows newest first, tap to edit). Then "Kept this month": this Month's Remaining in `num` at 28 with a `small` line "$246 to go for the $2,500 target" or "$754 above the $2,500 target" (or nothing when no target). No cumulative number on Home; that lives in Analytics. Then the "Save each month" row: "Save each month · $500" with where it comes from; tapping opens a sheet with the amount, a note "Default for every month is $500, set in Settings", and "Use default". No credits list on Home.

**Drawer (the app's navigation)**: slides in from the left on phones, a persistent 300px rail on screens wider than 900px. Top to bottom: a nav block of three rows with icons and `body` labels, "This month" (Home), "Analytics" (with Saved so far as its subtitle), "Settings"; the current page's row is marked with `lamp`. Then a "Months" caps label, the climbing line, then year markers and finished posters newest first. Tapping a poster opens that Month and closes the drawer. The Live Month is not in the drawer; Home is the Live Month. At the bottom, a quiet "Add a past month" button opens a sheet listing missing months newest first (two years back) as rows; tapping one creates it and opens it.

**Finished poster**: name, tag "Left over" or "Overspent", the number, a `small` line "Target was $500" when a target existed (in `in` color when met, `over` when missed), the category strip, the meta line.

**Finished Month** (opened from the drawer): same layout as Home with a "Months" back link, the name with the year small and upright in `fg3`, caption "Left over" or "Overspent", the number, the "Target was" line, the ruler fully lit, no allowance line, the two add cards (you can log late), then credits.

**Row**: 28px category circle (icon in the category color on a dark tint of it), title and a `small` subtitle, amount right in `num`. Free entries get a neutral dot circle so text stays aligned.

**Sheets**: rise and fade in over the dark, aligned to the phone column on wide screens, `panel` background, grabber, title in `display` at 26, "Close" in `fg2` on the right. The amount is the first field, rendered in `posterNum` size with the currency symbol in `fg2`, focused and selected on open. Category picker is a wrapping row of chips: circle icon plus name, selected chip on `lamp` with `onLamp` text. Errors inline under the field in `over`.

**Buttons**: primary is `lamp` with `onLamp` text and a `lampSoft` glow. Quiet is `panel2` with a `line` border. Destructive is `over` text, no fill, second tap to confirm.

**Analytics**: a plain page reached from the drawer. Top: "Saved so far" in `heroNum` at 56 with the climbing line drawn large (one point per recorded month, finished months in `in`, the live month in `fg2`). Then a section "Month by month", newest first, one row per month: name left, "In $3,000 · Out $1,300" as subtitle, kept amount right in `num` with a `caps` tag "Met" in `in` or "Missed" in `over` for finished months, "Live" in `fg2` for the current one; tapping opens the Month. Then year chips and category totals for that year, as in the Year sheet.

**Finished Month page**: ends with a destructive "Delete this month" (two-tap) under the summaries. The Live Month has none.

**Settings**: a plain page reached from the drawer: Every month (recurring), Categories, Currency, Your data. Same rows and sheets as elsewhere.

## Forbidden

- A light theme
- Tab bars
- Floating circular buttons
- Bottom slates
- Any blue
- Cards inside cards
- System font for anything the type table covers
- Icons without a label except the menu button, the back chevron and category circles
- Gradients other than the single radial glow behind a hero number
