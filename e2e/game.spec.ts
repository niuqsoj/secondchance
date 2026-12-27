import { expect, test, type Page } from '@playwright/test';

const SETTINGS_KEY = 'secondChance.v1.settings';
const CAMPAIGN_KEY = 'secondChance.v1.save.campaign';
const ENDLESS_KEY = 'secondChance.v1.save.endless';
const PROGRESS_KEY = 'secondChance.v1.progress';

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });
  return errors;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function animalCard(page: Page, name: string) {
  return page.locator('[data-testid="animal-card"]').filter({
    has: page.locator('.animal-card__name', { hasText: new RegExp(`^${escapeRegExp(name)}$`) }),
  });
}

function visitorCard(page: Page, name: string) {
  return page.locator('[data-testid="visitor-card"]').filter({
    has: page.locator('.visitor-name', { hasText: new RegExp(`^${escapeRegExp(name)}$`) }),
  });
}

async function openApp(page: Page, options: { seed?: number } = {}): Promise<void> {
  const seed = options.seed ?? 0;
  await page.addInitScript((seedValue) => {
    Date.now = () => seedValue;
    Math.random = () => 0;
  }, seed);
  await page.goto('/');
  await expect(page.locator('.title-screen')).toBeVisible();
}

async function startCampaign(page: Page): Promise<void> {
  await page.locator('[data-action="title-new-campaign"]').click();
  await expect(page.locator('.modal-card--briefing')).toBeVisible();
  await page.locator('[data-action="confirm-briefing"]').click();
  await expect(page.locator('.modal-card')).toHaveCount(0);
  await expect(page.locator('.game-shell')).toBeVisible();
}

async function openBriefing(page: Page): Promise<void> {
  await expect(page.locator('.modal-card--briefing')).toBeVisible();
  await page.locator('[data-action="confirm-briefing"]').click();
  await expect(page.locator('.modal-card')).toHaveCount(0);
}

async function selectAnimal(page: Page, name: string): Promise<void> {
  const card = animalCard(page, name);
  await expect(card).toBeVisible();
  await card.click();
  await expect(card).toHaveAttribute('aria-pressed', 'true');
}

async function care(page: Page, action: 'feed' | 'play' | 'clean' | 'vet', animal?: string): Promise<void> {
  if (animal) await selectAnimal(page, animal);
  const button = page.locator(`[data-action="care"][data-care="${action}"]`);
  await expect(button).toHaveAttribute('aria-disabled', 'false');
  await button.click();
}

async function adopt(page: Page, visitorName: string, animalName: string): Promise<void> {
  await selectAnimal(page, animalName);
  const card = visitorCard(page, visitorName);
  const button = card.locator('[data-action="open-intro"]');
  await expect(button).toHaveAttribute('aria-disabled', 'false');
  await expect(button).toContainText(animalName);
  await button.click();

  const intro = page.locator('.modal-card--intro');
  await expect(intro).toBeVisible();
  await expect(intro.locator('.outcome-banner--success')).toBeVisible();
  await intro.locator('[data-action="intro-confirm"]').click();

  const celebration = page.locator('.modal-card--adoption');
  await expect(celebration).toBeVisible();
  await expect(celebration).toContainText(animalName);
  await celebration.locator('[data-focus-key="adoption-cta"]').click();
  await expect(page.locator('.modal-card')).toHaveCount(0);
}

async function endDay(page: Page): Promise<void> {
  await page.locator('[data-focus-key="end-day-btn"]').click();
  const confirm = page.locator('.modal-card--confirm');
  if ((await confirm.count()) > 0) {
    await expect(confirm).toBeVisible();
    await confirm.locator('[data-action="confirm-yes"]').click();
  }
  await expect(page.locator('.modal-card--recap')).toBeVisible();
}

async function nextDayFromRecap(page: Page): Promise<void> {
  await page.locator('[data-action="recap-continue"]').click();
  await expect(page.locator('.modal-card--briefing')).toBeVisible();
}

async function buyUpgrade(page: Page, id: string): Promise<void> {
  await page.locator('[data-focus-key="hud-shop"]').click();
  await expect(page.locator('.modal-card--shop')).toBeVisible();
  const buy = page.locator(`[data-action="buy-upgrade"][data-upgrade="${id}"]`);
  await expect(buy).toHaveAttribute('aria-disabled', 'false');
  await buy.click();
  await expect(page.locator(`[data-focus-key="upgrade-${id}"]`)).toHaveClass(/is-owned/);
  await page.locator('[data-focus-key="shop-back"]').click();
  await expect(page.locator('.modal-card')).toHaveCount(0);
}

test.describe('title, language, settings and first-run', () => {
  test('auto-detects French from navigator.languages', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'fr-FR', viewport: { width: 1366, height: 768 } });
    const page = await context.newPage();
    const errors = collectErrors(page);
    await openApp(page);
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await expect(page.locator('.title-heading')).toContainText('Refuge');
    await expect(page.locator('[data-action="title-new-campaign"]')).toContainText('Commencer une campagne');
    expect(await page.evaluate((key) => localStorage.getItem(key), SETTINGS_KEY)).toBeNull();
    expect(errors).toEqual([]);
    await context.close();
  });

  test('switches languages live, persists settings, and resets back to English', async ({ page }) => {
    const errors = collectErrors(page);
    await openApp(page);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('.title-heading')).toContainText('Second Chance');
    await expect(page.locator('[data-action="title-new-campaign"]')).toContainText('Start a new campaign');

    // Language switch without reload.
    await page.locator('[data-focus-key="title-lang-fr"]').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await expect(page.locator('.title-heading')).toContainText('Refuge');
    await expect(page.locator('[data-focus-key="title-lang-fr"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page).toHaveTitle(/Refuge Seconde Chance/);
    await expect(page.locator('[data-focus-key="title-lang-fr"]')).toBeFocused();

    // Open settings and change every option.
    await page.locator('[data-focus-key="title-settings"]').click();
    await expect(page.locator('.modal-card--settings')).toBeVisible();
    await expect(page.locator('.modal-title')).toHaveText('Réglages');

    await page.locator('[data-action="set-text-scale"][data-scale="1.25"]').click();
    await expect(page.locator('[data-action="set-text-scale"][data-scale="1.25"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-focus-key="settings-text-xlarge"]')).toBeFocused();
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--text-scale').trim())).toBe('1.25');

    await page.locator('[data-action="toggle-motion"]').click();
    await expect(page.locator('[data-action="toggle-motion"]')).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator('html')).toHaveAttribute('data-reduced-motion', 'true');

    // Volume slider updates live and persists on release.
    await page.locator('#volume-range').fill('25');
    await expect(page.locator('#volume-value')).toHaveText('25\u00A0%');
    await page.locator('#volume-range').blur();

    await page.locator('[data-focus-key="settings-sound"]').click();
    await expect(page.locator('.toast').filter({ hasText: 'Son coupé' })).toBeVisible();
    await expect(page.locator('.modal-card--settings')).toBeVisible();
    await expect(page.locator('[data-focus-key="settings-sound"]')).toHaveAttribute('aria-checked', 'false');

    const persisted = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}'), SETTINGS_KEY);
    expect(persisted).toMatchObject({
      locale: 'fr',
      sound: false,
      volume: 0.25,
      reducedMotion: true,
      textScale: 1.25,
    });

    await page.locator('[data-focus-key="settings-done"]').click();
    await expect(page.locator('.modal-card')).toHaveCount(0);
    await expect(page.locator('[data-focus-key="title-settings"]')).toBeFocused();

    // Reload: everything persists, including the text scale and sound preference.
    await page.reload();
    await expect(page.locator('.title-heading')).toContainText('Refuge');
    await expect(page.locator('html')).toHaveAttribute('data-reduced-motion', 'true');
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--text-scale').trim())).toBe('1.25');
    await expect(page.locator('[data-focus-key="title-lang-fr"]')).toHaveAttribute('aria-pressed', 'true');

    // Reset text size to standard and switch back to English; keep focus on the clicked button.
    await page.locator('[data-focus-key="title-settings"]').click();
    await page.locator('[data-action="set-text-scale"][data-scale="1"]').click();
    await page.locator('[data-action="toggle-motion"]').click();
    await page.locator('[data-focus-key="settings-lang-en"]').click();
    await expect(page.locator('.modal-title')).toHaveText('Settings');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('[data-focus-key="settings-lang-en"]')).toBeFocused();
    await expect(page.locator('[data-action="set-text-scale"][data-scale="1"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('html')).toHaveAttribute('data-reduced-motion', 'false');
    await page.locator('[data-focus-key="settings-done"]').click();
    await expect(page.locator('.title-heading')).toContainText('Second Chance');

    expect(errors).toEqual([]);
  });
});

test.describe('core rescue loop', () => {
  test('care, keyboard-only adoption, failed introduction, focus handling, and reload continue', async ({ page }) => {
    const errors = collectErrors(page);
    await openApp(page);
    await startCampaign(page);

    // Focus lands on the selected animal after opening the shelter.
    await expect(page.locator('[data-focus-key="animal-biscuit"]')).toBeFocused();
    await expect(page.locator('[data-testid="hud-pips"]')).toHaveAttribute('aria-label', 'Time pips: 7 of 7 left today');
    await expect(page.locator('[data-testid="hud-coins"]')).toContainText('$65');

    // Keyboard shortcut 1 feeds the selected animal; focus stays on its card.
    await page.keyboard.press('1');
    await expect(page.locator('.toast').filter({ hasText: 'Biscuit — Belly +35. Now 73.' })).toBeVisible();
    await expect(page.locator('[data-testid="hud-coins"]')).toContainText('$61');
    await expect(page.locator('[data-testid="hud-pips"]')).toHaveAttribute('aria-label', 'Time pips: 6 of 7 left today');
    await expect(page.locator('[data-action="care"][data-care="feed"]')).toHaveAttribute('aria-disabled', 'true');
    await expect(page.locator('[data-focus-key="animal-biscuit"]')).toBeFocused();

    // Shortcut 2 makes Biscuit ready.
    await page.keyboard.press('2');
    await expect(animalCard(page, 'Biscuit').locator('.ready-stamp')).toBeVisible();
    await expect(page.locator('.toast').filter({ hasText: 'Ready for adoption!' })).toBeVisible();

    // Open the intro with the mouse, then use only the keyboard.
    await visitorCard(page, 'Tom').locator('[data-action="open-intro"]').click();
    const intro = page.locator('.modal-card--intro');
    await expect(intro).toBeVisible();
    await expect(intro.locator('.modal-title')).toHaveText('A perfect match!');
    await expect(intro.locator('[data-action="intro-confirm"]')).toBeFocused();

    // Tab is trapped inside the dialog.
    for (let index = 0; index < 6; index += 1) {
      await page.keyboard.press('Tab');
      const inside = await page.evaluate(() => Boolean(document.activeElement?.closest('#modal-root')));
      expect(inside).toBe(true);
    }

    // Escape closes the preview without spending anything and returns focus to the opener.
    await page.keyboard.press('Escape');
    await expect(page.locator('.modal-card')).toHaveCount(0);
    await expect(visitorCard(page, 'Tom').locator('[data-action="open-intro"]')).toBeFocused();
    await expect(page.locator('[data-testid="hud-pips"]')).toHaveAttribute('aria-label', 'Time pips: 5 of 7 left today');

    // Keyboard-only flow: Enter opens the preview, Enter confirms, Enter closes the celebration.
    await page.keyboard.press('Enter');
    await expect(page.locator('.modal-card--intro')).toBeVisible();
    await expect(page.locator('[data-focus-key="intro-confirm"]')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('.modal-card--adoption')).toBeVisible();
    await expect(page.locator('[data-focus-key="adoption-cta"]')).toBeFocused();
    await expect(page.locator('#live')).toHaveText('A perfect match! Biscuit is going home with Tom!');
    await page.keyboard.press('Enter');
    await expect(page.locator('.modal-card')).toHaveCount(0);
    await expect(page.locator('[data-testid="hud-adoptions"]')).toContainText('1/9');
    await expect(page.locator('[data-testid="hud-trust"]')).toContainText('31');
    await expect(page.locator('[data-testid="hud-coins"]')).toContainText('$96');
    await expect(page.locator('[data-testid="animal-count"]')).toContainText('1 animal');
    await expect(page.locator('[data-focus-key="animal-mochi"]')).toBeFocused();

    // A failed introduction costs a pip and keeps both parties in the shelter.
    await selectAnimal(page, 'Mochi');
    await expect(page.locator('[data-testid="visitor-count"]')).toContainText('1 visitor');
    const pipsBefore = await page.locator('[data-testid="hud-pips"]').getAttribute('aria-label');
    expect(pipsBefore).toBe('Time pips: 4 of 7 left today');

    await visitorCard(page, 'Maya').locator('[data-action="open-intro"]').click();
    const notReady = page.locator('.modal-card--intro');
    await expect(notReady.locator('.modal-title')).toHaveText('Almost there!');
    await expect(notReady.locator('.outcome-banner--warn')).toBeVisible();
    await expect(notReady.locator('[data-action="intro-confirm"]')).toContainText('Introduce anyway');
    // The safe action is focused by default, not the one that spends a pip.
    await expect(notReady.locator('[data-focus-key="intro-cancel"]')).toBeFocused();
    await notReady.locator('[data-action="intro-confirm"]').click();
    await expect(page.locator('.modal-card--intro .outcome-banner--declined')).toBeVisible();
    await expect(page.locator('.modal-card--intro .modal-title')).toHaveText('Not this time');
    await expect(page.locator('.modal-card--intro')).toContainText('This introduction used 1 pip.');
    await expect(page.locator('[data-focus-key="intro-back"]')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('.modal-card')).toHaveCount(0);
    await expect(page.locator('[data-testid="hud-pips"]')).toHaveAttribute('aria-label', 'Time pips: 3 of 7 left today');
    await expect(visitorCard(page, 'Maya')).toBeVisible();
    await expect(animalCard(page, 'Mochi')).toBeVisible();
    await expect(page.locator('[data-testid="hud-adoptions"]')).toContainText('1/9');
    await expect(page.locator('[data-testid="hud-coins"]')).toContainText('$96');

    // Mid-day progress is saved; reload and continue.
    const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? 'null'), CAMPAIGN_KEY);
    expect(saved.state.phase).toBe('play');
    expect(saved.state.pipsLeft).toBe(3);
    expect(saved.state.adoptions).toHaveLength(1);

    await page.reload();
    await expect(page.locator('.title-screen')).toBeVisible();
    await expect(page.locator('[data-focus-key="title-campaign-primary"]')).toContainText('Continue campaign');
    await expect(page.locator('[data-focus-key="title-campaign-primary"]')).toContainText('Day 1 of 7 · Adoptions: 1');
    await page.locator('[data-focus-key="title-campaign-primary"]').click();
    await expect(page.locator('.game-shell')).toBeVisible();
    await expect(page.locator('.modal-card')).toHaveCount(0);
    await expect(page.locator('[data-testid="hud-pips"]')).toHaveAttribute('aria-label', 'Time pips: 3 of 7 left today');
    await expect(page.locator('[data-testid="hud-coins"]')).toContainText('$96');
    await expect(page.locator('[data-testid="hud-trust"]')).toContainText('31');
    await expect(animalCard(page, 'Mochi')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-focus-key="animal-mochi"]')).toBeFocused();

    // Help dialog: tab trap, escape close, focus restoration to the menu button.
    await page.locator('[data-focus-key="hud-menu"]').click();
    await expect(page.locator('.modal-card--menu')).toBeVisible();
    await page.locator('[data-focus-key="menu-help"]').click();
    await expect(page.locator('.modal-card--help')).toBeVisible();
    for (let index = 0; index < 12; index += 1) {
      await page.keyboard.press('Tab');
      const inside = await page.evaluate(() => Boolean(document.activeElement?.closest('#modal-root')));
      expect(inside).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(page.locator('.modal-card')).toHaveCount(0);
    await expect(page.locator('[data-focus-key="hud-menu"]')).toBeFocused();

    await expect(page.locator('.modal-card')).toHaveCount(0);
    expect(errors.filter((error) => !error.includes('favicon'))).toEqual([]);
  });

  test('shop purchase, cap effects, overnight recap, and disabled controls', async ({ page }) => {
    const errors = collectErrors(page);
    await openApp(page);
    await startCampaign(page);

    // Buy extra kennel and verify immediate effects and focus handling.
    await buyUpgrade(page, 'extraKennel');
    await expect(page.locator('[data-testid="hud-coins"]')).toContainText('$20');
    await expect(page.locator('[data-focus-key="hud-shop"]')).toBeFocused();

    // Open shop again: purchased card shows installed, locked cards show their gates, and no
    // unaffordable purchase can be triggered.
    await page.locator('[data-focus-key="hud-shop"]').click();
    const shop = page.locator('.modal-card--shop');
    await expect(shop).toBeVisible();
    await expect(shop.locator('[data-focus-key="upgrade-extraKennel"]')).toContainText('Installed');
    const locked = shop.locator('[data-action="buy-upgrade"][data-upgrade="heartyKibble"]');
    await expect(locked).toHaveAttribute('aria-disabled', 'true');
    await expect(locked).toContainText('$12 short');
    await locked.click({ force: true });
    await expect(shop.locator('.modal-title')).toHaveText('Shelter shop');
    await expect(page.locator('[data-testid="hud-coins"]')).toContainText('$20');
    await page.keyboard.press('Escape');
    await expect(shop).toHaveCount(0);

    // End day with remaining pips -> confirmation modal, cancel keeps game state, confirm opens recap.
    await page.locator('[data-focus-key="end-day-btn"]').click();
    const confirm = page.locator('.modal-card--confirm');
    await expect(confirm).toBeVisible();
    await expect(confirm.locator('.modal-title')).toHaveText('End the day?');
    await expect(confirm.locator('.confirm-body')).toContainText('Unused time pips: 7.');
    await expect(confirm.locator('[data-focus-key="confirm-cancel"]')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(confirm).toHaveCount(0);
    await expect(page.locator('[data-focus-key="end-day-btn"]')).toBeFocused();
    await expect(page.locator('[data-focus-key="animal-biscuit"]')).toBeVisible();

    await endDay(page);
    const recap = page.locator('.modal-card--recap');
    await expect(recap.locator('.modal-title')).toHaveText('Day 1 of 7');
    await expect(recap.locator('.recap-empty')).toContainText('No adoptions today');
    await expect(recap.locator('.ledger__total')).toContainText('Funds now: $20');
    // On Day 1 the animals start above the neglect threshold, so trust holds at 25 and the
    // overnight preview lists each need dipping without any warning rows.
    await expect(recap.locator('.recap-trust')).toContainText('Trust after today: 25');
    await expect(recap.locator('.neglect-row')).toHaveCount(0);
    await expect(recap.locator('.overnight-row')).toHaveCount(2);
    await expect(recap.locator('.overnight-row').first()).toContainText('Belly 38 → 23');
    // The recap modal cannot be dismissed by Escape.
    await page.keyboard.press('Escape');
    await expect(recap).toBeVisible();
    await expect(recap.locator('[data-focus-key="recap-cta"]')).toBeFocused();

    await nextDayFromRecap(page);
    await expect(page.locator('.modal-card--briefing .modal-title')).toHaveText('Word is getting around');
    // The new kennel means a third animal can move in on Day 2.
    await expect(page.locator('.modal-card--briefing')).toContainText('Pepper');
    await openBriefing(page);

    // Day 2: the daily grant arrived and the new day refilled pips; three animals now fit.
    await expect(page.locator('[data-testid="hud-day"]')).toHaveAttribute('aria-label', 'Day 2 of 7');
    await expect(page.locator('[data-testid="hud-pips"]')).toHaveAttribute('aria-label', 'Time pips: 7 of 7 left today');
    await expect(page.locator('[data-testid="hud-coins"]')).toContainText('$45');
    await expect(page.locator('[data-testid="hud-trust"]')).toContainText('25');
    await expect(page.locator('[data-testid="animal-card"]')).toHaveCount(3);
    await expect(animalCard(page, 'Pepper')).toBeVisible();

    expect(errors.filter((error) => !error.includes('favicon'))).toEqual([]);
  });

  test('toggles fullscreen from the title and HUD without interrupting play', async ({ page }) => {
    const errors = collectErrors(page);
    await openApp(page);
    const titleButton = page.locator('[data-focus-key="title-fullscreen"]');
    await titleButton.click();
    await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(true);
    await expect(titleButton).toHaveAttribute('aria-label', 'Exit fullscreen (F)');
    await titleButton.click();
    await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(false);
    await expect(titleButton).toHaveAttribute('aria-label', 'Enter fullscreen (F)');

    await startCampaign(page);
    await page.keyboard.press('1');
    const hudButton = page.locator('[data-focus-key="hud-fullscreen"]');
    await hudButton.click();
    await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(true);
    await expect(hudButton).toHaveAttribute('aria-label', 'Exit fullscreen (F)');
    // The game state and focus survive entering fullscreen.
    await expect(page.locator('[data-testid="hud-pips"]')).toHaveAttribute('aria-label', 'Time pips: 6 of 7 left today');
    await expect(hudButton).toBeFocused();
    await hudButton.click();
    await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(false);
    await expect(hudButton).toHaveAttribute('aria-label', 'Enter fullscreen (F)');
    await expect(hudButton).toBeFocused();
    await expect(page.locator('[data-testid="hud-pips"]')).toHaveAttribute('aria-label', 'Time pips: 6 of 7 left today');
    expect(errors.filter((error) => !error.includes('favicon'))).toEqual([]);
  });

  test('cancels or confirms replacing an existing campaign save', async ({ page }) => {
    const errors = collectErrors(page);
    await openApp(page);
    await startCampaign(page);
    await page.keyboard.press('1'); // feed Biscuit: fresh coins drop from $65 to $61
    await expect(page.locator('[data-testid="hud-coins"]')).toContainText('$61');
    await page.locator('[data-focus-key="hud-menu"]').click();
    await page.locator('[data-focus-key="menu-quit"]').click();
    await expect(page.locator('.title-screen')).toBeVisible();
    await expect(page.locator('[data-focus-key="title-campaign-primary"]')).toContainText('Day 1 of 7 · Adoptions: 0');

    // Choosing "New campaign" asks first, with focus on Cancel.
    const newLink = page.locator('[data-action="title-new-campaign"]');
    await newLink.click();
    const confirm = page.locator('.modal-card--confirm');
    await expect(confirm).toBeVisible();
    await expect(confirm.locator('.modal-title')).toHaveText('Start a new campaign?');
    await expect(confirm.locator('[data-focus-key="confirm-cancel"]')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(confirm).toHaveCount(0);
    await expect(newLink).toBeFocused();
    await expect(page.locator('[data-focus-key="title-campaign-primary"]')).toContainText('Day 1 of 7');

    // Confirming overwrites the save with a fresh Day 1.
    await newLink.click();
    await page.locator('[data-action="confirm-yes"]').click();
    await expect(page.locator('.modal-card--briefing .modal-title')).toHaveText('A new beginning');
    await page.locator('[data-action="confirm-briefing"]').click();
    await expect(page.locator('[data-testid="hud-coins"]')).toContainText('$65');
    await expect(page.locator('[data-testid="hud-pips"]')).toHaveAttribute('aria-label', 'Time pips: 7 of 7 left today');
    const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}'), CAMPAIGN_KEY);
    expect(saved.state.coins).toBe(65);
    expect(saved.state.phase).toBe('play');
    expect(errors.filter((error) => !error.includes('favicon'))).toEqual([]);
  });

  test('starts a seeded campaign with a rerolled roster and fresh visitors', async ({ page }) => {
    const errors = collectErrors(page);
    await openApp(page, { seed: 1234 });
    await startCampaign(page);
    await expect(page.locator('[data-testid="animal-card"]')).toHaveCount(2);
    await expect(page.locator('[data-testid="visitor-card"]')).toHaveCount(2);
    const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}'), CAMPAIGN_KEY);
    expect(saved.state.usedVisitorIds).toHaveLength(2);
    expect(saved.state.arrivals).toHaveLength(10);
    const selected = [
      ...saved.state.animals.map((animal: { defId: string }) => animal.defId),
      ...saved.state.arrivals.map((pending: { animalId: string }) => pending.animalId),
    ];
    expect(new Set(selected).size).toBe(12);

    // Reloading resumes the same rolled campaign without rerolling.
    await page.reload();
    await page.locator('[data-focus-key="title-campaign-primary"]').click();
    await expect(page.locator('.game-shell')).toBeVisible();
    const resumed = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}'), CAMPAIGN_KEY);
    expect(resumed.state.usedVisitorIds).toEqual(saved.state.usedVisitorIds);
    expect(resumed.state.arrivals).toEqual(saved.state.arrivals);
    expect(errors.filter((error) => !error.includes('favicon'))).toEqual([]);
  });

  test('opens the selected animal story from the tray and keeps it below the bio in the intro', async ({ page }) => {
    const errors = collectErrors(page);
    await openApp(page);
    await startCampaign(page);

    // Every animal card shows its short intro bio underneath and describes itself with it.
    const biscuitTile = page.locator('.animal-tile').filter({ has: page.locator('[data-focus-key="animal-biscuit"]') });
    const mochiTile = page.locator('.animal-tile').filter({ has: page.locator('[data-focus-key="animal-mochi"]') });
    await expect(biscuitTile.locator('.animal-intro')).toHaveText(
      'A gentle old soul with a honey-colored coat. Biscuit loves slow walks, soft blankets, and leaning his whole heart against your knees.',
    );
    await expect(mochiTile.locator('.animal-intro')).toHaveText(
      "A quiet, shy cat who takes a little time to trust. Once Mochi does, you'll have a devoted shadow who purrs like a tiny engine.",
    );
    await expect(page.locator('[data-focus-key="animal-biscuit"]')).toHaveAttribute('aria-describedby', 'animal-intro-0');
    await expect(page.locator('[data-focus-key="animal-mochi"]')).toHaveAttribute('aria-describedby', 'animal-intro-1');

    const biscuitStory = page.locator('[data-focus-key="story-biscuit"]');
    await expect(biscuitStory).toBeVisible();
    await expect(biscuitStory).toHaveAccessibleName("Read Biscuit's story");
    await biscuitStory.focus();
    await page.keyboard.press('Enter');

    const storyModal = page.locator('.modal-card--story');
    await expect(storyModal).toBeVisible();
    await expect(storyModal.locator('.modal-title')).toHaveText("Biscuit's story");
    await expect(storyModal.locator('.story-text')).toContainText('morning greeter at a neighborhood bakery');
    await expect(storyModal.locator('[data-focus-key="story-back"]')).toBeFocused();

    for (let index = 0; index < 3; index += 1) {
      await page.keyboard.press('Tab');
      const inside = await page.evaluate(() => Boolean(document.activeElement?.closest('#modal-root')));
      expect(inside).toBe(true);
    }

    await page.keyboard.press('Escape');
    await expect(page.locator('.modal-card')).toHaveCount(0);
    await expect(biscuitStory).toBeFocused();

    await selectAnimal(page, 'Mochi');
    const mochiStory = page.locator('[data-focus-key="story-mochi"]');
    await expect(mochiStory).toBeVisible();
    await expect(mochiStory).toHaveAccessibleName("Read Mochi's story");
    await mochiStory.click();
    await expect(storyModal.locator('.modal-title')).toHaveText("Mochi's story");
    await expect(storyModal.locator('.story-text')).toContainText('little bookshop');
    await storyModal.locator('[data-focus-key="story-back"]').click();
    await expect(page.locator('.modal-card')).toHaveCount(0);
    await expect(mochiStory).toBeFocused();

    // The introduction preview keeps the original bio and places the story below it.
    await visitorCard(page, 'Maya').locator('[data-action="open-intro"]').click();
    const intro = page.locator('.modal-card--intro');
    await expect(intro).toBeVisible();
    await expect(intro.locator('.intro-bio').first()).toContainText('quiet, shy cat');
    await expect(intro.locator('.intro-bio--story')).toContainText('little bookshop');
    const blocks = await intro
      .locator('.intro-stories .intro-bio')
      .evaluateAll((items) => items.map((item) => item.classList.contains('intro-bio--story')));
    expect(blocks).toEqual([false, true]);
    await page.keyboard.press('Escape');
    await expect(page.locator('.modal-card')).toHaveCount(0);

    expect(errors.filter((error) => !error.includes('favicon'))).toEqual([]);
  });

  test('recovers from a corrupt save without crashing', async ({ page }) => {
    const errors = collectErrors(page);
    await openApp(page);
    await page.evaluate((key) => localStorage.setItem(key, '{broken save'), CAMPAIGN_KEY);
    await page.reload();
    await expect(page.locator('.title-screen')).toBeVisible();
    await expect(page.locator('[data-action="title-new-campaign"]')).toBeVisible();
    await expect(page.locator('.toast')).toContainText("That saved game couldn't be loaded.");
    expect(await page.evaluate((key) => localStorage.getItem(key), CAMPAIGN_KEY)).toBe('{broken save');

    // Starting a new campaign cleanly overwrites the corrupt slot.
    await startCampaign(page);
    const repaired = await page.evaluate((key) => localStorage.getItem(key), CAMPAIGN_KEY);
    expect(repaired).not.toBe('{broken save');
    expect(JSON.parse(repaired ?? '{}').state.day).toBe(1);
    expect(errors.filter((error) => !error.includes('favicon'))).toEqual([]);
  });
});

test.describe('responsive and accessibility checks', () => {
  test('fits the main game screen at 1024x768 in English and French', async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 1024, height: 768 });
    await openApp(page);
    await startCampaign(page);

    const metricsEn = await page.evaluate(() => ({
      innerWidth,
      innerHeight,
      sw: document.documentElement.scrollWidth,
      sh: document.documentElement.scrollHeight,
      shell: document.querySelector('.game-shell')?.scrollHeight ?? 0,
      clipped: [...document.querySelectorAll('.animal-card, .animal-intro, .care-btn, .tray-story-btn, .visitor-card, .hud .pill, .btn--endday')]
        .filter((el) => {
          const rect = el.getBoundingClientRect();
          return rect.width === 0 || rect.height === 0 || rect.right > innerWidth + 1 || rect.left < -1;
        })
        .map((el) => el.className),
      introClipped: [...document.querySelectorAll('.animal-intro')]
        .filter((el) => {
          const rect = el.getBoundingClientRect();
          const grid = el.closest('.animal-grid')?.getBoundingClientRect();
          if (!grid) return true;
          return rect.top < grid.top - 1 || rect.bottom > grid.bottom + 1 || rect.left < grid.left - 1 || rect.right > grid.right + 1;
        })
        .map((el) => el.textContent),
    }));
    expect(metricsEn.sw).toBeLessThanOrEqual(metricsEn.innerWidth);
    expect(metricsEn.clipped).toEqual([]);
    expect(metricsEn.introClipped).toEqual([]);
    await expect(page.locator('[data-testid="animal-card"]')).toHaveCount(2);

    // Switch the whole app to French mid-session via settings.
    await page.locator('[data-focus-key="hud-menu"]').click();
    await page.locator('[data-focus-key="menu-settings"]').click();
    await page.locator('[data-focus-key="settings-lang-fr"]').click();
    await expect(page.locator('.modal-title')).toHaveText('Réglages');
    await page.locator('[data-focus-key="settings-done"]').click();
    await expect(page.locator('.modal-card')).toHaveCount(0);
    await expect(page.locator('#kennels-title')).toHaveText('Au refuge');
    await expect(page.locator('[data-focus-key="end-day-btn"]')).toContainText('Fin de journée');
    await expect(page.locator('.tray-kicker')).toHaveText('Prendre soin de');

    // French labels are longer; ensure the layout still fits the viewport width.
    const metricsFr = await page.evaluate(() => ({
      innerWidth,
      innerHeight,
      sw: document.documentElement.scrollWidth,
      clipped: [...document.querySelectorAll('.animal-card, .animal-intro, .care-btn, .tray-story-btn, .visitor-card, .hud .pill, .btn--endday')]
        .filter((el) => {
          const rect = el.getBoundingClientRect();
          return rect.width === 0 || rect.height === 0 || rect.right > innerWidth + 1 || rect.left < -1;
        })
        .map((el) => el.className),
      overflowLabels: [...document.querySelectorAll('.care-btn__name, .care-btn__meta, .need__label')]
        .filter((el) => el.scrollWidth > el.clientWidth + 2)
        .map((el) => el.textContent),
      introClipped: [...document.querySelectorAll('.animal-intro')]
        .filter((el) => {
          const rect = el.getBoundingClientRect();
          const grid = el.closest('.animal-grid')?.getBoundingClientRect();
          if (!grid) return true;
          return rect.top < grid.top - 1 || rect.bottom > grid.bottom + 1 || rect.left < grid.left - 1 || rect.right > grid.right + 1;
        })
        .map((el) => el.textContent),
    }));
    expect(metricsFr.sw).toBeLessThanOrEqual(metricsFr.innerWidth);
    expect(metricsFr.clipped).toEqual([]);
    expect(metricsFr.overflowLabels).toEqual([]);
    expect(metricsFr.introClipped).toEqual([]);

    // The tray story button and its modal fit on screen in French too.
    const storyButton = page.locator('[data-focus-key="story-biscuit"]');
    await expect(storyButton).toBeVisible();
    await expect(storyButton).toContainText('Histoire');
    expect(await storyButton.evaluate((el) => el.scrollWidth <= el.clientWidth + 2)).toBe(true);
    await storyButton.click();
    const storyModal = page.locator('.modal-card--story');
    await expect(storyModal).toBeVisible();
    await expect(storyModal.locator('.modal-title')).toHaveText('L’histoire de Biscuit');
    await expect(storyModal.locator('.story-text')).toContainText('boulangerie de quartier');
    const storyBox = await storyModal.boundingBox();
    expect(storyBox).not.toBeNull();
    expect(storyBox!.y).toBeGreaterThanOrEqual(0);
    expect(storyBox!.y + storyBox!.height).toBeLessThanOrEqual(768);
    await expect(storyModal.locator('[data-focus-key="story-back"]')).toBeVisible();
    await storyModal.locator('[data-focus-key="story-back"]').click();
    await expect(storyButton).toBeFocused();

    // Settings and help dialogs fit on screen in French at this size.
    await page.locator('[data-focus-key="hud-menu"]').click();
    await page.locator('[data-focus-key="menu-settings"]').click();
    const settingsBox = await page.locator('.modal-card--settings').boundingBox();
    expect(settingsBox).not.toBeNull();
    expect(settingsBox!.y).toBeGreaterThanOrEqual(0);
    expect(settingsBox!.y + settingsBox!.height).toBeLessThanOrEqual(768);
    await page.locator('[data-focus-key="settings-done"]').click();

    expect(errors.filter((error) => !error.includes('favicon'))).toEqual([]);
  });

  test('large text mode never creates horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await openApp(page);
    await page.locator('[data-focus-key="title-settings"]').click();
    await page.locator('[data-action="set-text-scale"][data-scale="1.25"]').click();
    await page.locator('[data-focus-key="settings-done"]').click();
    await expect(page.locator('.title-screen')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await startCampaign(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    // The drive controls stay reachable even if sections need internal scrolling.
    await expect(page.locator('[data-action="care"][data-care="play"]')).toBeVisible();
    await expect(page.locator('[data-action="open-story"]')).toBeVisible();
    await page.locator('[data-focus-key="hud-menu"]').click();
    await page.locator('[data-focus-key="menu-help"]').click();
    const help = page.locator('.modal-card--help');
    await expect(help).toBeVisible();
    const box = await help.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.y).toBeGreaterThanOrEqual(-1);
    expect(box!.y + box!.height).toBeLessThanOrEqual(800 + 1);
    await expect(help.locator('[data-focus-key="help-done"]')).toBeVisible();
  });
});

test.describe('full campaign', () => {
  test('plays the full seven-day route to a 3-paw result and carries into Endless mode', async ({ page }) => {
    test.setTimeout(120_000);
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 1366, height: 768 });
    await openApp(page);
    await startCampaign(page);

    // Day 1 — two perfect matches.
    await care(page, 'feed', 'Biscuit');
    await care(page, 'play', 'Biscuit');
    await care(page, 'play', 'Mochi');
    await care(page, 'clean', 'Mochi');
    await expect(animalCard(page, 'Biscuit').locator('.ready-stamp')).toBeVisible();
    await expect(animalCard(page, 'Mochi').locator('.ready-stamp')).toBeVisible();
    await adopt(page, 'Tom', 'Biscuit');
    await adopt(page, 'Maya', 'Mochi');
    await expect(page.locator('.kennel-empty')).toBeVisible();
    await expect(page.locator('.visitor-empty')).toBeVisible();
    await endDay(page);
    await expect(page.locator('.modal-card--recap .adoption-row')).toHaveCount(2);
    await nextDayFromRecap(page);

    // Day 2 — buy the extra kennel, adopt Pepper, prepare Luna.
    await openBriefing(page);
    await buyUpgrade(page, 'extraKennel');
    await care(page, 'feed', 'Pepper');
    await care(page, 'clean', 'Pepper');
    await care(page, 'vet', 'Pepper');
    await care(page, 'feed', 'Luna');
    await care(page, 'play', 'Luna');
    await adopt(page, 'Sam', 'Pepper');
    await expect(page.locator('[data-testid="hud-adoptions"]')).toContainText('3/9');
    await endDay(page);
    await nextDayFromRecap(page);

    // Day 3 — Luna (good match with Eli) and Bijou (perfect with Nadia).
    await openBriefing(page);
    await expect(animalCard(page, 'Luna')).toBeVisible();
    await expect(animalCard(page, 'Marcel')).toBeVisible();
    await care(page, 'clean', 'Luna');
    await care(page, 'vet', 'Luna');
    await adopt(page, 'Eli', 'Luna');
    await care(page, 'play', 'Bijou');
    await care(page, 'clean', 'Bijou');
    await adopt(page, 'Nadia', 'Bijou');
    await expect(page.locator('[data-testid="hud-trust"]')).toContainText('53');
    await endDay(page);
    await nextDayFromRecap(page);

    // Day 4 — Nougat goes home with Manon; Nala and Marcel get prepared.
    await openBriefing(page);
    await care(page, 'feed', 'Nougat');
    await care(page, 'clean', 'Nougat');
    await adopt(page, 'Manon', 'Nougat');
    await care(page, 'feed', 'Nala');
    await care(page, 'play', 'Nala');
    await care(page, 'clean', 'Nala');
    await care(page, 'play', 'Marcel');
    await expect(page.locator('[data-testid="hud-trust"]')).toContainText('59');
    await endDay(page);
    await nextDayFromRecap(page);

    // Day 5 — Pixel goes home with Rosie; Nala's vet check; Marcel gets fed.
    await openBriefing(page);
    await care(page, 'feed', 'Pixel');
    await care(page, 'play', 'Pixel');
    await care(page, 'clean', 'Pixel');
    await adopt(page, 'Rosie', 'Pixel');
    await care(page, 'vet', 'Nala');
    await care(page, 'feed', 'Marcel');
    await expect(page.locator('[data-testid="hud-adoptions"]')).toContainText('7/9');
    await endDay(page);
    await nextDayFromRecap(page);

    // Day 6 — Marcel (Amélie) and Nala (Paul) both leave; goal achieved.
    await openBriefing(page);
    await expect(animalCard(page, 'Zaza')).toBeVisible();
    await care(page, 'feed', 'Marcel');
    await care(page, 'clean', 'Marcel');
    await care(page, 'vet', 'Marcel');
    await adopt(page, 'Amélie', 'Marcel');
    await adopt(page, 'Paul', 'Nala');
    await expect(page.locator('[data-testid="hud-adoptions"]')).toContainText('9/9');
    await expect(page.locator('[data-testid="hud-trust"]')).toContainText('75');
    await endDay(page);
    await expect(page.locator('.modal-card--recap .adoption-row')).toHaveCount(2);
    await nextDayFromRecap(page);

    // Day 7 — finish the campaign with no further action needed.
    await openBriefing(page);
    await expect(page.locator('[data-testid="animal-card"]')).toHaveCount(3);
    await endDay(page);
    await expect(page.locator('.modal-card--recap .adoption-row')).toHaveCount(0);
    await page.locator('[data-action="recap-continue"]').click();

    // Results screen.
    const results = page.locator('[data-testid="results-screen"]');
    await expect(results).toBeVisible();
    await expect(results).toHaveAttribute('data-paws', '3');
    await expect(page.locator('.results-title')).toHaveText('A shelter full of second chances.');
    await expect(page.locator('.paw-medal.is-earned')).toHaveCount(3);
    await expect(page.locator('.goal-row.is-met')).toHaveCount(2);
    await expect(page.locator('.letter-card')).toHaveCount(9);
    await expect(page.locator('.stat-tile').nth(0)).toContainText('9');
    await expect(page.locator('.stat-tile').nth(1)).toContainText('7');
    await expect(page.locator('.results-title')).toBeFocused();
    const progress = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}'), PROGRESS_KEY);
    expect(progress).toMatchObject({ endlessUnlocked: true, bestPaws: 3 });

    // Switch language on the results screen and back without losing the letter wall.
    await page.locator('[data-focus-key="results-lang-fr"]').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    await expect(page.locator('.results-title')).toHaveText('Un refuge plein de secondes chances.');
    await expect(page.locator('.letter-card').first()).toContainText('Cher refuge,');
    await expect(page.locator('[data-focus-key="results-lang-fr"]')).toBeFocused();
    await page.locator('[data-focus-key="results-lang-en"]').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('.results-title')).toHaveText('A shelter full of second chances.');
    await expect(page.locator('.letter-card')).toHaveCount(9);

    // Results remain saved when reloading.
    await page.reload();
    await expect(page.locator('.title-screen')).toBeVisible();
    await expect(page.locator('[data-focus-key="title-campaign-primary"]')).toContainText('View campaign results');
    await expect(page.locator('[data-focus-key="title-endless-primary"]')).toContainText('Start endless mode');
    await page.locator('[data-focus-key="title-campaign-primary"]').click();
    await expect(page.locator('[data-testid="results-screen"]')).toBeVisible();
    await expect(page.locator('.letter-card')).toHaveCount(9);

    // Continue this campaign's legacy in Endless mode.
    await page.locator('[data-focus-key="results-continue-endless"]').click();
    await expect(page.locator('.modal-card--briefing')).toBeVisible();
    await expect(page.locator('.modal-card--briefing')).toContainText('Endless · Day 1');
    await openBriefing(page);
    await expect(page.locator('[data-testid="hud-day"]')).toHaveAttribute('aria-label', 'Endless mode, day 1');
    await expect(page.locator('[data-testid="animal-card"]')).toHaveCount(3);
    await expect(page.locator('[data-testid="visitor-card"]')).toHaveCount(2);
    await expect(page.locator('[data-testid="hud-coins"]')).toContainText('$');
    const endlessSave = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}'), ENDLESS_KEY);
    expect(endlessSave.state.mode).toBe('endless');
    expect(endlessSave.state.upgrades).toContain('extraKennel');

    // Quit to title from the menu and confirm both save slots are offered.
    await page.locator('[data-focus-key="hud-menu"]').click();
    await page.locator('[data-focus-key="menu-quit"]').click();
    await expect(page.locator('.title-screen')).toBeVisible();
    await expect(page.locator('[data-focus-key="title-campaign-primary"]')).toContainText('View campaign results');
    await expect(page.locator('[data-focus-key="title-endless-primary"]')).toContainText('Continue endless');
    await expect(page.locator('[data-focus-key="title-endless-primary"]')).toContainText('Day 1 · Adoptions: 0');

    // Continue Endless: the saved mid-day state resumes directly in play (no replay of the briefing).
    await page.locator('[data-focus-key="title-endless-primary"]').click();
    await expect(page.locator('.game-shell')).toBeVisible();
    await expect(page.locator('.modal-card')).toHaveCount(0);
    await expect(page.locator('[data-testid="hud-day"]')).toHaveAttribute('aria-label', 'Endless mode, day 1');
    await expect(page.locator('[data-testid="animal-card"]')).toHaveCount(3);

    expect(errors.filter((error) => !error.includes('favicon'))).toEqual([]);
  });
});
