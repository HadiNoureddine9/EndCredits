# Design

The constitution for every screen. The UI agent reads this before touching a file. If a change isn't justified by a line in here, it doesn't happen. The approved reference is `docs/ux/cinematic-mock.html`: when this file and the mock disagree, the mock wins and this file gets fixed.

## What this app feels like

A dark cinema where each month is a film. You walk in on the montage: the current month lit up on top, the finished ones below as posters. One number glows on each. Tap a poster and you are inside that month. Nothing is decorated; everything is lit.

## Principles

1. **Numbers at poster scale.** The amount is the content. Labels are small, tracked, uppercase, and serve the number.
2. **The landing is the montage.** The app opens on the strip of months. There is no tab bar and no separate history: the strip is the history.
3. **One light source.** One accent, tungsten amber, used for the primary action, the lit part of the day ruler, and the glow behind the hero number. Nothing else is amber.
4. **Dark by choice.** A single dark theme. No light mode. The stage behind the phone column on wide screens is darker than the app.
5. **Time is visible.** Every live month shows a day ruler, one mark per day, lit up to today, today taller. The status line says "Day 11 of 30".
6. **Quick add is always one tap away.** A bottom slate with "+ Expense" (accent) and "+ In" (quiet) on the landing and inside a live month. No floating circle.
7. **Type carries the personality.** Month names in a high-contrast italic serif. Numbers in a condensed grotesk. Everything else in the matching grotesk.
8. **Motion is light, not decoration.** Entering a month is a push from the right. The hero number may settle in with a short fade. Posters lift 2px on hover. Nothing loops.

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

**Landing (Months)**: top row with the status line and a gear. Then "Saved so far" with a small climbing line across finished months. Then the strip: a year marker (italic, hairline), the live poster, then finished posters newest first, with a year marker whenever the year changes. Bottom slate.

**Live poster**: month name, tag "Remaining" (or "Overspent" in `over`), the number, "$83.77 a day for 20 more days", the day ruler, the category strip, and a meta line "In $3,000 · Out $1,324 · top categories".

**Finished poster**: name, tag "Left over" or "Overspent", the number, the category strip, the meta line. Shorter than the live one.

**Month**: hero with a "Months" back link and the status line, the name with the year small and upright in `fg3`, tag, the number, the allowance line, the day ruler with "Nov 1 / Today / Nov 30" under it, and three stats (In, Out, Saved). Below, "credits": section "Out" with its total on the right, rows newest first, then "In". Bottom slate. A finished month has no allowance line, no slate on top of the hero but still the slate (you can log late), and the ruler fully lit.

**Row**: 28px category circle (icon in the category color on a dark tint of it), title and a `small` subtitle, amount right in `num`. Free entries get a neutral dot circle so text stays aligned.

**Sheets**: slide up over the dark, `panel` background, grabber, title in `display` at 26, "Close" in `fg2` on the right. The amount is the first field, rendered in `posterNum` size with the currency symbol in `fg2`, focused and selected on open. Category picker is a wrapping row of chips: circle icon plus name, selected chip on `lamp` with `onLamp` text. Errors inline under the field in `over`.

**Buttons**: primary is `lamp` with `onLamp` text and a `lampSoft` glow. Quiet is `panel2` with a `line` border. Destructive is `over` text, no fill, second tap to confirm.

**Settings**: a plain page behind the gear: Every month (recurring), Categories, Currency, Your data. Same rows and sheets as elsewhere.

## Forbidden

- A light theme
- Tab bars
- Floating circular buttons
- Any blue
- Cards inside cards
- System font for anything the type table covers
- Icons without a label except the gear, the back chevron and category circles
- Gradients other than the single radial glow behind a hero number
