# Build Prompt — Second Chance Shelter / Refuge Seconde Chance

Use this document as a self-contained brief for a coding agent (or team) to build or substantially rebuild this game. It captures the product requirements that produced the current repository, including the later additions of **fullscreen mode** and **French support**.

When working inside this repository, [AGENTS.md](AGENTS.md) describes the concrete code conventions and commands, and `src/game/content.ts` is the executable source of truth for balance and content data. The values below mirror the current implementation.

> **Published reference:** [github.com/niuqsoj/secondchance](https://github.com/niuqsoj/secondchance) · live at [niuqsoj.github.io/secondchance](https://niuqsoj.github.io/secondchance/) · MIT © 2026 niuqsoj · README screenshots in [`docs/screenshots/`](docs/screenshots/).

---

## 1. Role and objective

Act as a senior front-end game developer and product designer. Build a polished, cozy, single-player browser game called **Second Chance Shelter** (French display title: **Refuge Seconde Chance**) about rescuing and rehoming dogs and cats at a small neighborhood shelter.

The game must be immediately playable in a desktop browser, fully usable in **English and French**, support a proper **fullscreen mode**, require no backend or account, and ship with original art and audio, automated tests, and clear developer documentation.

Tone: warm, gentle, hopeful, and never guilt-driven. Animals are never euthanized or permanently lost. There is no hard fail state; poor choices only lose time, opportunities, or trust.

---

## 2. Deliverables

A working project containing:

1. A static browser game built with **Vite + TypeScript** (strict), vanilla DOM/CSS/SVG, Web Audio API, and `localStorage`.
2. Original inline SVG art for animals, visitors, icons, and a title illustration; no stock images or external image files.
3. Synthesized Web Audio background music and sound effects; no external audio files.
4. Complete English and French copy for every screen, rule explanation, generated line, letter, accessibility label, tooltip, error, and toast.
5. Working fullscreen mode across the title screen, gameplay, and settings.
6. Versioned, validated persistence for settings, progress, campaign save, and Endless save.
7. Tests: unit/rule/integration tests, a balance simulation, and real-browser end-to-end scenarios.
8. Docs: a polished `README.md` (landing page with screenshots, live link, rules, run/play/test guide), `AGENTS.md` (agent/contributor guide), and this `PROMPT.md`.
9. Repository and release setup: MIT `LICENSE`, `.github/workflows/ci.yml` for verification and GitHub Pages deployment, and `package.json` metadata (`license`, `engines`, `homepage`, `repository`, `bugs`).

---

## 3. Game concept and session shape

- **Fantasy:** You have reopened a tiny neighborhood animal shelter. Each day, rescue animals arrive, visitors come hoping to adopt, and you decide how to spend limited time and money.
- **Campaign length:** 7 in-game days, roughly 20–30 minutes on a first playthrough.
- **Campaign goal:** by the end of Day 7, rehome **9 animals** and reach **60 Trust** for a 3-paw result.
- **Paw rating:**
  - 3 paws: ≥ 9 adoptions **and** Trust ≥ 60.
  - 2 paws: ≥ 6 adoptions **and** Trust ≥ 40.
  - 1 paw: anything else.
- **After the campaign:** the results screen unlocks **Endless mode**, which can continue with the campaign's upgrades, Trust, and funds.
- **No fail state:** the daily city grant guarantees the player can always recover; animals never die or disappear due to neglect.

---

## 4. Core rules and balance

All numbers live in one content/balance module and are covered by tests.

### 4.1 Daily loop

1. **Morning briefing:** a short diary note, a **$25 city grant**, new animals arriving if kennels are free, and today's visitors. The player confirms the briefing to start play.
2. **Play:** the player has **7 time pips** per day and spends them on care actions and adoption introductions.
3. **End day:** if pips remain and animals are present, ask for confirmation before ending the day.
4. **Evening recap:** homes found, unmatched visitors, funds ledger, per-animal overnight changes, Trust after the day, and any neglect warnings.
5. Next morning (or campaign results after Day 7).

Starting funds are **$40**, plus Day 1's $25 grant, so the player begins Day 1 with **$65**. Starting Trust is **25** (clamp 0–100). Base kennel capacity is **2**, increasing to **3** with the Extra kennel upgrade.

### 4.2 Needs and care actions

Each animal has four needs from 0–100: **Belly, Spirits, Cleanliness, Health**.

An animal is **Ready for adoption** when:

- Belly ≥ 50
- Spirits ≥ 60
- Cleanliness ≥ 50
- Health ≥ 60

Each care action can be used **at most once per animal per day**. Actions are blocked if already used today, the target stat is already 100, pips are insufficient, or coins are insufficient.

| Action | Pips | Cost | Effect | Upgraded effect |
|---|---|---|---|---|
| Feed | 1 | $4 | +35 Belly | Hearty kibble: $2, +45 Belly |
| Play | 1 | Free | +30 Spirits | Play yard: +40 Spirits |
| Freshen up | 1 | Free | +35 Cleanliness | — |
| Vet check | 2 | $18 | +45 Health | — |

Stats clamp at 0–100. Show current values, target thresholds, and readiness clearly on the animal card.

### 4.3 Visitors and adoption matching

Each day has **2 visitors** (14 distinct visitors across a campaign, drawn from a pool of 28). A visitor lists:

- species preference: dog, cat, or either;
- a **must-have** trait (required);
- a **bonus** trait (optional, upgrades fit to Perfect);
- a trait to **avoid** (the animal must not have it).

Available traits (8): gentle, playful, shy, energetic, independent, cuddly, calm, chatty.

An introduction costs **1 pip** whether it succeeds or fails. Before confirming, show a complete preview with every check and the outcome:

- Species preference met, must-have present, avoid trait absent, and the animal is Ready → adoption succeeds.
  - Good match (bonus not matched): **$25** donation, **+4 Trust**.
  - Perfect match (bonus matched): **$35** donation, **+6 Trust**.
  - With the Matchmaker nook upgrade, perfect matches add **+$10** and **+2 Trust**.
- A failed introduction consumes the pip, gives clear feedback, removes nothing, and leaves both the animal and visitor available for the rest of the day.
- A visitor can adopt at most one animal. Unmatched visitors leave at day's end with no direct trust penalty.
- The preview must let the player see the result before choosing to spend a pip; failed introductions show safe, friendly feedback and the visitor stays.

When an animal is successfully adopted, remove it and the visitor, credit the fee and Trust, record an adoption entry (day, animal identity/look/traits, visitor, fit, fee, trust gain, letter template index), and celebrate with a modal.

### 4.4 Overnight and neglect

After the player ends the day, before the next morning:

- Normal overnight changes: Belly −15, Cleanliness −10, Spirits −5.
- With **Cozy kennels**: Belly −15, Cleanliness −5, Spirits 0.
- **Neglect check happens before overnight decay:** if an animal's Belly or Cleanliness is below 25 at day's end, it is neglected: Health −15 and Trust −5 for that animal.
- Stats clamp at 0–100. Trust clamps at 0–100.

The recap must list each remaining animal's before → after changes and clearly flag neglect and its effects. If no animals remain, show a calm empty-kennels message.

### 4.5 Upgrades

Six permanent upgrades for the current run:

| Upgrade | Price | Trust requirement | Effect |
|---|---|---|---|
| Extra kennel | $45 | — | Capacity +1 (2 → 3); the extra space can be used from the next morning |
| Hearty kibble | $32 | — | Feeding costs $2 instead of $4 and restores +45 Belly instead of +35 |
| Play yard | $38 | — | Play restores +40 Spirits instead of +30 |
| Cozy kennels | $34 | — | Overnight: Cleanliness −5 instead of −10; Spirits 0 instead of −5 |
| Matchmaker nook | $55 | 40 Trust | Perfect matches give +$10 fee and +2 Trust |
| Volunteer helper | $60 | 45 Trust | +1 time pip each morning, including immediately on purchase |

Purchases are blocked when already owned, Trust is too low, coins are insufficient, or the game is not in play. Show a clear state on each card: buy, owned/installed, Trust locked, or not enough funds.

---

## 5. Campaign content and schedule

Campaign content requires a pool of **24 named animals** (12 dogs, 12 cats) and **28 unique visitors**, plus **7 diary notes**, adopter letters, and localized bios, quirks, and short backstories for every animal. Each new seeded campaign selects **12 animals** (6 dogs, 6 cats) and hosts **14 distinct visitors** over the week; seed `0` keeps the classic curated lineup below.

### 5.1 Classic arrivals (seed 0; filled in order when kennel space is available)

For seeded campaigns, 6 of the 12 dogs and 6 of the 12 cats are shuffled across Days 1–6 (one dog + one cat each morning, with pair order shuffled).

| Day | Animals |
|---|---|
| 1 | **Biscuit** — dog, gentle, cuddly · **Mochi** — cat, gentle, shy |
| 2 | **Pepper** — dog, playful, energetic · **Luna** — cat, independent, calm |
| 3 | **Bijou** — cat, cuddly, chatty · **Marcel** — dog, calm, cuddly |
| 4 | **Nala** — dog, gentle, playful · **Nougat** — cat, playful, energetic |
| 5 | **Pixel** — dog, shy, calm · **Zaza** — cat, chatty, independent |
| 6 | **Rusty** — dog, playful, chatty · **Charlie** — cat, gentle, playful |

If kennels are full in the morning, eligible arrivals wait and fill free kennels on a later morning in their original order. No new arrivals after the schedule is exhausted.

### 5.2 Visitors and wishes

| Day | Visitors (species preference; must-have; bonus; avoid) |
|---|---|
| 1 | **Maya** (cat; gentle; shy; energetic) · **Tom** (either; cuddly; gentle; energetic) |
| 2 | **Inès** (either; calm; independent; energetic) · **Sam** (either; playful; energetic; shy) |
| 3 | **Nadia** (either; chatty; cuddly; independent) · **Eli** (either; calm; cuddly; energetic) |
| 4 | **Manon** (cat; playful; energetic; shy) · **Hugo** (either; gentle; playful; energetic) |
| 5 | **Jules** (cat; independent; chatty; cuddly) · **Rosie** (either; shy; calm; energetic) |
| 6 | **Paul** (either; playful; chatty; independent) · **Amélie** (either; calm; cuddly; shy) |
| 7 | **Noé** (either; chatty; cuddly; energetic) · **Clara** (either; gentle; cuddly; independent) |

Every visitor also needs a name, a short home description, and a warm first-person quote in both languages. Animal copy needs a short personality bio and a short backstory in both languages; the backstory explains how the animal came to the shelter and what kind of home they hope for. In seeded campaigns, each morning picks 2 unused visitors from the 28-visitor pool whose wishes fit currently sheltered animals (preferring different targets and perfect/good matches), so a campaign hosts 14 distinct visitors; the table above is the classic seed `0` schedule. Initial animal stats should be tuned so the game creates meaningful time trade-offs without becoming unwinnable; the reference values live in `src/game/content.ts`.

A reference sensible route rehomes two animals on Day 1, Pepper on Day 2 (after buying Extra kennel), Luna + Bijou on Day 3, Nougat on Day 4, Pixel on Day 5, and Marcel + Nala on Day 6, reaching 9 adoptions and 75 Trust by Day 6. Day 7 can still be played for more adoptions before the results screen. Do not hard-code that route as the only solution: visitors have overlapping enough wishes that reasonable alternative plans can also succeed.

### 5.3 Diary notes and adopter letters

- Write 7 daily diary notes that mark the arc of the week (welcome, word spreading, halfway, final day, etc.).
- At adoption, store a letter template index (`adoptions.length % 3`). Results shows a letter wall with one thank-you letter per adoption, using 3 templates per species (dog/cat) with the animal's name interpolated, signed by the adopter. Letters should feel personal and reference the animal.

---

## 6. Endless mode

- Unlocked when a campaign reaches its results screen, and carries the campaign's upgrades, Trust, and current funds into the new mode (plus the daily grant).
- Starts at Day 1 of Endless, with a seeded generator saved in state so runs are deterministic and reproducible for tests.
- Every morning: fill empty kennels up to capacity with generated animals, then generate 2 visitors.
- Generated visitors must always be adoptable in principle: pick a sheltered target animal, use its species (or "either" with some probability), a must-have trait from the target, a bonus trait (usually its other trait), and an avoid trait the target does not have. With 2+ animals, visitors should usually target different animals. A visitor's bonus must differ from its must and avoid traits.
- Generated animals: species, two distinct traits, one of 12 looks per species, UIDs like `ga-<n>`, names from a seed-shuffled pool (no repeats within a cycle), and varied starting stats. Generated visitors: UIDs like `gv-<n>`, names from a seed-shuffled pool, one of 14 avatar variants, and copy indices for home/quote pools.
- Copy pools: at least 8 home descriptions, 8 quotes, 4 intro lines per species, one bio line per trait, 5 story openers per species, and 5 story wishes; 5 Endless diary notes cycled by day. All localized in both languages, and generated stories must stay deterministic from the animal UID.
- Endless never ends; the HUD shows the day number, adoption total, Trust, pips, and funds without the campaign's `/7` or `/9` goal denominators.
- Use only the seeded PRNG (`state.rngState`, e.g. mulberry32) in the engine/generator; never `Math.random()`. Language switching must re-render the same generated animals/visitors without rerolling.

---

## 7. UX, screens, and visual direction

### 7.1 Screens

- **Title:** illustrated hero, brand, primary action (Continue campaign / Start campaign), Endless action (locked until unlocked; Start or Continue), secondary actions (New campaign, new Endless when saves exist), How to play, Settings, sound toggle, fullscreen button, language switch (top bar), short footer, and "Continue" metadata (day, adoptions). Include a saved-campaign results state ("View campaign results").
- **Main game:**
  - Top HUD: brand, day, time pips, funds, Trust (with campaign goal marker), adoptions (count/9 in campaign, total in Endless), Shop, sound, fullscreen, menu.
  - Kennel panel: heading + animal count + End day button; an onboarding guide banner on Day 1 until the first adoption or dismissal; animal cards with portrait, name, species, trait chips, four need meters with target ticks, and a Ready stamp, each with its short localized intro bio panel directly underneath; support 2–3 cards.
  - Care tray: selected animal identity/hint + four care buttons with icon, name, cost, keyboard shortcut badge, used/disabled states and clear reasons.
  - Visitor rail: scrollable list of visitor cards with avatar, name, home, quote, wish chips (wants species, must-have, bonus, avoids), and a Meet button that names the selected animal. Disable/relabel when there is no selection or no time.
  - Empty states for quiet kennels and for all visitors having gone home happy.
- **Modals:** briefing, introduction preview (with bio strip, story strip below it, wishes checklist, readiness checklist, outcome banner, rewards, confirm/cancel or safe warning), animal story modal (opened from the visible Story button in the selected-animal tray), adoption celebration (hearts, fit badge, rewards, primary CTA), end-of-day confirmation, recap, shop, settings, help, pause menu, generic confirmation, and save-overwrite confirmations.
- **Results:** full-screen campaign summary with animated paw medals (1–3), headline/subtitle by rating, goal checklist with status, four stats (animals rehomed, perfect matches, Trust, total adoption donations), a scrollable letter wall, Continue in Endless, Start a new campaign, Back to title, language switch, sound, and fullscreen controls.
- **Help:** how to play, campaign goal, daily rhythm with care list, matching rules, overnight/neglect rules, and shortcuts.
- **Settings:** language, text size (Standard / Large / Extra large), sound switch, volume slider, reduce motion switch, fullscreen button, Done.

### 7.2 Onboarding and copy tone

- Day 1 briefing welcomes the player and explains the 3-paw goal.
- A compact "Getting started" guide on Day 1 tracks Pick an animal → Care until Ready → Introduce them to a visitor, links to Help, can be dismissed, and disappears after the first adoption.
- Use warm, clear microcopy; explain disabled states and failures with gentle, specific wording. All user-facing strings and content are bilingual.

### 7.3 Visual design

- Warm, sunlit paper-craft shelter aesthetic: cream paper backgrounds, sage green, terracotta, honey, soft rose, sky blue, charcoal-moss ink. Rounded cards, pill buttons, soft depth, restrained shadows, hand-crafted display type.
- Typography: bundled **Fraunces Variable** (display, with italic) and **Nunito Variable** (body) via `@fontsource-variable/*`. They must support French accents and typographic characters.
- Original inline SVG pet portraits: modular species looks (ears, coat/ear/muzzle colors, markings, collars/bandanas, accessories) with expressive eyes, blinking, tail wag, and subtle idle motion. The 12 static dogs and 12 static cats each map to a distinct look; Endless picks from 12 looks per species. Generate unique SVG `<clipPath>` IDs per rendered instance.
- Visitor avatars: 14 modular illustrated portraits (skin/hair/shirt/background/glasses/earrings variants) in tinted circles.
- Title illustration: a sunny shelter facade with a tree, plants, bunting, chimney smoke hearts, a dog and cat out front, and soft drifting clouds.
- Icons: consistent inline stroke/fill icon set (paw, heart, coin, clock, calendar, bowl, ball, sparkle, stethoscope, home, bed, heart-hands, kibble, users, lock, check, award, moon, sun, leaf, bag, sound, fullscreen, menu, close, arrows, help, warning, settings, etc.).
- Motion: gentle blink/tail/bob, modal entry, ready-stamp pop, floating hearts on adoption, falling confetti/hearts on results. Everything must respect reduced motion.
- Target desktop-first layouts at **1280×720, 1366×768, 1024×768, 1920×1080, and 2560×1080**, plus a usable stacked fallback below ~960px. No horizontal overflow at target sizes. The main game at standard text size fits a 1024×768 viewport without clipping primary controls.

### 7.4 Audio

- No audio files. Use Web Audio oscillators/gains for:
  - a gentle looping lullaby (warm pad, soft bass, sparse music-box notes) that only starts after a user gesture and respects mute/volume;
  - synthesized SFX for feeding, play, cleaning, vet, adoption (extra sparkle for perfect), declined intro, coin/purchase, day start/end, and UI opens/clicks.
- Audio must never throw into gameplay; if the browser blocks or lacks Web Audio, the game continues silently.
- Start/resume audio on first `pointerdown`/`keydown` unlock handler.

---

## 8. Fullscreen mode (required)

- Use the browser **Fullscreen API** on the app root, wrapped in a small adapter with a webkit fallback and feature detection.
- Entry points: a fullscreen icon button on the title screen, a button in the HUD (or accessible control group), and a dedicated row/button in Settings. Show localized Enter/Exit labels and titles (e.g. "Enter fullscreen (F)" / "Exit fullscreen (F)").
- Keyboard shortcut **F** toggles fullscreen; ignore it when a modifier/Shift is held or focus is in an editable control. Do not hijack typing.
- The request must come from a user gesture. On `fullscreenchange`, sync UI state (`isFullscreen`), labels, icons, and controls. Never auto-enter fullscreen on page load, and do not persist fullscreen across reloads. If unsupported or rejected, show a brief localized notice and leave the game running normally.
- Entering/exiting fullscreen must not reset game state, modal state, audio, or selection. Preserve keyboard focus on the toggle or current control.
- In fullscreen, `Escape` is owned by the browser to exit fullscreen; sync the UI when that happens. Do not promise that Escape closes dialogs while fullscreen — every modal must have a visible close/Cancel button. In windowed mode, Escape closes dismissible dialogs.
- **Layout:** fill the viewport fluidly with a max-width container (~1760px) for ultrawide screens; preserve SVG aspect ratios; panels scroll internally when vertical space is tight; modals stay centered within the fullscreen viewport and scroll internally.
- Verify at 1366×768, 1920×1080, 2560×1080 (ultrawide), 1024×768, and 16:10 where practical. Verify the toggle on title, in play, and in Settings, including focus and state preservation.
- Testing: unit-test the adapter with a fake document (support detection, request/exit/toggle, prefixed fallback, change listeners, rejection handling); E2E-click the button with trusted input and assert `document.fullscreenElement` and synced labels. A real-browser check (e.g. Chrome via bridge) should confirm the F shortcut; note that synthetic CDP Escape may not perform the browser's native fullscreen exit.

---

## 9. French support (required)

- Ship **complete English and French** localization. The game auto-detects French when any `navigator.languages` entry starts with `fr` (first visit, no stored preference); otherwise English. An explicit language choice always wins and is persisted.
- Visible language switching:
  - title screen (EN / FR segmented control);
  - Settings (language row, applies immediately even mid-modal);
  - results top bar (so the finale and letters can be re-read in the other language).
- Switching language applies instantly without reload, state loss, entity reroll, or audio/state reset. Modal state and current day survive.
- Update `<html lang>`, document `<title>`, and meta description. Localize all UI, help, tutorial, settings, errors, tooltips, toasts, ARIA labels, live-region announcements, SVG title/description, animal bios and stories, visitor homes/quotes, traits, upgrades, diary notes, letters, results copy, and Endless generated copy.
- Generated Endless content stores language-neutral structural data (seed, UIDs, species, traits, look/avatar variants, copy indices). Rendering pulls copy from the active locale; never store translated strings in game state.
- Do not ship runtime machine translation: both locales are bundled in the static build. Keep the engine locale-free; all copy lives in typed locale dictionaries keyed by IDs.
- **French copy quality:** write natural, warm French (not a literal translation), using neutral/inclusive phrasing where natural for animals and adopters. Use typographic apostrophes (`’`), non-breaking spaces (`\u00A0`) before `! ? : ;` and inside `« »` guillemets, and proper French capitalization/grammar. Keep the English and French key sets identical; add automated parity checks for missing keys and placeholder differences.
- **Formatting:** locale-aware plurals via `Intl.PluralRules` (French treats 0 as singular: "0 animal", "0 visiteur"); money via a locale formatter (`$4` in English, `4 $` with a non-breaking space in French; signed amounts `+$35` / `+35 $`, `−$18` / `−18 $`); dates/days as localized labels ("Day 3 of 7" / "Jour 3 sur 7").
- **Layout:** French copy runs longer. Test French at 1024×768, 1280×720, and at Extra large text. No truncated labels, clipped buttons, or horizontal overflow; cards may wrap/scroll at extra-large text.
- **Keyboard:** keep shortcuts layout-independent: digits `1`–`4` for care (allow Shift, which AZERTY requires for digit keys) and `F` for fullscreen. Do not rely on QWERTY letter mnemonics for game actions.
- **Persistence:** store the explicit locale in settings (`secondChance.v1.settings`), separate from game saves. Auto-detect only when no explicit choice is stored. Switching locale never mutates saves.
- **Testing:** French browser locale detection, live language switch, persistence across reload, full campaign content render in French, results language switch, currency/plural unit tests, key/placeholder parity. The full-campaign E2E can run in English; at least one E2E journey and layout checks should run with French UI.

---

## 10. Accessibility and input

- Semantic buttons, headings, labels, and lists; every icon-only control has a localized accessible name and tooltip/title.
- Dialogs: `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, focus trap on Tab/Shift+Tab, background rendered `inert`, focus moves to a deliberate default control (`data-autofocus` pattern) when opened, and returns to the opener when closed.
- Focus-preserving re-renders: use stable focus keys for interactive controls; use `aria-disabled="true"` plus guarded click/keyboard handling for controls that must remain focusable when unavailable (care, meet, buy). After a shop purchase, move focus to the purchased upgrade card; after adoption, focus the selected animal or End day.
- Screen-reader live region for toasts/outcomes; toast visuals are `aria-hidden` and outside the app root. Do not double-announce.
- Escape closes dismissible dialogs in windowed mode; non-dismissible briefing/recap cannot be closed by Escape/backdrop.
- Visible `:focus-visible` rings on all controls, including cards and upgrade articles.
- Reduced motion: honor `prefers-reduced-motion` and an in-app toggle (`html[data-reduced-motion="true"]`); hide confetti/heart layers and stop animations/transitions.
- Text size setting (Standard / Large / Extra large) via root `--text-scale` and rem typography; test 125% without horizontal overflow.
- Minimum pointer target comfort, color contrast, and no color-only state indicators (labels/numbers/icons accompany colors).
- Keyboard shortcuts: `1`–`4` care, `F` fullscreen, `Escape` close, `Enter`/`Space` activate; never trigger shortcuts while typing or while a modal is open (except fullscreen toggle/Tab trap/Escape rules).

---

## 11. Technical requirements

- **Stack:** Vite + TypeScript strict mode. No runtime UI framework or game engine. DOM rendering with typed template functions is fine. Use `@fontsource-variable` packages for fonts.
- **Scripts:** `dev`, `build` (`tsc --noEmit && vite build`), `preview`, `typecheck`, `test` (Vitest), `test:watch`, `test:e2e` (Playwright).
- **Hosting:** static production build with relative asset base (`base: './'`), port 4173 for dev/preview (strictPort), works offline; no runtime external requests. Add a local SVG favicon. The reference build is published from `main` to GitHub Pages at https://niuqsoj.github.io/secondchance/ via GitHub Actions (see section 16).
- **Module structure (reference):**
  - `src/game/types.ts`, `src/game/content.ts`, `src/game/engine.ts` — pure engine/data, no DOM/i18n imports.
  - `src/i18n/index.ts`, `src/i18n/locales/en.ts`, `fr.ts` — localization helpers and typed dictionaries.
  - `src/ui/app.ts` — controller (state, delegated events, focus, modal routing, persistence, fullscreen/audio wiring).
  - `src/ui/title-view.ts`, `game-view.ts`, `modal-views.ts`, `results-view.ts`, `helpers.ts`, `types.ts` — pure renderers and view helpers.
  - `src/art/{icons,pets,visitors,scene}.ts` — inline SVG generators.
  - `src/audio.ts`, `src/fullscreen.ts`, `src/storage.ts`, `src/styles/*.css`.
  - `tests/*.test.ts` and `e2e/game.spec.ts`.
- **Engine purity:** functions clone state, mutate the clone, and return new state/result objects with machine-readable reason codes. Never import localization/UI/art into the engine. All randomness in the engine uses the stored seed.
- **State machine:** phases `briefing → play → recap → (next briefing | results)`. `continueAfterRecap()` ends the campaign only after Day 7. Results are a full-screen page (with at most a confirmation modal over it), not a modal.
- **Endless determinism:** store `rngState`, counters, generated UIDs, copy indices, and upgrades in the save. Same seed + same actions must produce the same state.
- **No crashes from bad data:** validate saves thoroughly (shape, types, modes, upgrade IDs, stats, phase consistency such as recap requiring a summary and results requiring campaign Day 7). Corrupt saves show a toast, are left untouched, and can only be replaced by an explicit new game.

---

## 12. Persistence

Use versioned `localStorage` keys:

- `secondChance.v1.settings` — `{ version: 1, locale: 'en' | 'fr' | null, sound: boolean, volume: 0–1, reducedMotion: boolean, textScale: 1 | 1.12 | 1.25, tutorialDismissed: boolean }`.
- `secondChance.v1.progress` — `{ version: 1, endlessUnlocked: boolean, bestPaws: 0–3 }`.
- `secondChance.v1.save.campaign` and `secondChance.v1.save.endless` — `{ version: 1, state: GameState }`. Additive optional fields (`seed` on fresh Endless saves, `usedVisitorIds` on seeded campaign saves) are validated when present and absent in legacy saves.

Requirements:

- Autosave after every game action and day transition; settings saved on every change.
- Loading a page always starts at the title; Continue loads the relevant slot. If a save exists, show Continue/View results and allow deliberate replacement via confirmation modals.
- Normalize invalid settings (clamp volume, fall back for unsupported locale/text scale, default booleans).
- Corrupt/wrong-mode/wrong-version game saves must not crash the app; show a localized notice once, keep the raw slot untouched, and allow overwriting by starting a new game.
- If storage writes fail (quota/privacy mode), keep the session playable and show a save-failure notice once.
- Persist `lang` choice separately from game save so switching language doesn't alter a run. Endless and campaign saves are distinct; continuing from results into Endless overwrites the Endless slot only after confirmation if one exists.

---

## 13. Tests and acceptance criteria

Reference implementation: **80 Vitest tests across 6 suites** and **10 Playwright E2E scenarios**, all run on Node 24 in CI and passing before deployment.

### Automated tests

- **Vitest unit/integration (80+ checks; reference: 80 tests in 6 files):**
  - campaign setup and content invariants;
  - care gains/costs/caps/once-per-day, ordering of blocked reasons, purity;
  - intro evaluation and matching (species/must/bonus/avoid, readiness, fees, trust, matchmaker);
  - declined introductions cost 1 pip, keep both parties;
  - upgrades: prices, Trust gates, once-only, immune-to-softlock effects, capacity filling next morning, volunteer immediate + next-day pip, cozy rates, kibble/play yard;
  - overnight recap, neglect penalties, summary consistency, next-morning reset/grant/arrivals;
  - campaign scoring thresholds and finish-only-after-Day-7;
  - seeded Endless generation determinism, visitor compatibility with sheltered animals, a 10-day playability simulation, carry-over;
  - full campaign balance simulation (sensible route reaches 9 adoptions & ≥60 Trust by Day 6; idle route gets 1 paw; zero-coin recovery);
  - i18n: key parity, non-empty, placeholder parity, content ID/length checks, translation differs, `t()` escaping, plural rules (0 singular in French), money formatting, locale detection;
  - storage normalization, save round-trips, wrong slot/version/invalid data/corrupt JSON, phase inconsistency rejection, storage write failures;
  - fullscreen adapter support detection, request/exit/toggle, listeners, webkit fallback, rejection, unsupported behavior, browser-initiated exit sync;
  - view renderers in EN/FR: no leaked keys or unresolved placeholders, expected labels/attributes, localized bio and story in the intro, story modal and tray button, empty states, hostile-name escaping.
- **Playwright E2E (10+ scenarios, default locale `en-US`, 1280×800, server at `http://127.0.0.1:4173`):**
  1. auto-detects French from browser locale on first visit;
  2. live language switch, all settings changes, persistence across reload, switching back to English;
  3. care via keyboard shortcuts, ready state, keyboard-only adoption flow, Tab trap, Escape cancels preview, focus restoration, failed intro costs pip and keeps visitor, mid-day reload/Continue;
  4. shop purchase and focus handling, disabled/locked states, end-day confirm/cancel, recap values, next-day grant/arrivals;
  5. fullscreen enter/exit with trusted clicks, synced labels and preserved state;
  6. new-campaign overwrite confirmation cancel/confirm;
  7. corrupt save notice + clean overwrite;
  8. 1024×768 layout in English and French with no horizontal overflow, clipped controls, or truncated labels;
  9. extra-large text mode has no horizontal overflow and dialogs fit;
  10. full 7-day campaign to 3-paw results, goals/stats/letters, language switch on results, reload → results, Continue in Endless, quit to title, Continue Endless resumes.
- E2E fails on any console error or page error; assertions wait for actual DOM state (no blind sleeps).
- On a fresh machine install Playwright Chromium (`npx playwright install --with-deps chromium`; system dependencies need admin rights, and CI uses the same command); document this.

### Manual/quality acceptance

- `npm run typecheck`, `npm test`, `npm run build`, and `npm run test:e2e` pass.
- A first-time player can finish a campaign in ~20–30 minutes, understands goals and care/matching rules from the UI/help, and never hits a dead end. If the 3-paw goal is missed, results explain exactly why and Endless/New campaign remain available.
- No untranslated strings or hard-coded UI copy in components/engine; key parity passes.
- Fullscreen works from title, HUD, and Settings via mouse and F; fallback message works if blocked.
- French layout checks at 1024×768 and 1280×720, including long modal content and Extra large text.
- Sighted visual pass at 1024×768, 1366×768, 1920×1080, and 2560×1080; no clipped text, broken SVGs, or layout overflow.

---

## 14. Out of scope for v1

- Backend, accounts, cloud saves, leaderboards, analytics, multiplayer.
- Mobile-portrait-first layout (a usable stacked fallback below ~960px is enough).
- Additional languages beyond English and French (architecture may allow more; only EN/FR required).
- PWA/installable app, custom desktop/kiosk shell, auto-fullscreen on load.
- Real photographs, externally sourced art/audio, voice acting, or runtime machine translation.
- Animal death, euthanasia, breeding, complex medical diagnosis, crafting, or a full visitor life simulator.

---

## 15. Suggested build order

1. **Foundation:** scaffold Vite/TypeScript, strict config, scripts, fonts, favicon, test configs; define domain types and content/balance schema; implement pure engine with unit tests for setup, care, intro evaluation, adoption, overnight, upgrades, scoring, and seeded Endless.
2. **i18n foundation:** typed UI/content dictionaries for EN/FR, `t`/`tText`/`tCount`/`formatMoney`/`detectLocale`, parity tests. Build every view through these helpers from the start.
3. **Storage & platform adapters:** versioned localStorage, save validation, settings/progress; fullscreen adapter with tests; Web Audio engine.
4. **Playable vertical slice:** app controller, title, briefing, play (cards/visitors/care tray), intro preview, celebration, recap, shop, settings/help/menu, results, Endless. Wire autosave, focus management, modal routing, fullscreen, and language switching.
5. **Content and polish:** all 24 animals/28 visitors/upgrades/diary/letters in both languages, seeded campaign reroll (classic seed 0), and Endless name shuffling; complete SVG art; CSS tokens/layout animations; accessibility/reduced motion/text scale; responsive checks.
6. **Verification and publishing:** expand unit tests and balance simulation; write Playwright scenarios; run build against production preview; verify real browser fullscreen and French layouts; tune balance only with tests updated; write README, AGENTS, and PROMPT; add `LICENSE` and the CI/Pages workflow; push `main` and verify the deployed GitHub Pages build.

---

## 16. Repository, CI, and publishing (reference implementation)

- **Repository:** public `niuqsoj/secondchance`, default branch `main`; **live game:** https://niuqsoj.github.io/secondchance/.
- **License:** MIT © 2026 niuqsoj (`LICENSE`). `package.json` keeps `"private": true` and adds `license`, `engines` (`>=20.19.0`), `homepage`, `repository`, and `bugs`.
- **Workflow:** `.github/workflows/ci.yml` (`CI & GitHub Pages`):
  - triggers: pushes to `main`, pull requests, and `workflow_dispatch`;
  - permissions: `contents: read`, `pages: write`, `id-token: write`;
  - concurrency: one run per workflow/ref, cancelling superseded pull-request runs but not `main`;
  - `verify` job (Node 24, 20-minute timeout): `npm ci`, `npm run typecheck`, `npm test`, `npx playwright install --with-deps chromium`, `npm run test:e2e`, then `npm run build`; on failure it uploads `test-results/` and `playwright-report/` as an artifact (7-day retention);
  - `deploy` job (non-PR runs on `main` only, after `verify` succeeds): uploads `dist/` with `actions/upload-pages-artifact` and publishes it with `actions/deploy-pages` to the `github-pages` environment;
  - GitHub Pages is set to **Source: GitHub Actions**; there is no `gh-pages` branch and `dist/` is never committed.
- **Subpath hosting:** `vite.config.ts` keeps `base: './'`, so the bundle and favicon resolve under `/secondchance/` as well as locally.
- **README expectations:** centered title screenshot (WebP) as hero, CI/Play/License badges, prominent "Play in your browser" link, gameplay and introduction screenshots with descriptive alt text, concise feature highlights, complete how-to-play/rules/controls/accessibility/setup/testing/structure/save-key/architecture notes, links to `AGENTS.md` and `PROMPT.md`, and a license section. Screenshots live in `docs/screenshots/` as optimized WebP captures of the production build and are never loaded by the game.
- **Release checklist:** run typecheck, unit tests, build, and E2E; check `git status` excludes `node_modules/`, `dist/`, `test-results/`, and `playwright-report/`; push `main`; confirm the `verify` and `deploy` jobs pass; confirm the live Pages URL and its JS/CSS assets return HTTP 200.
