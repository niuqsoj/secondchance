export type Locale = 'en' | 'fr';
export type Species = 'dog' | 'cat';
export type SpeciesPreference = Species | 'either';

export type TraitId =
  | 'gentle'
  | 'playful'
  | 'shy'
  | 'energetic'
  | 'independent'
  | 'cuddly'
  | 'calm'
  | 'chatty';

export type NeedKey = 'belly' | 'spirits' | 'clean' | 'health';
export type CareAction = 'feed' | 'play' | 'clean' | 'vet';

export type UpgradeId =
  | 'extraKennel'
  | 'cozyKennels'
  | 'heartyKibble'
  | 'playYard'
  | 'matchmakerNook'
  | 'volunteer';

export type Fit = 'good' | 'perfect';
export type GameMode = 'campaign' | 'endless';
export type GamePhase = 'briefing' | 'play' | 'recap' | 'results';
export type SaveSlot = GameMode;
export type GameIconName =
  | 'paw'
  | 'heart'
  | 'coin'
  | 'clock'
  | 'calendar'
  | 'bowl'
  | 'ball'
  | 'sparkle'
  | 'stethoscope'
  | 'home'
  | 'bed'
  | 'heartHands'
  | 'kibble'
  | 'users'
  | 'lock'
  | 'check'
  | 'award'
  | 'moon'
  | 'sun'
  | 'leaf';

export type Stats = Record<NeedKey, number>;

export interface AnimalDef {
  id: string;
  name: string;
  species: Species;
  traits: [TraitId, TraitId];
  look: number;
  baseStats: Stats;
}

export interface VisitorDef {
  id: string;
  name: string;
  avatar: number;
  species: SpeciesPreference;
  must: TraitId;
  bonus: TraitId;
  avoid: TraitId;
}

export interface CareDef {
  action: CareAction;
  need: NeedKey;
  icon: 'bowl' | 'ball' | 'sparkle' | 'stethoscope';
  pips: number;
  cost: number;
  gain: number;
}

export interface UpgradeDef {
  id: UpgradeId;
  icon: GameIconName;
  price: number;
  trustRequired: number;
}

export interface AnimalState {
  uid: string;
  defId: string | null;
  name: string;
  species: Species;
  traits: [TraitId, TraitId];
  look: number;
  stats: Stats;
  careUsed: CareAction[];
}

export interface VisitorState {
  uid: string;
  defId: string | null;
  name: string;
  avatar: number;
  species: SpeciesPreference;
  must: TraitId;
  bonus: TraitId;
  avoid?: TraitId;
  /** Index into the generated home phrase list (endless mode only). */
  homeIndex?: number;
  /** Index into the generated quote list (endless mode only). */
  quoteIndex?: number;
}

export interface AdoptionRecord {
  day: number;
  animalUid: string;
  animalDefId: string | null;
  animalName: string;
  animalSpecies: Species;
  animalTraits: [TraitId, TraitId];
  animalLook: number;
  visitorName: string;
  visitorDefId: string | null;
  visitorAvatar: number;
  fit: Fit;
  fee: number;
  trustGain: number;
  letterTemplate: number;
}

export interface OvernightEntry {
  uid: string;
  name: string;
  defId: string | null;
  species: Species;
  look: number;
  before: Stats;
  after: Stats;
  neglected: boolean;
  healthLoss: number;
}

export interface DaySummary {
  day: number;
  grant: number;
  careSpent: number;
  adoptionFees: number;
  trustStart: number;
  trustEnd: number;
  adoptions: AdoptionRecord[];
  overnight: OvernightEntry[];
  visitorsUnmatched: number;
}

export interface PendingArrival {
  animalId: string;
  availableDay: number;
}

export interface GameCounters {
  animals: number;
  visitors: number;
  animalNames: number;
  visitorNames: number;
}

export interface GameState {
  version: 1;
  mode: GameMode;
  day: number;
  phase: GamePhase;
  coins: number;
  trust: number;
  pipsLeft: number;
  animals: AnimalState[];
  visitors: VisitorState[];
  upgrades: UpgradeId[];
  arrivals: PendingArrival[];
  dayArrivals: string[];
  adoptions: AdoptionRecord[];
  daySummary: DaySummary | null;
  grantToday: number;
  careSpentToday: number;
  adoptionFeesToday: number;
  dayStartTrust: number;
  rngState: number;
  /** Stable seed for endless-mode name shuffling; absent in legacy saves. */
  seed?: number;
  /** Visitors already hosted by a rerolled campaign; absent in classic/legacy saves. */
  usedVisitorIds?: string[];
  counters: GameCounters;
}

export type IntroBlocker = 'species' | 'must' | 'avoid' | 'not_ready' | 'no_pips';

export interface NeedCheck {
  key: NeedKey;
  value: number;
  threshold: number;
  ok: boolean;
}

export interface IntroEvaluation {
  needChecks: NeedCheck[];
  ready: boolean;
  speciesOk: boolean;
  mustOk: boolean;
  avoidOk: boolean;
  bonusOk: boolean;
  traitsOk: boolean;
  fit: Fit;
  fee: number;
  trustGain: number;
  hasPips: boolean;
  willAdopt: boolean;
  blockers: IntroBlocker[];
}

export type CareFailure = 'invalid' | 'used' | 'pips' | 'coins' | 'full';

export type CareResult =
  | {
      ok: true;
      state: GameState;
      animalUid: string;
      animalName: string;
      action: CareAction;
      gain: number;
      statBefore: number;
      statAfter: number;
      pipsCost: number;
      coinCost: number;
      newlyReady: boolean;
    }
  | { ok: false; state: GameState; reason: CareFailure };

export type PurchaseFailureReason = 'invalid' | 'owned' | 'trust' | 'coins' | 'phase';

export type PurchaseResult =
  | { ok: true; state: GameState; upgradeId: UpgradeId }
  | {
      ok: false;
      state: GameState;
      upgradeId: UpgradeId;
      reason: PurchaseFailureReason;
      price?: number;
      trustRequired?: number;
    };

export interface UpgradeAvailability {
  owned: boolean;
  canBuy: boolean;
  reason?: 'invalid' | 'owned' | 'trust' | 'coins' | 'phase';
}

export type MeetResult =
  | {
      ok: true;
      state: GameState;
      adoption: AdoptionRecord;
      evaluation: IntroEvaluation;
    }
  | {
      ok: false;
      state: GameState;
      reason: 'declined';
      evaluation: IntroEvaluation;
      visitorUid: string;
      animalUid: string;
    }
  | {
      ok: false;
      state: GameState;
      reason: 'invalid' | 'no_pips';
    };

export interface CampaignResults {
  paws: 1 | 2 | 3;
  adoptions: number;
  perfectAdoptions: number;
  trust: number;
  goalAdoptions: number;
  goalTrust: number;
  metAdoptions: boolean;
  metTrust: boolean;
  totalFees: number;
}

export interface StartEndlessOptions {
  seed: number;
  carry?: {
    upgrades?: UpgradeId[];
    coins?: number;
    trust?: number;
  };
}
