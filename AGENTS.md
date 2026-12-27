# AGENTS.md

Guide for AI coding agents and contributors working on **Second Chance Shelter / Refuge Seconde Chance**.

Read this together with [README.md](README.md) (player/developer overview) and [PROMPT.md](PROMPT.md) (the full build brief).

## Ground rules

- This is a static, offline-capable browser game. Keep it that way: no backend, no runtime network calls, no accounts, no telemetry.
- Runtime stack is **Vite + TypeScript + vanilla DOM/CSS/SVG + Web Audio API + `localStorage`**. Do not add a UI framework, game engine, or state library without a clear reason.
- Keep the game fully bilingual (**English / Français**). Every user-visible string, content line, accessible name, tooltip, error, and toast must have both translations.
- Never hard-code user-facing English or French in views, the controller, the engine, or art. Put copy in `src/i18n/locales/en.ts` and `fr.ts` and read it through the i18n helpers.
- Preserve the cozy, non-punitive tone: animals are never harmed or euthanized; there is no fail state, only missed opportunities and slower trust growth.
- Do not weaken, delete, or skip tests just to make a change pass. Update tests when behaviour changes intentionally and add coverage for new rules or flows.

## Commands

```bash
npm install
npm run dev          # Vite dev server on port 4173 (strictPort)
npm run build        # tsc --noEmit && vite build → dist/
npm run preview      # serve production build on port 4173
npm run typecheck    # tsc --noEmit (src, tests, e2e, configs)
npm test             # Vitest, tests/*.test.ts (80 tests)
npm run test:e2e     # Playwright, e2e/game.spec.ts (10 scenarios)
```

- Node 20.19+ is required (developed on Node 24).
- Playwright reuses an existing server on `http://127.0.0.1:4173` if present. On a fresh machine run `npx playwright install --with-deps chromium` (system dependencies require admin rights).
- CI (`.github/workflows/ci.yml`) runs typecheck, unit tests, E2E and build on Node 24 for every push, pull request and manual dispatch. Pushes to `main` deploy `dist/` to GitHub Pages at https://niuqsoj.github.io/secondchance/.
- `npm run build` runs the strict type check; never commit code that fails it.
- For balance changes, run unit tests **and** E2E; `tests/simulation.test.ts` and the full-campaign E2E follow a specific 9-adoption route.
- Keep `package-lock.json` in sync with `package.json` (CI installs with `npm ci`); run `npm install` after changing dependencies or package metadata that affects the lockfile root entry.

## Repository, CI, and publishing

- **Repository:** [niuqsoj/secondchance](https://github.com/niuqsoj/secondchance) (public, default branch `main`).
- **Live site:** [niuqsoj.github.io/secondchance](https://niuqsoj.github.io/secondchance/), deployed from `main` by GitHub Actions. GitHub Pages is configured with **Source: GitHub Actions** (not a `gh-pages` branch); there is no committed build output.
- **Workflow:** `.github/workflows/ci.yml` (`CI & GitHub Pages`):
  - `verify` runs on every push, pull request and manual dispatch: Node 24, `npm ci`, typecheck, unit tests, `npx playwright install --with-deps chromium`, E2E tests, then `npm run build`. On failure it uploads `test-results/` and `playwright-report/` as the `playwright-artifacts` artifact (7-day retention).
  - `deploy` runs only for non-PR runs on `main` after `verify` succeeds: the build is uploaded with `actions/upload-pages-artifact` and deployed with `actions/deploy-pages` to the `github-pages` environment.
  - Top-level permissions are `contents: read`, `pages: write`, `id-token: write`. Concurrency cancels superseded PR runs but not `main` runs.
- `vite.config.ts` uses `base: './'` so the production bundle works from the `/secondchance/` Pages subpath. Keep asset references relative in `index.html` and CSS; do not switch to absolute `/assets/...` paths.
- **License:** MIT © 2026 niuqsoj (`LICENSE`). If the repository is renamed or transferred, update `LICENSE` only if the holder changes, and keep `package.json` (`homepage`, `repository`, `bugs`, `license`), README badges/links, `AGENTS.md`, and `PROMPT.md` in sync.
- **README screenshots:** `docs/screenshots/title.webp`, `gameplay.webp`, and `intro.webp` are real captures of the production build (1440×900 at 2×, encoded to 1800px-wide WebP). They are documentation assets only, never loaded by the game; regenerate them when visible UI or copy changes.
- **Doc changes:** README/AGENTS/PROMPT edits still trigger the workflow on push (there is no docs-only bypass). Verify links and screenshot paths with the repository-relative paths used on GitHub.

## Architecture map

```
src/game/
  types.ts      Domain types (GameState, CareResult, MeetResult, IntroEvaluation, …)
  content.ts    Static campaign content + balance constants (BALANCE, CARE_BASE, UPGRADES, ANIMALS, VISITORS, pools)
  engine.ts     Pure, locale-free rules: care, intro evaluation, adoption, purchases, endDay, recap, endless generation

src/i18n/
  index.ts      setLocale/getLocale, t/tText/tCount, formatMoney, detectLocale, fillTemplate
  locales/en.ts English UI dictionary + localized content. Exports types UiKey and ContentMessages.
  locales/fr.ts French dictionary/content typed as Record<UiKey, string> / ContentMessages

src/ui/
  app.ts        App controller: boots, loads storage, owns settings/progress/UI state, event delegation, focus, modal flow
  types.ts      UIState, ModalState, ActiveModal, ConfirmKind, ViewModel, PendingFocus
  title-view.ts / game-view.ts / modal-views.ts / results-view.ts   Pure HTML-string renderers
  helpers.ts    Localized content accessors, icon helpers, need/care key maps

src/art/        Original inline SVG art: icons, pets, visitor avatars, title scene
src/audio.ts    AudioEngine (procedural Web Audio lullaby + SFX)
src/fullscreen.ts  Fullscreen API adapter (standard + webkit fallback)
src/storage.ts  Versioned localStorage, normalization, validation, slot keys
src/styles/     base.css (tokens/shared), title.css, game.css, overlays.css, results.css
.github/workflows/ci.yml   CI verification + GitHub Pages deployment
docs/screenshots/          README screenshots (WebP)
tests/          Vitest suites
e2e/            Playwright suite
AGENTS.md / PROMPT.md / LICENSE / README.md
```

### Engine rules

- Everything in `src/game/engine.ts` is pure: clone the input state (`cloneState`), mutate the clone, return new state/result objects. UI code never mutates game state directly.
- The engine knows only IDs, numbers, traits, and result codes. It must never import from `src/i18n`, `src/ui`, or `src/art`.
- All randomness must use the seeded PRNG state stored in `state.rngState` (`nextRandom` / `randomInt` / `pick`). Do not call `Math.random()` inside the engine or generators, so Endless saves stay deterministic.
- UI and tests rely on stable generated UIDs (`ga-…`, `gv-…`) and counters. Preserve that scheme when extending Endless.
- Save shape (`GameState.version === 1`) is validated by `isValidGameState`. Any incompatible schema change needs a version bump and migration path; do not silently reuse `secondChance.v1.*` keys with a different shape.

### Current balance (source of truth: `src/game/content.ts`)

- Needs scale 0–100. Ready thresholds: Belly ≥ 50, Spirits ≥ 60, Cleanliness ≥ 50, Health ≥ 60.
- Day: 7 pips (8 with `volunteer`), $25 city grant each morning, starts with $40 before Day 1's grant, Trust starts at 25 and clamps 0–100. Base capacity 2, +1 with `extraKennel`.
- Care actions, each usable **once per animal per day**:

  | Action | Pips | Cost | Gain |
  | --- | --- | --- | --- |
  | Feed | 1 | $4 ($2 with `heartyKibble`) | +35 Belly (+45 with `heartyKibble`) |
  | Play | 1 | Free | +30 Spirits (+40 with `playYard`) |
  | Freshen up | 1 | Free | +35 Cleanliness |
  | Vet check | 2 | $18 | +45 Health |

- Care is blocked when already used today, the target stat is 100, pips are insufficient, or coins are insufficient. Respect that order of checks in `careAvailability`.
- Introduction costs 1 pip whether it succeeds or is declined. It succeeds only if the visitor's species/must-have/avoid rules pass and the animal is Ready.
  - Good fit: $25 fee, +4 Trust.
  - Perfect fit (bonus trait matched): $35 fee, +6 Trust.
  - `matchmakerNook`: perfect fits add another $10 and +2 Trust.
- Overnight: Belly −15, Cleanliness −10, Spirits −5. With `cozyKennels`: Belly −15, Cleanliness −5, Spirits 0.
  - Neglect check happens **before** overnight decay: if Belly or Cleanliness is below 25 at day's end, Health −15 and Trust −5 for that animal.
- Upgrades: `extraKennel` $45; `heartyKibble` $32; `playYard` $38; `cozyKennels` $34; `matchmakerNook` $55 (needs 40 Trust); `volunteer` $60 (needs 45 Trust, grants +1 pip immediately and every morning).
- Campaign: 7 days, 2 arrivals/day on Days 1–6 and 2 visitors/day across all 7 days. Pool: 24 named animals (12 dogs, 12 cats) and 28 visitors. Each new seeded campaign (`createCampaignState(seed)`) rolls 6 of 12 dogs + 6 of 12 cats and picks 14 distinct visitors from the pool; day visitors are generated from unused pool members compatible with currently sheltered animals, never rerolled on reload/locale change. Seed `0` (and legacy saves without `usedVisitorIds`) keeps the classic 12-animal/14-visitor schedule. After Day 7's recap, `continueAfterRecap` moves to the `results` phase.
- Paws: 3 = ≥ 9 adoptions and Trust ≥ 60; 2 = ≥ 6 adoptions and Trust ≥ 40; otherwise 1.
- Adoption records keep a `letterTemplate` index (`adoptions.length % 3`) and everything needed for the letters wall and celebration, including look/avatar and traits.
- Endless: every morning fills empty kennels with generated animals (up to capacity), then generates 2 visitors. Visitors must be trait-compatible with a sheltered animal and each visitor's bonus must differ from must/avoid. Generated copy pools are 8 homes, 8 quotes, 4 introductions per species, 8 trait bio lines, 5 story openers per species, 5 story wishes, and 5 diary notes; keep generated counts, array lengths, and `GENERATED_*` constants in sync. Generated bios (UID, species, traits) and stories (UID, species) are derived deterministically so they stay stable across renders, locale switches, and reloads. Fresh Endless states store `seed` and shuffle each name-pool cycle from it (no sequential Praline/Léa opening; no repeats within a cycle); legacy saves without `seed` keep the old sequential fallback.

### Day/phase machine

`briefing → play → recap → (next briefing | results)`

- `createCampaignState()` / `createEndlessState()` call `beginDay()` and start in `briefing`.
- `confirmBriefing()` moves to `play`.
- `endDay()` computes overnight, trust, clears visitors/pips, stores `daySummary`, moves to `recap`.
- `continueAfterRecap()` either advances to the next day (new `briefing`) or, for a campaign after Day 7, moves to `results`.
- `results` is a full-screen view, not a modal; only confirmation dialogs may be open on top of it.

## i18n rules

- `en.ts` is the source of key/shape types. `fr.ts` is typed against `UiKey` and `ContentMessages`; TypeScript fails if a key is missing or extra.
- `tests/i18n.test.ts` also checks key parity, non-empty values, placeholder parity per key and in content, plural key pairs, and fixed content lengths.
- Use `t(key, params)` for HTML interpolation (params are escaped), `tText` for plain text/attributes/announcements, `tCount(base, count)` for `.one`/`.other` keys. Content templates use `fillTemplate`.
- Static dictionary copy is trusted HTML-ish text: prefer typographic quotes/apostrophes in French and avoid raw `"` in strings used inside attributes. Interpolate dynamic names via `t()` rather than string concatenation in templates.
- French copy conventions: natural French (not literal translation), curly apostrophe `’`, non-breaking spaces (`\u00A0`) before `! ? : ;` and inside guillemets, `Intl.PluralRules` (0 is singular in French) via `tCount`, and `formatMoney` (`$4` in English, `4 $` in French). Use inclusive/neutral phrasing where natural.
- Names are proper nouns stored structurally (same in both locales). Static animal/visitor copy lives in both locale `content` objects, keyed by the same IDs. Generated copy comes from localized pools/trait lines. Every static animal has both a `bio` and a `story`; `animalBio()` and `animalStory()` in `src/ui/helpers.ts` select static copy by `defId` or deterministic generated copy.
- Never translate state keys, content IDs, trait IDs, or save keys. Switching locale re-renders content from IDs; it must not reroll generated entities or lose game state.

## UI/controller conventions

- `App` attaches `click`, `input`, and `change` listeners **once** to `#app`; `render()` replaces `#screen-root` and (if needed) `#modal-root` HTML. Do not attach per-element listeners inside renderers. Add controls using `data-action` (plus `data-*` payload attributes) and extend `handleClick`.
- Rendering is: resolve active modal from phase/UI state → build `ViewModel` → screen HTML (`renderTitle`, `renderGame`, or `renderResults`) → modal HTML (`renderModal`). Keep renderers pure functions of the view model.
- Active modals:
  - `ui.modal` holds transient modals (`confirm`, `shop`, `settings`, `help`, `menu`, `intro`, `adoption`, `story`). The read-only `story` modal opens from the selected-animal tray's Story button and stores the `animalUid`, so it works for both campaign and Endless animals.
  - Game phases `briefing` and `recap` resolve to non-dismissible modals and take precedence over `ui.modal`.
  - On `results` and `title`, only relevant transient modals render. Keep `resolveActiveModal()` and `modalKey()` in sync when adding modal types.
- Focus management is deliberate:
  - Background screen is wrapped in `inert` while a modal is open; dialogs have `role="dialog"`, `aria-modal="true"`, and `aria-labelledby="modal-title"`.
  - `data-focus-key` preserves focus across re-renders (critical for settings controls, care buttons, language/results buttons).
  - `data-autofocus` marks the default control for newly opened modals (safe action for confirmations/previews; primary CTA for briefings/recap/success).
  - `pendingFocus` / `modalOpener` restore focus to the opener on close; event handlers set these before calling `render()`. When a control disappears or becomes `disabled`, either focus a sensible replacement (e.g. upgrade article after purchase) or use `aria-disabled="true"` instead of native `disabled` (used for care buttons, meet buttons, and buy buttons so keyboard focus is not lost).
- `aria-disabled` controls remain clickable at the DOM level; guard their actions in the click handler and keep their visible labels accurate.
- In the shelter grid, each `button.animal-card` is wrapped in an `article.animal-tile` with a sibling `p.animal-intro` showing `animalBio(animal)` (localized static bio or deterministic generated bio). The card's `aria-describedby` points to `animal-intro-<index>`. Keep `.animal-tile` as the flex/grid-sized item when adjusting responsive rules, and keep the intro outside the button so the accessible name stays concise.
- The selected-animal tray always exposes a visible **Story** button with `data-action="open-story"`, `data-animal-uid`, and `data-focus-key="story-<uid>"`. It opens the `story` modal; closing via the header X, backdrop, Escape, or footer button restores focus to that tray button. The introduction preview shows the unchanged `bio` strip first and the `story` strip directly beneath it.
- Keyboard handling lives in `handleKeydown`: Tab traps inside an open modal, Escape closes dismissible modals, `F` toggles fullscreen (skip when an editable target/shift/modifier), digits `1`–`4` trigger care only during play with no modal. Digits intentionally ignore Shift so AZERTY users can produce them.
- Toasts live outside `#app` (`#toast-root`, visual only, `aria-hidden`); announcements go through the `#live` polite region. Use `showToast` / `announce`; don't duplicate both in callers unless intentional.
- Modal opener chain: opening Help/Settings from the pause menu keeps the menu's opener, so closing returns focus to the HUD menu button. Confirmations default focus to Cancel. Intro previews default to Cancel when the match would fail or waste a pip.
- Persist game state after every successful mutation and settings after every change. If storage writes fail, warn once via toast (`toast.saveFailed`) and keep playing.
- Language, motion, and text-scale changes apply through `applySettingsToDocument()` (`html[lang]`, `--text-scale`, `data-text-scale`, `data-reduced-motion`) and are saved in `secondChance.v1.settings`.

## Art and styling

- All illustrations are original inline SVG in `src/art/`; no external image files or stock assets.
  - `pets.ts`: `DOG_LOOKS` and `CAT_LOOKS` each have 12 looks (`GENERATED_LOOK_COUNTS` must stay in sync) so all 12 dogs and 12 cats in the campaign pool have distinct portraits. SVG `<clipPath>` IDs are generated uniquely per call via the module counter. Use `petPortrait()`; pass `showBackground: false` when embedding in scenes/trays. All pet SVG strings need unique IDs.
  - `visitors.ts`: `AVATAR_LOOKS` has 14 looks (matches `GENERATED_VISITOR_AVATAR_COUNT` and static visitor avatar indexes 0–13).
  - `scene.ts`: title illustration composes nested pet SVGs; its title/desc are localized via call arguments.
  - `icons.ts`: single-source line/filled icons via `icon(name)`.
- CSS is split by surface and imported from `src/styles/index.css`. Use the existing tokens in `base.css` (cream paper, sage, terracotta, honey, rose, sky; Fraunces + Nunito Variable). Match the existing rounded, hand-crafted look; do not introduce component-library styles.
- Layout targets: desktop-first at 1280×720, 1366×768, 1024×768, 1920×1080, and 2560×1080; game shell fits `100dvh` at standard text size. Try to keep 1024×768 free of clipping, and verify French strings at that size. At text scale >1 cards may wrap and the shell/panels scroll internally instead of truncating labels.
- Reduced motion: CSS turns off animations/confetti under `prefers-reduced-motion` or `html[data-reduced-motion="true"]`. New decorative motion must respect both.

## Persistence

- Keys: `secondChance.v1.settings`, `secondChance.v1.progress`, `secondChance.v1.save.campaign`, `secondChance.v1.save.endless`.
- Settings (`secondChance.v1.settings`): `{ version: 1, locale: 'en'|'fr'|null, sound, volume, reducedMotion, textScale, tutorialDismissed }`. `locale: null` means auto-detect from `navigator.languages` on boot; an explicit choice persists.
- Progress (`secondChance.v1.progress`): `{ version: 1, endlessUnlocked, bestPaws }`. Endless and best paws unlock when the campaign results phase is reached.
- Campaign/Endless saves store `{ version: 1, state: GameState }` in separate keys. `loadGame()` validates full state and mode-slot match, and treats wrong versions, missing fields, invalid nested values, or phase inconsistencies as corrupt. Corrupt data is reported once and left untouched until a new game overwrites it. Optional additive fields (`seed` on new Endless saves, `usedVisitorIds` on rerolled campaign saves) are validated when present and absent in legacy states; keep old saves playable without a version bump.
- `loadSettings` / `loadProgress` normalize bad values instead of throwing. Do not change key names without a migration.

## Audio and fullscreen

- `AudioEngine` uses only Web Audio oscillators/gains; no audio files. It must never throw into gameplay. `unlock()` is called from `pointerdown`/`keydown` capture handlers once user activation exists; music starts only when sound is enabled. Respect `settings.sound` and `settings.volume`. Keep SFX short and gentle.
- Fullscreen goes through `createBrowserFullscreenAdapter()` → `createFullscreenAdapter(document)`; call only from real user gestures. `fullscreenchange` updates `App.isFullscreen` and re-renders so labels/icons stay accurate. Requests may reject or be unsupported; catch and show `toast.fullscreenUnavailable`. Never auto-enter fullscreen on load. Escape is owned by the browser in fullscreen; dialogs always have visible close buttons / Cancel actions.
- E2E uses trusted Playwright clicks/presses. Headless/CDP Escape may not simulate the browser's native fullscreen exit; the adapter test covers the change event.

## Testing checklist for changes

Run before finishing:

```bash
npm run typecheck
npm test
npm run build
npm run test:e2e   # required for UI, flow, focus, fullscreen, copy, or layout changes
```

- **Engine/rule changes:** add/adjust Vitest cases in `tests/engine.test.ts`; keep `tests/simulation.test.ts` balanced (a sensible plan reaches 9 adoptions and ≥60 Trust by Day 6; the do-nothing route ends with 1 paw; no soft-locks when coins hit 0). Verify saved state still passes `isValidGameState`.
- **i18n/content changes:** add keys to both locales; ensure key/placeholder parity and array length checks pass; check French copy on 1024×768 and at 1.25 text scale. Static content lengths are asserted against `GENERATED_*` constants and `LETTER_TEMPLATE_COUNT`.
- **UI changes:** E2E defaults to `locale: 'en-US'`, 1280×800 and port 4173. Use the existing data attributes/focus keys (`data-testid`, `data-focus-key`, `data-action`). Tests assert no console errors. The full campaign E2E is the longest (~30s); keep its route valid if balance/UI selectors change.
- **Accessibility changes:** verify focus trap, Escape behavior, focus restoration, visible labels, and `#live` announcements manually or via E2E.
- **Docs/content-only changes:** links, screenshot references, badge URLs, and workflow descriptions must resolve against `niuqsoj/secondchance`; no test run is required locally for pure prose edits, but the push still runs CI.

## Definition of done

- The app builds and passes typecheck, unit tests, and relevant E2E tests.
- No untranslated or hard-coded user-facing text in either language.
- Keyboard-only path works for selection, care shortcuts, modals, and confirmations; focus is never lost to `<body>` after a modal action.
- Autosave works after actions; refresh → Continue restores the same state; corrupt saves fail gracefully.
- Standard layouts fit at 1024×768, 1366×768, and 1920×1080; extra-large text has no horizontal overflow and remains usable.
- README / AGENTS / PROMPT are updated when public behaviour, commands, architecture, rules, repository URLs, CI, or deployment details change; README screenshots are refreshed when the visible UI changes.
