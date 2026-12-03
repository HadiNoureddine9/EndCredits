# End Credits

End Credits is a deliberately simple, local-first monthly budget with a cinematic face: the app opens on a film strip of months, each one a poster with the number that defined it. Web first, iOS and Android from the same codebase.

- **Zero backend.** All data lives on the device (browser storage on web, app storage on mobile) as one JSON document. Nothing is sent anywhere.
- **Month by month.** Set your recurring income and expenses once. Every new Month opens with them already in place; you log the rest as it happens.
- **One smart number.** Daily Allowance: what you can spend per day until the Month ends.
- **Money is integer minor units.** No floats anywhere in the domain layer.

Vocabulary lives in [CONTEXT.md](CONTEXT.md). Non-obvious decisions live in [docs/adr](docs/adr). The visual constitution is [DESIGN.md](DESIGN.md) with the approved mock at [docs/ux/cinematic-mock.html](docs/ux/cinematic-mock.html). User journeys with tap budgets are in [docs/FLOWS.md](docs/FLOWS.md).

## Agents

Two Claude Code agents live in `.claude/agents` and form the UI loop:

- **ui-designer** builds screens strictly to DESIGN.md and FLOWS.md, may only touch components, screens and theme, and verifies every change in the browser at phone width.
- **ux-tester** never edits code. It starts from a wiped browser, runs every flow counting taps, breaks things on purpose, and writes a prioritized report to `docs/ux/`.

Run the designer, then the tester, then hand the report back to the designer.

## Store listing

Title: End Credits. Subtitle: Daily budget, one number. One line: it tells you what you can spend today.

## Stack

| Layer | Choice |
|---|---|
| App | Expo SDK 58, Expo Router, TypeScript, React Native Web |
| State | Zustand with `persist` → AsyncStorage |
| Domain logic | Pure functions in `src/domain`, tested with Vitest |
| Web hosting | Static export (`dist/`) → Cloudflare Pages / Vercel / Netlify free tier |
| Mobile builds | Local `expo run:ios` / `expo run:android`, or EAS free tier |

## Layout

```
src/app/          screens: index (Months landing), month, settings
src/components/   UI building blocks, tabs (native + web variants), entry and recurring forms
src/domain/       pure logic: types, money, dates, month, history, categories, tests
src/store/        the single Zustand store and the persistence port
```

## Requirements

Node 22.13 or newer. This machine uses Node 26 from `~/.local/node-v26`, put on the PATH in `~/.zshrc`. CI runs Node 26.

## Commands

```bash
npm install
npm run web          # dev server for the website
npm run ios          # iOS simulator (needs Xcode)
npm run android      # Android emulator (needs Android Studio)
npm test             # domain tests
npm run typecheck
npm run lint
npm run build:web    # static site in dist/
```

## Running natively

- **On your phone now:** `npx expo start --go --lan`, then scan the QR with Expo Go (free, no account).
- **Installable Android APK:** `npx eas-cli@latest build -p android --profile preview` (free Expo account; the build runs in Expo's cloud, no Android Studio needed).
- **iOS:** simulator builds with `--profile preview`; real devices and TestFlight need the Apple Developer Program ($99/year).

## Deploying the website for free

1. `npm run build:web`
2. Upload `dist/` to Cloudflare Pages, Vercel, or Netlify. No server, no functions, no environment variables.

## Shipping to the stores

Unavoidable fees: Apple Developer Program $99/year, Google Play $25 once. Google Play also requires a 14-day closed test with 12 testers before a personal account can publish.

## Roadmap

- [x] Month with recurring income/expenses, manual entries, daily allowance, category breakdown
- [x] History: saved so far, year summary, past months
- [x] Home currency plus a local display currency
- [x] Backup export/import
- [ ] Use it for a month, fix what annoys you
- [ ] Mobile builds and store listing
- [ ] Optional sync + sign-in, added last
