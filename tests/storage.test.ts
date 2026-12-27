import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PROGRESS,
  DEFAULT_SETTINGS,
  STORAGE_KEYS,
  TEXT_SCALES,
  deleteGame,
  isValidGameState,
  loadGame,
  loadProgress,
  loadSettings,
  normalizeProgress,
  normalizeSettings,
  saveGame,
  saveProgress,
  saveSettings,
  type StorageLike,
} from '../src/storage';
import {
  confirmBriefing,
  continueAfterRecap,
  createCampaignState,
  createEndlessState,
  endDay,
  performCare,
} from '../src/game/engine';

class MemoryStorage implements StorageLike {
  private readonly data = new Map<string, string>();

  getItem(key: string): string | null {
    return this.data.has(key) ? this.data.get(key)! : null;
  }

  setItem(key: string, value: string): void {
    this.data.set(key, String(value));
  }

  removeItem(key: string): void {
    this.data.delete(key);
  }

  raw(key: string, value: string): void {
    this.data.set(key, value);
  }

  has(key: string): boolean {
    return this.data.has(key);
  }
}

describe('settings storage', () => {
  it('returns gentle defaults when storage is empty or unavailable', () => {
    expect(loadSettings(new MemoryStorage())).toEqual(DEFAULT_SETTINGS);
    expect(loadSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(loadSettings(new MemoryStorage())).toMatchObject({
      version: 1,
      locale: null,
      sound: true,
      volume: 0.6,
      reducedMotion: false,
      textScale: 1,
      tutorialDismissed: false,
    });
  });

  it('persists explicit language, sound, volume, text size, and motion settings', () => {
    const storage = new MemoryStorage();
    const saved = {
      version: 1 as const,
      locale: 'fr' as const,
      sound: false,
      volume: 0.35,
      reducedMotion: true,
      textScale: 1.25,
      tutorialDismissed: true,
    };
    expect(saveSettings(saved, storage)).toBe(true);
    expect(loadSettings(storage)).toEqual(saved);
    expect(storage.has(STORAGE_KEYS.settings)).toBe(true);
  });

  it('clamps and sanitizes malformed settings instead of crashing', () => {
    const normalized = normalizeSettings({
      locale: 'de',
      sound: 'yes',
      volume: 4.2,
      reducedMotion: 1,
      textScale: 2,
      tutorialDismissed: 'no',
    });
    expect(normalized).toEqual({
      version: 1,
      locale: null,
      sound: true,
      volume: 1,
      reducedMotion: false,
      textScale: 1,
      tutorialDismissed: false,
    });
    expect(normalizeSettings({ volume: -3 }).volume).toBe(0);
    expect(normalizeSettings({ textScale: 1.12 }).textScale).toBe(1.12);
    expect(TEXT_SCALES).toEqual([1, 1.12, 1.25]);
    expect(normalizeSettings(null)).toEqual(DEFAULT_SETTINGS);
  });

  it('survives corrupt JSON in settings without throwing', () => {
    const storage = new MemoryStorage();
    storage.raw(STORAGE_KEYS.settings, '{not json');
    expect(loadSettings(storage)).toEqual(DEFAULT_SETTINGS);
  });

  it('saves and loads progress, clamping best paws and coercing booleans', () => {
    const storage = new MemoryStorage();
    expect(loadProgress(storage)).toEqual(DEFAULT_PROGRESS);
    expect(saveProgress({ version: 1, endlessUnlocked: true, bestPaws: 3 }, storage)).toBe(true);
    expect(loadProgress(storage)).toEqual({ version: 1, endlessUnlocked: true, bestPaws: 3 });
    expect(normalizeProgress({ endlessUnlocked: 'yes', bestPaws: 99 })).toEqual({
      version: 1,
      endlessUnlocked: false,
      bestPaws: 3,
    });
  });

  it('fails gracefully when storage writes throw (quota or privacy mode)', () => {
    const throwing: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
      removeItem: () => {
        throw new Error('Nope');
      },
    };
    expect(saveSettings(DEFAULT_SETTINGS, throwing)).toBe(false);
    expect(saveProgress(DEFAULT_PROGRESS, throwing)).toBe(false);
    expect(saveGame('campaign', createCampaignState(), throwing)).toBe(false);
    expect(loadGame('campaign', throwing)).toEqual({ state: null, corrupt: false });
    expect(() => deleteGame('campaign', throwing)).not.toThrow();
  });
});

describe('game saves', () => {
  it('round-trips a fresh campaign and an in-progress campaign', () => {
    const storage = new MemoryStorage();
    let state = createCampaignState();
    expect(saveGame('campaign', state, storage)).toBe(true);
    let loaded = loadGame('campaign', storage);
    expect(loaded.corrupt).toBe(false);
    expect(loaded.state).toEqual(state);

    state = confirmBriefing(state);
    const fed = performCare(state, 'biscuit', 'feed');
    if (!fed.ok) throw new Error('feed failed');
    state = endDay(fed.state);
    saveGame('campaign', state, storage);
    loaded = loadGame('campaign', storage);
    expect(loaded.state).toEqual(state);
    expect(loaded.state?.phase).toBe('recap');
    expect(loaded.state?.daySummary?.careSpent).toBe(4);

    const next = confirmBriefing(continueAfterRecap(loaded.state!));
    saveGame('campaign', next, storage);
    loaded = loadGame('campaign', storage);
    expect(loaded.state?.day).toBe(2);
    expect(loaded.state?.phase).toBe('play');
    expect(loaded.state?.animals.map((animal) => animal.uid)).toEqual(['biscuit', 'mochi']);
  });

  it('round-trips a rerolled campaign with its seed and hosted visitors', () => {
    const storage = new MemoryStorage();
    const state = createCampaignState(2026);
    expect(state.usedVisitorIds).toHaveLength(2);
    expect(saveGame('campaign', state, storage)).toBe(true);
    const loaded = loadGame('campaign', storage);
    expect(loaded.corrupt).toBe(false);
    expect(loaded.state).toEqual(state);
    expect(loaded.state?.usedVisitorIds).toEqual(state.usedVisitorIds);
  });

  it('round-trips generated endless data and keeps deterministic seeds intact', () => {
    const storage = new MemoryStorage();
    const state = createEndlessState({ seed: 777 });
    expect(saveGame('endless', state, storage)).toBe(true);
    const loaded = loadGame('endless', storage);
    expect(loaded.corrupt).toBe(false);
    expect(loaded.state).toEqual(state);
    expect(loaded.state?.animals.every((animal) => animal.uid.startsWith('ga-'))).toBe(true);
    expect(loaded.state?.visitors.every((visitor) => visitor.homeIndex !== undefined)).toBe(true);
    expect(isValidGameState(loaded.state)).toBe(true);
  });

  it('keeps campaign and endless slots separate', () => {
    const storage = new MemoryStorage();
    saveGame('campaign', createCampaignState(), storage);
    expect(loadGame('endless', storage)).toEqual({ state: null, corrupt: false });
    expect(loadGame('campaign', storage).state).not.toBeNull();
    deleteGame('campaign', storage);
    expect(loadGame('campaign', storage)).toEqual({ state: null, corrupt: false });
  });

  it('treats wrong-slot, wrong-version, and missing payloads as corrupt without deleting them', () => {
    const storage = new MemoryStorage();
    const endless = createEndlessState({ seed: 5 });
    storage.raw(STORAGE_KEYS.campaign, JSON.stringify({ version: 1, state: endless }));
    const wrongSlot = loadGame('campaign', storage);
    expect(wrongSlot).toEqual({ state: null, corrupt: true });
    expect(storage.has(STORAGE_KEYS.campaign)).toBe(true);

    storage.raw(STORAGE_KEYS.campaign, JSON.stringify({ version: 2, state: createCampaignState() }));
    expect(loadGame('campaign', storage)).toEqual({ state: null, corrupt: true });

    storage.raw(STORAGE_KEYS.campaign, JSON.stringify({ version: 1 }));
    expect(loadGame('campaign', storage)).toEqual({ state: null, corrupt: true });
  });

  it('flags malformed JSON and invalid nested data as corrupt', () => {
    const storage = new MemoryStorage();
    storage.raw(STORAGE_KEYS.campaign, '{bad json');
    expect(loadGame('campaign', storage)).toEqual({ state: null, corrupt: true });

    const valid = createCampaignState();
    const badTrust = structuredClone(valid) as unknown as Record<string, unknown>;
    badTrust.trust = 400;
    storage.raw(STORAGE_KEYS.campaign, JSON.stringify({ version: 1, state: badTrust }));
    expect(loadGame('campaign', storage)).toEqual({ state: null, corrupt: true });

    const badAnimal = structuredClone(valid);
    (badAnimal.animals[0].stats as Record<string, unknown>).belly = 'plenty';
    storage.raw(STORAGE_KEYS.campaign, JSON.stringify({ version: 1, state: badAnimal }));
    expect(loadGame('campaign', storage)).toEqual({ state: null, corrupt: true });

    const rerolled = structuredClone(createCampaignState(2026));
    (rerolled as unknown as Record<string, unknown>).usedVisitorIds = 'maya';
    storage.raw(STORAGE_KEYS.campaign, JSON.stringify({ version: 1, state: rerolled }));
    expect(loadGame('campaign', storage)).toEqual({ state: null, corrupt: true });

    const endless = createEndlessState({ seed: 7 });
    (endless as unknown as Record<string, unknown>).seed = 'seven';
    expect(isValidGameState(endless)).toBe(false);
  });

  it('rejects phase inconsistencies that could soft-lock a loaded recap or results screen', () => {
    const valid = createCampaignState();
    const missingSummary = structuredClone(valid);
    missingSummary.phase = 'recap';
    missingSummary.daySummary = null;
    expect(isValidGameState(missingSummary)).toBe(false);

    const earlyResults = structuredClone(valid);
    earlyResults.phase = 'results';
    earlyResults.day = 3;
    expect(isValidGameState(earlyResults)).toBe(false);

    const endlessResults = createEndlessState({ seed: 3 });
    endlessResults.phase = 'results';
    expect(isValidGameState(endlessResults)).toBe(false);
  });

  it('accepts a fully finished campaign state', () => {
    let state = createCampaignState();
    state = confirmBriefing(state);
    state = endDay(state);
    for (let day = 1; day < 7; day += 1) {
      state = confirmBriefing(continueAfterRecap(state));
      state = endDay(state);
    }
    state = continueAfterRecap(state);
    expect(state.phase).toBe('results');
    expect(isValidGameState(state)).toBe(true);
    const storage = new MemoryStorage();
    expect(saveGame('campaign', state, storage)).toBe(true);
    expect(loadGame('campaign', storage).state?.phase).toBe('results');
  });
});
