<h1 align="center">Second Chance Shelter · Refuge Seconde Chance</h1>

<p align="center"><strong>A cozy bilingual browser game about giving rescue dogs and cats a second chance.</strong></p>

<p align="center">
  <a href="https://github.com/niuqsoj/secondchance/actions/workflows/ci.yml"><img src="https://github.com/niuqsoj/secondchance/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status"></a>
  <a href="https://niuqsoj.github.io/secondchance/"><img src="https://img.shields.io/badge/Play%20now-GitHub%20Pages-c05f3e" alt="Play now on GitHub Pages"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-4f6852" alt="License: MIT"></a>
</p>

<p align="center">
  <a href="https://niuqsoj.github.io/secondchance/"><strong>Play in your browser</strong></a> ·
  <a href="https://github.com/niuqsoj/secondchance">Source on GitHub</a> ·
  <a href="#inside-the-shelter">Screenshots</a> ·
  <a href="#how-to-play">How to play</a> ·
  <a href="#run-it-locally">Run locally</a> ·
  <a href="#testing">Testing</a>
</p>

<p align="center">
  <a href="https://niuqsoj.github.io/secondchance/">
    <img src="docs/screenshots/title.webp" alt="Second Chance Shelter title screen: a warm illustration of a shelter with a puppy and kitten, beside the words Second Chance Shelter and a Start a new campaign button." width="880">
  </a>
</p>

**Second Chance Shelter** (French: **Refuge Seconde Chance**) is a single-player browser game about running a small neighborhood animal shelter. Care for rescued dogs and cats, match them with the right adopters, and earn the community's trust across a seven-day campaign — then keep going in Endless mode.

Built with Vite, TypeScript, vanilla DOM/CSS/SVG and the Web Audio API. No UI framework, no image or audio files, no backend, no accounts, and no network calls at runtime.

## Inside the shelter

<p align="center">
  <img src="docs/screenshots/gameplay.webp" alt="Gameplay: Biscuit the dog and Mochi the cat are marked Ready! in the shelter, each with a short intro bio beneath their card. Today's visitors are Maya and Tom, with their wishes listed. Mochi's care tray shows Feed, Play, Freshen up, Vet check and a Story button." width="880">
</p>

<p align="center"><em>Biscuit and Mochi are ready for adoption — each card has its short intro right underneath, every need is visible at a glance, and Mochi's full story is one click away in the care tray.</em></p>

## What makes it special

- **A full cozy campaign, then Endless.** Seven in-game days, 12 rescue animals drawn from a 24-animal pool, 14 visitors from a 28-visitor pool, six permanent upgrades and a 3-paw rating. Every new campaign is seeded and rerolled, then Endless keeps generating new animals and visitors forever.
- **Every rescue has a story.** Each of the 24 campaign animals has a short backstory alongside their personality bio: the bio is always visible under the animal's card, and the full story is readable in the introduction preview or from the Story button in the care tray. Endless animals get their own generated stories too.
- **English and Français, side by side.** Every label, story beat, letter, generated bio and story, accessibility name and toast is localized. Switch language at any time, even mid-day, without losing progress or rerolling generated animals.
- **Matching you can understand.** Every visitor shows their species preference, must-have trait, bonus trait and deal-breaker. The introduction preview checks everything for you before you commit a time pip.
- **Original art and sound.** All illustrations are hand-built inline SVG with configurable palettes; music and sound effects are synthesized at runtime with Web Audio. No stock assets, sprites or audio downloads.
- **Thoughtful accessibility.** Keyboard-only play, focus trapping and restoration, reduced motion, three text sizes, fullscreen, and polite live announcements for screen readers.
- **Autosave and offline-ready.** Versioned, validated `localStorage` saves after every action. Fonts, scripts, styles and art are bundled, so the game runs with no runtime network requests.

## How to play

**Goal:** by the end of Day 7, rehome **9 animals** and reach **60 Trust** for a 3-paw result. There is no fail state; the daily city grant keeps the shelter moving.

- **3 paws:** at least 9 adoptions **and** 60 Trust.
- **2 paws:** at least 6 adoptions **and** 40 Trust.
- **1 paw:** anything else.

**Each morning** you receive a $25 city grant and two new visitors; animals with free kennels arrive too. Each campaign rolls a fresh lineup: 12 of the 24 rescue animals (6 dogs and 6 cats, arriving in pairs on Days 1–6) and two compatible visitors per day from a pool of 28. You start Day 1 with $65, 25 Trust, two kennels and **7 time pips** per day (8 with the volunteer upgrade).

**At the end of the day**, choose **End day**. If pips remain and animals are present, the game asks for confirmation first. Then the evening recap shows adoptions, unmatched visitors and the shelter's overnight changes.

### Care actions

Each action can be used **once per animal per day**. An animal is **Ready for adoption** when Belly ≥ 50, Spirits ≥ 60, Cleanliness ≥ 50 and Health ≥ 60.

| Action | Pips | Cost | Gain |
| --- | --- | --- | --- |
| Feed | 1 | $4 | +35 Belly |
| Play | 1 | Free | +30 Spirits |
| Freshen up | 1 | Free | +35 Cleanliness |
| Vet check | 2 | $18 | +45 Health |

Upgrades improve these actions: **Hearty kibble** makes Feed cost $2 and add +45 Belly; **Play yard** makes Play add +40 Spirits. Care is blocked when the action was already used today, the stat is at 100, you lack pips, or you cannot afford the cost.

### Finding the right match

Each visitor has a species preference, a must-have trait, a bonus trait and a trait to avoid. An introduction costs 1 pip whether it succeeds or is declined, and a successful match requires the animal to be Ready.

<p align="center">
  <img src="docs/screenshots/intro.webp" alt="Adoption introduction preview for Mochi and Maya: A perfect match! with Mochi's bio and story, each preference and need ticked, a $35 adoption donation and +6 trust." width="880">
</p>

<p align="center"><em>A perfect match: Mochi's bio and story sit above every preference and readiness check, all shown before you spend a pip.</em></p>

- **Good fit:** the visitor's must-have is met and avoided traits are absent — **$25** donation and **+4 Trust**.
- **Perfect fit:** the bonus trait matches too — **$35** donation and **+6 Trust**.
- **Matchmaker nook:** perfect fits add another **$10** and **+2 Trust**.
- A declined or unsuccessful introduction still uses 1 pip, but the visitor stays for the rest of the day.
- Curious about an animal before matching? The **Story** button in the selected animal's care tray opens their full shelter story, and the introduction preview keeps that story directly below their bio.

### Overnight and upgrades

- **Overnight:** Belly −15, Cleanliness −10, Spirits −5. **Cozy kennels** reduces Cleanliness loss to −5 and removes Spirits loss.
- **Neglect check:** performed at day's end, before overnight decay. If Belly or Cleanliness is below 25, that animal loses 15 Health and the shelter loses 5 Trust. Animals are never harmed beyond this and are never lost.
- **Shop:** extra kennel ($45), hearty kibble ($32), play yard ($38), cozy kennels ($34), matchmaker nook ($55, needs 40 Trust) and volunteer ($60, needs 45 Trust; +1 pip every morning).

### After the campaign

When a campaign reaches its results screen, **Endless mode** unlocks. It can inherit the campaign's upgrades, Trust and funds, and keeps generating seeded animals, visitors and adoption wishes. Progress is saved automatically after every action; campaign and Endless saves are kept in separate slots.

### Controls

| Input | Action |
| --- | --- |
| Click / tap | Select animals, use controls |
| `1`–`4` | Feed / Play / Freshen up / Vet check for the selected animal |
| `F` | Toggle fullscreen |
| `Esc` | Close a dialog / cancel a preview (in fullscreen, Esc is handled by the browser to leave fullscreen) |
| `Tab` / `Shift+Tab` | Move between controls; focus is trapped inside open dialogs |

### Accessibility and settings

- **Language:** English / Français, chosen automatically from the browser on first visit (any `fr` language selects French) and switchable from the title screen, Settings or the results screen. Changes apply instantly without losing progress.
- **Text size:** Standard, Large (112%) and Extra large (125%). Layouts wrap into scrollable regions instead of overflowing horizontally.
- **Reduce motion:** disables idle animal animation, floating hearts, confetti and transitions; the OS `prefers-reduced-motion` setting is respected too.
- **Sound and fullscreen:** synthesized gentle music and effects with mute and volume controls; fullscreen is available from the title screen, HUD and Settings, with labels and icons kept in sync.
- **Focus handling:** dialogs use `role="dialog"`, `aria-modal`, background `inert`, focus trapping and focus restoration to the opening control. Care, meet and buy buttons use `aria-disabled` so keyboard focus is never dropped.
- **Keyboard on AZERTY:** care shortcuts use digit keys (`1`–`4`, produced with Shift on AZERTY) and `F`, so no QWERTY-specific letters are required.

## Run it locally

Requires **Node 20.19+** (developed and tested on Node 24).

```bash
npm install
npm run dev        # Vite dev server on http://localhost:4173
npm run build      # strict type-check + production bundle in dist/
npm run preview    # serve the production build on http://localhost:4173
npm run typecheck  # tsc --noEmit
```

## Testing

| Command | What it does |
| --- | --- |
| `npm test` | **Vitest:** 80 unit and integration tests across 6 suites |
| `npm run test:e2e` | **Playwright:** 10 real-browser scenarios |
| `npm run typecheck` | Strict TypeScript check across app, tests, E2E and configs |
| `npm run build` | Type-check plus optimized production build |

On a fresh Linux machine, install Playwright's Chromium first:

```bash
npx playwright install --with-deps chromium
```

The unit suite covers engine rules, balance simulation, i18n parity, storage validation, the fullscreen adapter and view rendering. The browser suite covers:

- first-run French detection, live language switching and persisted settings;
- care, keyboard-only adoption, declined introductions, focus trapping/restoration and save/reload;
- shop purchases, kennel capacity, end-of-day confirmation, recap and save-overwrite confirmations;
- fullscreen enter/exit with synced labels and preserved state;
- corrupt-save recovery without touching the original slot until a new game replaces it;
- 1024×768 layouts in both languages and extra-large text with no horizontal overflow;
- a complete seven-day campaign to a 3-paw result, live language switching on the results page, and carry-over into Endless mode.

### Repository, continuous integration and GitHub Pages

Source code lives at **[niuqsoj/secondchance](https://github.com/niuqsoj/secondchance)** on GitHub, and the playable build is published at **[niuqsoj.github.io/secondchance](https://niuqsoj.github.io/secondchance/)**.

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every push, pull request and manual dispatch using Node 24: `npm ci`, typecheck, unit tests, Playwright Chromium E2E tests and the production build. On `main`, a successful run uploads `dist/` and deploys it to **GitHub Pages** with the official Pages actions. Playwright traces and screenshots from failed runs are uploaded as workflow artifacts; the full history is on the [Actions page](https://github.com/niuqsoj/secondchance/actions/workflows/ci.yml).

## Project structure

```text
.
├── .github/workflows/ci.yml    # CI verification + GitHub Pages deployment
├── docs/screenshots/           # README screenshots (WebP)
├── e2e/game.spec.ts            # Playwright browser scenarios
├── public/favicon.svg          # Shelter paw favicon
├── src/
│   ├── main.ts                 # Bootstrap + font/CSS imports
│   ├── audio.ts                # Web Audio lullaby + procedural SFX
│   ├── fullscreen.ts           # Fullscreen API adapter with webkit fallback
│   ├── storage.ts              # Versioned localStorage settings, progress, saves, validation
│   ├── game/
│   │   ├── types.ts            # Domain types
│   │   ├── content.ts          # Structural content: animals, visitors, upgrades, balance
│   │   └── engine.ts           # Pure rules: care, matching, shop, day loop, Endless generator
│   ├── i18n/
│   │   ├── index.ts            # t/tText/tCount, locale detection, money formatting, plurals
│   │   └── locales/            # en.ts (source of shapes) + fr.ts (typed translations)
│   ├── art/                    # Original inline SVG icons, pets, visitors and title scene
│   ├── ui/                     # Controller, pure view renderers and helpers
│   └── styles/                 # Design tokens and surface styles
├── tests/                      # Vitest suites
├── AGENTS.md                   # Architecture and conventions for AI agents/contributors
├── PROMPT.md                   # Self-contained build brief
├── LICENSE                     # MIT
└── README.md
```

## How it's built

The engine is pure and locale-free: it only knows IDs, traits, numbers and result codes. All wording lives in `src/i18n`, keyed by those IDs. Endless generation stores stable seeds, UIDs and copy indices, so switching languages re-renders the same generated animal or visitor without rerolling anything.

- **State:** `src/game/engine.ts` clones its input, mutates the clone and returns new state. All randomness uses the seeded PRNG stored in `state.rngState`; save shapes are validated before loading.
- **Rendering:** `src/ui/app.ts` is a single controller with delegated events and deliberate focus management. View renderers are pure functions of a view model; every user-visible string goes through the bilingual dictionaries.
- **Art:** `src/art/` contains all original SVG. SVG `<clipPath>` IDs are generated uniquely per call so multiple pets can share a page.
- **Fonts:** Fraunces and Nunito Variable via `@fontsource-variable` (SIL Open Font License), bundled into the production build.

### Save keys

| Key | Contents |
| --- | --- |
| `secondChance.v1.settings` | Language override, sound, volume, reduced motion, text scale, tutorial dismissal |
| `secondChance.v1.progress` | Endless unlock flag and best campaign paw rating |
| `secondChance.v1.save.campaign` | Campaign slot |
| `secondChance.v1.save.endless` | Endless slot |

Corrupt or incompatible saves are left untouched and reported with a notice; starting a new game cleanly overwrites the slot.

### Design notes

- **Content:** 24 named rescue animals (12 dogs, 12 cats, with 12 portrait looks per species) and 28 unique visitors, 6 upgrades, 7 daily diary entries, adopter thank-you letters and 5 Endless diary notes, all written in both languages. Each campaign uses 12 animals and 14 visitors; classic seed 0 keeps the original curated lineup for deterministic tests and saves.
- **Balance:** default values live in `src/game/content.ts` (`BALANCE`, `CARE_BASE`, `UPGRADES`). `tests/simulation.test.ts` plays a sensible route that rehomes 9 animals by Day 6 with 75 Trust, a do-nothing route that ends with one paw, and rerolled seeds with sensible play that also reach 3 paws.
- **Offline:** the production build bundles fonts, scripts, styles and SVG icons; it makes no network requests at runtime. Hosted screenshots and badges appear only in this README.

## Project documents

- [GitHub repository](https://github.com/niuqsoj/secondchance) — source code, issue tracker and Actions runs.
- [AGENTS.md](AGENTS.md) — architecture, conventions, guardrails and test checklist for AI coding agents and contributors.
- [PROMPT.md](PROMPT.md) — the complete build brief for recreating or substantially extending the game.

## License

[MIT](LICENSE) © 2026 niuqsoj. Bundled font families are distributed under the SIL Open Font License 1.1.
