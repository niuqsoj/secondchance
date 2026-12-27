import { UPGRADE_IDS } from './game/content';
import type {
  AnimalState,
  CareAction,
  DaySummary,
  GameMode,
  GamePhase,
  GameState,
  Locale,
  NeedKey,
  SaveSlot,
  Species,
  SpeciesPreference,
  Stats,
  TraitId,
  UpgradeId,
  VisitorState,
} from './game/types';

export interface Settings {
  version: 1;
  locale: Locale | null;
  sound: boolean;
  volume: number;
  reducedMotion: boolean;
  textScale: number;
  tutorialDismissed: boolean;
}

export interface Progress {
  version: 1;
  endlessUnlocked: boolean;
  bestPaws: number;
}

export type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export const TEXT_SCALES = [1, 1.12, 1.25] as const;

export const STORAGE_KEYS = {
  settings: 'secondChance.v1.settings',
  progress: 'secondChance.v1.progress',
  campaign: 'secondChance.v1.save.campaign',
  endless: 'secondChance.v1.save.endless',
} as const;

export const DEFAULT_SETTINGS: Settings = {
  version: 1,
  locale: null,
  sound: true,
  volume: 0.6,
  reducedMotion: false,
  textScale: 1,
  tutorialDismissed: false,
};

export const DEFAULT_PROGRESS: Progress = {
  version: 1,
  endlessUnlocked: false,
  bestPaws: 0,
};

export function slotKey(slot: SaveSlot): string {
  return slot === 'campaign' ? STORAGE_KEYS.campaign : STORAGE_KEYS.endless;
}

export function getBrowserStorage(): StorageLike | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readRaw(storage: StorageLike | null, key: string): string | null {
  if (!storage) return null;
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function readJson(storage: StorageLike | null, key: string): unknown {
  const raw = readRaw(storage, key);
  if (raw === null) return null;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

function writeJson(storage: StorageLike | null, key: string, value: unknown): boolean {
  if (!storage) return false;
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function isLocale(value: unknown): value is Locale {
  return value === 'en' || value === 'fr';
}

export function normalizeSettings(raw: unknown): Settings {
  if (!isRecord(raw)) return { ...DEFAULT_SETTINGS };
  const locale = isLocale(raw.locale) ? raw.locale : null;
  const sound = typeof raw.sound === 'boolean' ? raw.sound : DEFAULT_SETTINGS.sound;
  const volume =
    typeof raw.volume === 'number' && Number.isFinite(raw.volume)
      ? Math.min(1, Math.max(0, Math.round(raw.volume * 100) / 100))
      : DEFAULT_SETTINGS.volume;
  const reducedMotion =
    typeof raw.reducedMotion === 'boolean' ? raw.reducedMotion : DEFAULT_SETTINGS.reducedMotion;
  const textScale =
    typeof raw.textScale === 'number' && (TEXT_SCALES as readonly number[]).includes(raw.textScale)
      ? raw.textScale
      : DEFAULT_SETTINGS.textScale;
  const tutorialDismissed =
    typeof raw.tutorialDismissed === 'boolean'
      ? raw.tutorialDismissed
      : DEFAULT_SETTINGS.tutorialDismissed;
  return { version: 1, locale, sound, volume, reducedMotion, textScale, tutorialDismissed };
}

export function loadSettings(storage: StorageLike | null = getBrowserStorage()): Settings {
  return normalizeSettings(readJson(storage, STORAGE_KEYS.settings));
}

export function saveSettings(
  settings: Settings,
  storage: StorageLike | null = getBrowserStorage(),
): boolean {
  return writeJson(storage, STORAGE_KEYS.settings, { ...settings, version: 1 });
}

export function normalizeProgress(raw: unknown): Progress {
  if (!isRecord(raw)) return { ...DEFAULT_PROGRESS };
  const endlessUnlocked =
    typeof raw.endlessUnlocked === 'boolean' ? raw.endlessUnlocked : DEFAULT_PROGRESS.endlessUnlocked;
  const bestPaws =
    typeof raw.bestPaws === 'number' && Number.isFinite(raw.bestPaws)
      ? Math.min(3, Math.max(0, Math.round(raw.bestPaws)))
      : 0;
  return { version: 1, endlessUnlocked, bestPaws };
}

export function loadProgress(storage: StorageLike | null = getBrowserStorage()): Progress {
  return normalizeProgress(readJson(storage, STORAGE_KEYS.progress));
}

export function saveProgress(
  progress: Progress,
  storage: StorageLike | null = getBrowserStorage(),
): boolean {
  return writeJson(storage, STORAGE_KEYS.progress, { ...progress, version: 1 });
}

const SPECIES: readonly Species[] = ['dog', 'cat'];
const SPECIES_PREFERENCES: readonly SpeciesPreference[] = ['dog', 'cat', 'either'];
const TRAITS: readonly TraitId[] = [
  'gentle',
  'playful',
  'shy',
  'energetic',
  'independent',
  'cuddly',
  'calm',
  'chatty',
];
const NEED_KEYS: readonly NeedKey[] = ['belly', 'spirits', 'clean', 'health'];
const CARE_ACTIONS: readonly CareAction[] = ['feed', 'play', 'clean', 'vet'];
const PHASES: readonly GamePhase[] = ['briefing', 'play', 'recap', 'results'];
const MODES: readonly GameMode[] = ['campaign', 'endless'];

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0;
}

function isValidTrait(value: unknown): value is TraitId {
  return typeof value === 'string' && (TRAITS as readonly string[]).includes(value);
}

function isValidUpgrade(value: unknown): value is UpgradeId {
  return typeof value === 'string' && (UPGRADE_IDS as readonly string[]).includes(value);
}

function isValidStats(value: unknown): value is Stats {
  if (!isRecord(value)) return false;
  return NEED_KEYS.every((key) => isNumber(value[key]));
}

function isValidAnimal(value: unknown): value is AnimalState {
  if (!isRecord(value)) return false;
  if (!isNonEmptyString(value.uid) || !isNonEmptyString(value.name)) return false;
  if (typeof value.species !== 'string' || !(SPECIES as readonly string[]).includes(value.species)) {
    return false;
  }
  if (
    !Array.isArray(value.traits) ||
    value.traits.length !== 2 ||
    !isValidTrait(value.traits[0]) ||
    !isValidTrait(value.traits[1])
  ) {
    return false;
  }
  if (!isNumber(value.look) || !isValidStats(value.stats)) return false;
  if (
    !Array.isArray(value.careUsed) ||
    !value.careUsed.every(
      (action) => typeof action === 'string' && (CARE_ACTIONS as readonly string[]).includes(action),
    )
  ) {
    return false;
  }
  return value.defId === null || typeof value.defId === 'string';
}

function isValidVisitor(value: unknown): value is VisitorState {
  if (!isRecord(value)) return false;
  if (!isNonEmptyString(value.uid) || !isNonEmptyString(value.name)) return false;
  if (
    typeof value.species !== 'string' ||
    !(SPECIES_PREFERENCES as readonly string[]).includes(value.species)
  ) {
    return false;
  }
  if (!isValidTrait(value.must) || !isValidTrait(value.bonus)) return false;
  if (value.avoid !== undefined && !isValidTrait(value.avoid)) return false;
  if (value.defId !== null && typeof value.defId !== 'string') return false;
  if (!isNumber(value.avatar)) return false;
  if (value.homeIndex !== undefined && !isNumber(value.homeIndex)) return false;
  if (value.quoteIndex !== undefined && !isNumber(value.quoteIndex)) return false;
  return true;
}

function isValidAdoptionRecord(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    isNumber(value.day) &&
    isNonEmptyString(value.animalUid) &&
    isNonEmptyString(value.animalName) &&
    typeof value.animalSpecies === 'string' &&
    (SPECIES as readonly string[]).includes(value.animalSpecies) &&
    Array.isArray(value.animalTraits) &&
    value.animalTraits.length === 2 &&
    value.animalTraits.every(isValidTrait) &&
    isNumber(value.animalLook) &&
    isNonEmptyString(value.visitorName) &&
    isNumber(value.visitorAvatar) &&
    (value.fit === 'good' || value.fit === 'perfect') &&
    isNumber(value.fee) &&
    isNumber(value.trustGain) &&
    isNumber(value.letterTemplate) &&
    (value.animalDefId === null || typeof value.animalDefId === 'string') &&
    (value.visitorDefId === null || typeof value.visitorDefId === 'string')
  );
}

function isValidDaySummary(value: unknown): value is DaySummary {
  if (!isRecord(value)) return false;
  if (
    !isNumber(value.day) ||
    !isNumber(value.grant) ||
    !isNumber(value.careSpent) ||
    !isNumber(value.adoptionFees) ||
    !isNumber(value.trustStart) ||
    !isNumber(value.trustEnd) ||
    !isNumber(value.visitorsUnmatched)
  ) {
    return false;
  }
  if (!Array.isArray(value.adoptions) || !value.adoptions.every(isValidAdoptionRecord)) return false;
  if (!Array.isArray(value.overnight)) return false;
  return value.overnight.every((entry) => {
    if (!isRecord(entry)) return false;
    return (
      isNonEmptyString(entry.uid) &&
      isNonEmptyString(entry.name) &&
      (entry.defId === null || typeof entry.defId === 'string') &&
      typeof entry.species === 'string' &&
      (SPECIES as readonly string[]).includes(entry.species) &&
      isNumber(entry.look) &&
      isValidStats(entry.before) &&
      isValidStats(entry.after) &&
      typeof entry.neglected === 'boolean' &&
      isNumber(entry.healthLoss)
    );
  });
}

export function isValidGameState(value: unknown): value is GameState {
  if (!isRecord(value)) return false;
  if (value.version !== 1) return false;
  if (typeof value.mode !== 'string' || !(MODES as readonly string[]).includes(value.mode)) {
    return false;
  }
  if (typeof value.phase !== 'string' || !(PHASES as readonly string[]).includes(value.phase)) {
    return false;
  }
  if (!isNumber(value.day) || !Number.isInteger(value.day) || value.day < 1) return false;
  if (value.mode === 'campaign' && value.day > 7) return false;
  if (
    !isNumber(value.coins) ||
    value.coins < 0 ||
    !isNumber(value.trust) ||
    value.trust < 0 ||
    value.trust > 100 ||
    !isNumber(value.pipsLeft) ||
    value.pipsLeft < 0
  ) {
    return false;
  }
  if (
    !Array.isArray(value.animals) ||
    !value.animals.every(isValidAnimal) ||
    !Array.isArray(value.visitors) ||
    !value.visitors.every(isValidVisitor)
  ) {
    return false;
  }
  if (!Array.isArray(value.upgrades) || !value.upgrades.every(isValidUpgrade)) return false;
  if (
    !Array.isArray(value.arrivals) ||
    !value.arrivals.every(
      (entry) => isRecord(entry) && isNonEmptyString(entry.animalId) && isNumber(entry.availableDay),
    )
  ) {
    return false;
  }
  if (!Array.isArray(value.dayArrivals) || !value.dayArrivals.every((uid) => typeof uid === 'string')) {
    return false;
  }
  if (!Array.isArray(value.adoptions) || !value.adoptions.every(isValidAdoptionRecord)) return false;
  if (value.daySummary !== null && !isValidDaySummary(value.daySummary)) return false;
  if (value.phase === 'recap' && value.daySummary === null) return false;
  if (value.phase === 'results' && (value.mode !== 'campaign' || value.day !== 7)) return false;
  if (
    !isNumber(value.grantToday) ||
    !isNumber(value.careSpentToday) ||
    !isNumber(value.adoptionFeesToday) ||
    !isNumber(value.dayStartTrust) ||
    !isNumber(value.rngState)
  ) {
    return false;
  }
  if (value.seed !== undefined && !isNumber(value.seed)) return false;
  if (
    value.usedVisitorIds !== undefined &&
    (!Array.isArray(value.usedVisitorIds) ||
      !value.usedVisitorIds.every((id) => isNonEmptyString(id)))
  ) {
    return false;
  }
  if (!isRecord(value.counters)) return false;
  if (
    !isNumber(value.counters.animals) ||
    !isNumber(value.counters.visitors) ||
    !isNumber(value.counters.animalNames) ||
    !isNumber(value.counters.visitorNames)
  ) {
    return false;
  }
  return true;
}

export interface LoadGameResult {
  state: GameState | null;
  corrupt: boolean;
}

export function saveGame(
  slot: SaveSlot,
  state: GameState,
  storage: StorageLike | null = getBrowserStorage(),
): boolean {
  return writeJson(storage, slotKey(slot), { version: 1, state });
}

export function loadGame(
  slot: SaveSlot,
  storage: StorageLike | null = getBrowserStorage(),
): LoadGameResult {
  const raw = readRaw(storage, slotKey(slot));
  if (raw === null) return { state: null, corrupt: false };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || parsed.version !== 1 || !isValidGameState(parsed.state)) {
      return { state: null, corrupt: true };
    }
    if (parsed.state.mode !== slot) return { state: null, corrupt: true };
    return { state: parsed.state, corrupt: false };
  } catch {
    return { state: null, corrupt: true };
  }
}

export function deleteGame(slot: SaveSlot, storage: StorageLike | null = getBrowserStorage()): void {
  if (!storage) return;
  try {
    storage.removeItem(slotKey(slot));
  } catch {
    // Ignore storage removal failures; a later save will overwrite the slot.
  }
}
