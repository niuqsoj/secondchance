import {
  ANIMAL_BY_ID,
  ANIMALS,
  BALANCE,
  CAMPAIGN_ANIMAL_SELECTION,
  CAMPAIGN_ARRIVAL_DAYS,
  CAMPAIGN_DAYS,
  CAMPAIGN_VISITOR_COUNT_PER_DAY,
  CARE_BASE,
  CLASSIC_ANIMAL_ORDER,
  CLASSIC_VISITOR_ORDER,
  ENDLESS_ANIMAL_NAMES,
  ENDLESS_VISITOR_BONUS_CHANCE,
  ENDLESS_VISITOR_EITHER_CHANCE,
  ENDLESS_VISITOR_NAMES,
  GENERATED_HOME_COUNT,
  GENERATED_LOOK_COUNTS,
  GENERATED_QUOTE_COUNT,
  GENERATED_VISITOR_AVATAR_COUNT,
  KIBBLE_FEED_COST,
  KIBBLE_FEED_GAIN,
  LETTER_TEMPLATE_COUNT,
  NEEDS,
  NEED_THRESHOLDS,
  PLAY_YARD_GAIN,
  TRAITS,
  UPGRADE_BY_ID,
  UPGRADE_IDS,
  VISITOR_BY_ID,
  VISITORS,
} from './content';
import type {
  AdoptionRecord,
  AnimalDef,
  AnimalState,
  CampaignResults,
  CareAction,
  CareDef,
  CareFailure,
  CareResult,
  GameState,
  IntroBlocker,
  IntroEvaluation,
  MeetResult,
  NeedCheck,
  OvernightEntry,
  PendingArrival,
  PurchaseResult,
  Species,
  StartEndlessOptions,
  Stats,
  TraitId,
  UpgradeAvailability,
  UpgradeId,
  VisitorDef,
  VisitorState,
} from './types';

export function cloneState<T>(value: T): T {
  return structuredClone(value);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function hasUpgrade(state: GameState, upgrade: UpgradeId): boolean {
  return state.upgrades.includes(upgrade);
}

export function getPipsMax(state: GameState): number {
  return BALANCE.basePips + (hasUpgrade(state, 'volunteer') ? 1 : 0);
}

export function getCapacity(state: GameState): number {
  return BALANCE.baseCapacity + (hasUpgrade(state, 'extraKennel') ? BALANCE.extraCapacity : 0);
}

export function getCareConfig(state: GameState, action: CareAction): CareDef {
  const base = CARE_BASE[action];
  if (action === 'feed' && hasUpgrade(state, 'heartyKibble')) {
    return { ...base, cost: KIBBLE_FEED_COST, gain: KIBBLE_FEED_GAIN };
  }
  if (action === 'play' && hasUpgrade(state, 'playYard')) {
    return { ...base, gain: PLAY_YARD_GAIN };
  }
  return { ...base };
}

export function getOvernightRates(state: GameState): { belly: number; spirits: number; clean: number } {
  return hasUpgrade(state, 'cozyKennels') ? { ...BALANCE.cozyOvernight } : { ...BALANCE.overnight };
}

export function needChecks(animal: AnimalState): NeedCheck[] {
  return NEEDS.map((key) => ({
    key,
    value: animal.stats[key],
    threshold: NEED_THRESHOLDS[key],
    ok: animal.stats[key] >= NEED_THRESHOLDS[key],
  }));
}

export function isReady(animal: AnimalState): boolean {
  return NEEDS.every((key) => animal.stats[key] >= NEED_THRESHOLDS[key]);
}

export function findAnimal(state: GameState, uid: string): AnimalState | undefined {
  return state.animals.find((animal) => animal.uid === uid);
}

export function findVisitor(state: GameState, uid: string): VisitorState | undefined {
  return state.visitors.find((visitor) => visitor.uid === uid);
}

function animalFromDef(def: AnimalDef): AnimalState {
  return {
    uid: def.id,
    defId: def.id,
    name: def.name,
    species: def.species,
    traits: [def.traits[0], def.traits[1]],
    look: def.look,
    stats: { ...def.baseStats },
    careUsed: [],
  };
}

function visitorFromDef(def: VisitorDef, avatar = def.avatar): VisitorState {
  return {
    uid: `v-${def.id}`,
    defId: def.id,
    name: def.name,
    avatar,
    species: def.species,
    must: def.must,
    bonus: def.bonus,
    avoid: def.avoid,
  };
}

/** Mulberry32 step. Mutates `state.rngState` and returns a float in [0, 1). */
function nextRandom(state: GameState): number {
  state.rngState = (state.rngState + 0x6d2b79f5) >>> 0;
  let t = state.rngState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function randomInt(state: GameState, maxExclusive: number): number {
  return Math.floor(nextRandom(state) * maxExclusive);
}

function pick<T>(state: GameState, options: readonly T[]): T {
  return options[randomInt(state, options.length)];
}

function createSeededRng(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffledWith<T>(rng: () => number, items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function seededNameOrder(
  pool: readonly string[],
  seed: number,
  kind: 'animal' | 'visitor',
  cycle: number,
): string[] {
  const kindSalt = kind === 'animal' ? 0x51ed270b : 0x2c1b3c6d;
  const rng = createSeededRng((seed ^ kindSalt ^ Math.imul(cycle + 1, 0x9e3779b1)) >>> 0);
  return shuffledWith(rng, pool);
}

function nextPoolName(state: GameState, pool: readonly string[], kind: 'animal' | 'visitor'): string {
  const counterKey = kind === 'animal' ? 'animalNames' : 'visitorNames';
  const counter = state.counters[counterKey];
  state.counters[counterKey] = counter + 1;
  const position = counter % pool.length;
  const cycle = Math.floor(counter / pool.length);
  const base =
    typeof state.seed === 'number'
      ? seededNameOrder(pool, state.seed, kind, cycle)[position]
      : pool[position];
  return cycle === 0 ? base : `${base} ${cycle + 1}`;
}

const campaignArrivalCache = new Map<number, PendingArrival[]>();

function classicCampaignArrivals(): PendingArrival[] {
  return CLASSIC_ANIMAL_ORDER.map((animalId, index) => ({
    animalId,
    availableDay: Math.floor(index / 2) + 1,
  }));
}

function tryBuildRandomArrivals(rng: () => number): PendingArrival[] | null {
  const dogs = shuffledWith(
    rng,
    ANIMALS.filter((animal) => animal.species === 'dog'),
  ).slice(0, CAMPAIGN_ANIMAL_SELECTION.dog);
  const cats = shuffledWith(
    rng,
    ANIMALS.filter((animal) => animal.species === 'cat'),
  ).slice(0, CAMPAIGN_ANIMAL_SELECTION.cat);
  if (dogs.length < CAMPAIGN_ANIMAL_SELECTION.dog || cats.length < CAMPAIGN_ANIMAL_SELECTION.cat) {
    return null;
  }
  const arrivals: PendingArrival[] = [];
  for (let day = 1; day <= CAMPAIGN_ARRIVAL_DAYS; day += 1) {
    const dog = dogs[day - 1];
    const cat = cats[day - 1];
    const pair = rng() < 0.5 ? [dog, cat] : [cat, dog];
    for (const animal of pair) {
      arrivals.push({ animalId: animal.id, availableDay: day });
    }
  }
  return arrivals;
}

function buildCampaignArrivals(seedInput: number): PendingArrival[] {
  const seed = seedInput >>> 0;
  if (seed === 0) return classicCampaignArrivals();
  const cached = campaignArrivalCache.get(seed);
  if (cached) return cached;
  const rng = createSeededRng(seed ^ 0x9e3779b9);
  let arrivals: PendingArrival[] | null = null;
  for (let attempt = 0; attempt < 20 && !arrivals; attempt += 1) {
    arrivals = tryBuildRandomArrivals(rng);
  }
  const resolved = arrivals ?? classicCampaignArrivals();
  campaignArrivalCache.set(seed, resolved);
  return resolved;
}

function shuffleWithState<T>(state: GameState, items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = randomInt(state, i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function visitorFitAgainstAnimal(
  visitor: VisitorDef,
  animal: Pick<AnimalState, 'species' | 'traits'>,
): 'perfect' | 'good' | null {
  if (visitor.species !== 'either' && visitor.species !== animal.species) return null;
  if (!animal.traits.includes(visitor.must)) return null;
  if (animal.traits.includes(visitor.avoid)) return null;
  return animal.traits.includes(visitor.bonus) ? 'perfect' : 'good';
}

function generateCampaignVisitors(state: GameState): VisitorState[] {
  const used = state.usedVisitorIds ?? [];
  const usedSet = new Set(used);
  const remaining = VISITORS.filter((visitor) => !usedSet.has(visitor.id));
  const shuffled = shuffleWithState(state, remaining);
  const animals = state.animals;

  const candidates = shuffled
    .map((visitor) => ({
      visitor,
      matches: animals
        .map((animal) => ({ animalId: animal.uid, fit: visitorFitAgainstAnimal(visitor, animal) }))
        .filter((match): match is { animalId: string; fit: 'perfect' | 'good' } => match.fit !== null),
    }))
    .filter((entry) => entry.matches.length > 0);

  const chosen: VisitorDef[] = [];
  if (candidates.length >= 2) {
    let bestScore = -1;
    let bestPair: [VisitorDef, VisitorDef] | null = null;
    for (let i = 0; i < candidates.length; i += 1) {
      for (let j = i + 1; j < candidates.length; j += 1) {
        const first = candidates[i];
        const second = candidates[j];
        const matchedAnimals = new Set<string>();
        let perfectCount = 0;
        for (const match of [...first.matches, ...second.matches]) {
          matchedAnimals.add(match.animalId);
          if (match.fit === 'perfect') perfectCount += 1;
        }
        let score =
          matchedAnimals.size * 200 +
          (first.matches.length + second.matches.length) * 20 +
          perfectCount * 5;
        if (animals.length > 0 && matchedAnimals.size === animals.length) score += 150;
        if (score > bestScore) {
          bestScore = score;
          bestPair = [first.visitor, second.visitor];
        }
      }
    }
    if (bestPair) chosen.push(...bestPair);
  }
  for (const entry of candidates) {
    if (chosen.length >= CAMPAIGN_VISITOR_COUNT_PER_DAY) break;
    if (!chosen.includes(entry.visitor)) chosen.push(entry.visitor);
  }
  for (const visitor of shuffled) {
    if (chosen.length >= CAMPAIGN_VISITOR_COUNT_PER_DAY) break;
    if (!chosen.includes(visitor)) chosen.push(visitor);
  }

  const avatars = shuffleWithState(
    state,
    Array.from({ length: GENERATED_VISITOR_AVATAR_COUNT }, (_, index) => index),
  );
  state.usedVisitorIds = [...used, ...chosen.map((def) => def.id)];
  return chosen.map((def, index) => visitorFromDef(def, avatars[index % avatars.length]));
}

function generateEndlessAnimal(state: GameState): AnimalState {
  const species: Species = nextRandom(state) < 0.5 ? 'dog' : 'cat';
  const firstTraitIndex = randomInt(state, TRAITS.length);
  let secondTraitIndex = randomInt(state, TRAITS.length - 1);
  if (secondTraitIndex >= firstTraitIndex) secondTraitIndex += 1;
  const traits: [TraitId, TraitId] = [TRAITS[firstTraitIndex], TRAITS[secondTraitIndex]];
  const look = randomInt(state, GENERATED_LOOK_COUNTS[species]);
  const stats: Stats = {
    belly: 34 + randomInt(state, 20),
    spirits: 34 + randomInt(state, 21),
    clean: 32 + randomInt(state, 21),
    health: 50 + randomInt(state, 22),
  };
  const uid = `ga-${state.counters.animals}`;
  state.counters.animals += 1;
  return {
    uid,
    defId: null,
    name: nextPoolName(state, ENDLESS_ANIMAL_NAMES, 'animal'),
    species,
    traits,
    look,
    stats,
    careUsed: [],
  };
}

function generateEndlessVisitor(state: GameState, targetIndex: number): VisitorState {
  const animals = state.animals;
  const target = animals[targetIndex];
  const species = nextRandom(state) < ENDLESS_VISITOR_EITHER_CHANCE ? 'either' : target.species;
  const must = target.traits[randomInt(state, 2)];
  const nonTargetTraits = TRAITS.filter((trait) => !target.traits.includes(trait));
  const avoid = pick(state, nonTargetTraits);
  const otherTrait = target.traits[0] === must ? target.traits[1] : target.traits[0];
  let bonus: TraitId;
  if (nextRandom(state) < ENDLESS_VISITOR_BONUS_CHANCE) {
    bonus = otherTrait;
  } else {
    const bonusOptions = TRAITS.filter((trait) => trait !== must && trait !== avoid);
    bonus = pick(state, bonusOptions);
  }
  const uid = `gv-${state.counters.visitors}`;
  state.counters.visitors += 1;
  return {
    uid,
    defId: null,
    name: nextPoolName(state, ENDLESS_VISITOR_NAMES, 'visitor'),
    avatar: randomInt(state, GENERATED_VISITOR_AVATAR_COUNT),
    species,
    must,
    bonus,
    avoid,
    homeIndex: randomInt(state, GENERATED_HOME_COUNT),
    quoteIndex: randomInt(state, GENERATED_QUOTE_COUNT),
  };
}

function generateEndlessVisitors(state: GameState): VisitorState[] {
  const count = state.animals.length;
  const firstTarget = randomInt(state, count);
  let secondTarget = firstTarget;
  if (count > 1) {
    secondTarget = randomInt(state, count - 1);
    if (secondTarget >= firstTarget) secondTarget += 1;
  }
  return [generateEndlessVisitor(state, firstTarget), generateEndlessVisitor(state, secondTarget)];
}

/**
 * Opens the current `state.day`: pays the city grant, refills time pips, admits
 * eligible animals, and prepares today's visitors. The returned state is in the
 * `briefing` phase.
 */
function beginDay(input: GameState): GameState {
  const state = cloneState(input);
  state.phase = 'briefing';
  state.daySummary = null;
  state.grantToday = BALANCE.dailyGrant;
  state.coins += state.grantToday;
  state.dayStartTrust = state.trust;
  state.careSpentToday = 0;
  state.adoptionFeesToday = 0;
  state.dayArrivals = [];
  state.pipsLeft = getPipsMax(state);
  for (const animal of state.animals) {
    animal.careUsed = [];
  }

  const capacity = getCapacity(state);
  if (state.mode === 'campaign') {
    while (state.animals.length < capacity) {
      const pendingIndex = state.arrivals.findIndex((pending) => pending.availableDay <= state.day);
      if (pendingIndex === -1) break;
      const [pending] = state.arrivals.splice(pendingIndex, 1);
      const def = ANIMAL_BY_ID[pending.animalId];
      if (!def) continue;
      state.animals.push(animalFromDef(def));
      state.dayArrivals.push(def.id);
    }
    if (state.usedVisitorIds) {
      state.visitors = generateCampaignVisitors(state);
    } else {
      const start = (state.day - 1) * CAMPAIGN_VISITOR_COUNT_PER_DAY;
      state.visitors = CLASSIC_VISITOR_ORDER.slice(
        start,
        start + CAMPAIGN_VISITOR_COUNT_PER_DAY,
      ).flatMap((id) => {
        const def = VISITOR_BY_ID[id];
        return def ? [visitorFromDef(def)] : [];
      });
    }
  } else {
    while (state.animals.length < capacity) {
      const animal = generateEndlessAnimal(state);
      state.animals.push(animal);
      state.dayArrivals.push(animal.uid);
    }
    state.visitors = generateEndlessVisitors(state);
  }
  return state;
}

export function createCampaignState(seed = 0): GameState {
  const normalizedSeed = seed >>> 0;
  const arrivals = buildCampaignArrivals(normalizedSeed);
  const base: GameState = {
    version: 1,
    mode: 'campaign',
    day: 1,
    phase: 'briefing',
    coins: BALANCE.startCoins,
    trust: BALANCE.startTrust,
    pipsLeft: 0,
    animals: [],
    visitors: [],
    upgrades: [],
    arrivals: arrivals.map((pending) => ({ ...pending })),
    dayArrivals: [],
    adoptions: [],
    daySummary: null,
    grantToday: 0,
    careSpentToday: 0,
    adoptionFeesToday: 0,
    dayStartTrust: BALANCE.startTrust,
    rngState: normalizedSeed,
    counters: { animals: 0, visitors: 0, animalNames: 0, visitorNames: 0 },
  };
  if (normalizedSeed !== 0) base.usedVisitorIds = [];
  return beginDay(base);
}

export function createEndlessState(options: StartEndlessOptions): GameState {
  const upgrades = (options.carry?.upgrades ?? []).filter((id): id is UpgradeId =>
    (UPGRADE_IDS as readonly string[]).includes(id),
  );
  const base: GameState = {
    version: 1,
    mode: 'endless',
    day: 1,
    phase: 'briefing',
    coins: options.carry?.coins ?? BALANCE.startCoins,
    trust: clamp(options.carry?.trust ?? BALANCE.startTrust, BALANCE.minTrust, BALANCE.maxTrust),
    pipsLeft: 0,
    animals: [],
    visitors: [],
    upgrades: [...new Set(upgrades)],
    arrivals: [],
    dayArrivals: [],
    adoptions: [],
    daySummary: null,
    grantToday: 0,
    careSpentToday: 0,
    adoptionFeesToday: 0,
    dayStartTrust: BALANCE.startTrust,
    rngState: options.seed >>> 0,
    seed: options.seed >>> 0,
    counters: { animals: 0, visitors: 0, animalNames: 0, visitorNames: 0 },
  };
  return beginDay(base);
}

export function confirmBriefing(state: GameState): GameState {
  if (state.phase !== 'briefing') return state;
  const next = cloneState(state);
  next.phase = 'play';
  return next;
}

export function careAvailability(
  state: GameState,
  animal: AnimalState,
  action: CareAction,
): Exclude<CareFailure, 'invalid'> | null {
  if (animal.careUsed.includes(action)) return 'used';
  const config = getCareConfig(state, action);
  if (animal.stats[config.need] >= BALANCE.maxStat) return 'full';
  if (state.pipsLeft < config.pips) return 'pips';
  if (state.coins < config.cost) return 'coins';
  return null;
}

export function performCare(state: GameState, animalUid: string, action: CareAction): CareResult {
  if (state.phase !== 'play' || !(action in CARE_BASE)) {
    return { ok: false, state, reason: 'invalid' };
  }
  const animalIndex = state.animals.findIndex((animal) => animal.uid === animalUid);
  if (animalIndex === -1) return { ok: false, state, reason: 'invalid' };
  const currentAnimal = state.animals[animalIndex];
  const failure = careAvailability(state, currentAnimal, action);
  if (failure) return { ok: false, state, reason: failure };

  const config = getCareConfig(state, action);
  const next = cloneState(state);
  const animal = next.animals[animalIndex];
  const wasReady = isReady(animal);
  const statBefore = animal.stats[config.need];
  const statAfter = clamp(statBefore + config.gain, 0, BALANCE.maxStat);
  animal.stats[config.need] = statAfter;
  animal.careUsed.push(action);
  next.pipsLeft -= config.pips;
  next.coins -= config.cost;
  next.careSpentToday += config.cost;
  const newlyReady = !wasReady && isReady(animal);
  return {
    ok: true,
    state: next,
    animalUid,
    animalName: animal.name,
    action,
    gain: statAfter - statBefore,
    statBefore,
    statAfter,
    pipsCost: config.pips,
    coinCost: config.cost,
    newlyReady,
  };
}

export function evaluateIntro(state: GameState, visitorUid: string, animalUid: string): IntroEvaluation | null {
  const visitor = findVisitor(state, visitorUid);
  const animal = findAnimal(state, animalUid);
  if (!visitor || !animal) return null;

  const speciesOk = visitor.species === 'either' || visitor.species === animal.species;
  const mustOk = animal.traits.includes(visitor.must);
  const avoidOk = !visitor.avoid || !animal.traits.includes(visitor.avoid);
  const bonusOk = animal.traits.includes(visitor.bonus);
  const traitsOk = speciesOk && mustOk && avoidOk;
  const checks = needChecks(animal);
  const ready = checks.every((check) => check.ok);
  const fit = bonusOk ? 'perfect' : 'good';
  const nook = hasUpgrade(state, 'matchmakerNook');
  const fee =
    BALANCE.baseFee +
    (fit === 'perfect' ? BALANCE.perfectFeeBonus + (nook ? BALANCE.nookExtraFee : 0) : 0);
  const trustGain =
    fit === 'perfect'
      ? BALANCE.perfectTrust + (nook ? BALANCE.nookExtraTrust : 0)
      : BALANCE.goodTrust;
  const hasPips = state.pipsLeft >= 1;
  const blockers: IntroBlocker[] = [];
  if (!speciesOk) blockers.push('species');
  if (!mustOk) blockers.push('must');
  if (!avoidOk) blockers.push('avoid');
  if (!ready) blockers.push('not_ready');
  if (!hasPips) blockers.push('no_pips');

  return {
    needChecks: checks,
    ready,
    speciesOk,
    mustOk,
    avoidOk,
    bonusOk,
    traitsOk,
    fit,
    fee,
    trustGain,
    hasPips,
    willAdopt: traitsOk && ready,
    blockers,
  };
}

export function meetVisitor(state: GameState, visitorUid: string, animalUid: string): MeetResult {
  if (state.phase !== 'play') return { ok: false, state, reason: 'invalid' };
  const evaluation = evaluateIntro(state, visitorUid, animalUid);
  if (!evaluation) return { ok: false, state, reason: 'invalid' };
  if (!evaluation.hasPips) return { ok: false, state, reason: 'no_pips' };

  const next = cloneState(state);
  next.pipsLeft -= 1;

  if (!evaluation.willAdopt) {
    return {
      ok: false,
      state: next,
      reason: 'declined',
      evaluation,
      visitorUid,
      animalUid,
    };
  }

  const animalIndex = next.animals.findIndex((animal) => animal.uid === animalUid);
  const visitorIndex = next.visitors.findIndex((visitor) => visitor.uid === visitorUid);
  if (animalIndex === -1 || visitorIndex === -1) return { ok: false, state, reason: 'invalid' };
  const animal = next.animals[animalIndex];
  const visitor = next.visitors[visitorIndex];

  next.animals.splice(animalIndex, 1);
  next.visitors.splice(visitorIndex, 1);
  next.coins += evaluation.fee;
  next.adoptionFeesToday += evaluation.fee;
  next.trust = clamp(next.trust + evaluation.trustGain, BALANCE.minTrust, BALANCE.maxTrust);

  const adoption: AdoptionRecord = {
    day: next.day,
    animalUid: animal.uid,
    animalDefId: animal.defId,
    animalName: animal.name,
    animalSpecies: animal.species,
    animalTraits: [animal.traits[0], animal.traits[1]],
    animalLook: animal.look,
    visitorName: visitor.name,
    visitorDefId: visitor.defId,
    visitorAvatar: visitor.avatar,
    fit: evaluation.fit,
    fee: evaluation.fee,
    trustGain: evaluation.trustGain,
    letterTemplate: next.adoptions.length % LETTER_TEMPLATE_COUNT,
  };
  next.adoptions.push(adoption);

  return { ok: true, state: next, adoption, evaluation };
}

export function upgradeAvailability(state: GameState, upgradeId: UpgradeId): UpgradeAvailability {
  const def = UPGRADE_BY_ID[upgradeId];
  if (!def) return { owned: false, canBuy: false, reason: 'invalid' };
  if (state.upgrades.includes(upgradeId)) return { owned: true, canBuy: false, reason: 'owned' };
  if (state.phase !== 'play') return { owned: false, canBuy: false, reason: 'phase' };
  if (state.trust < def.trustRequired) return { owned: false, canBuy: false, reason: 'trust' };
  if (state.coins < def.price) return { owned: false, canBuy: false, reason: 'coins' };
  return { owned: false, canBuy: true };
}

export function buyUpgrade(state: GameState, upgradeId: UpgradeId): PurchaseResult {
  const def = UPGRADE_BY_ID[upgradeId];
  if (!def) return { ok: false, state, upgradeId, reason: 'invalid' };
  const availability = upgradeAvailability(state, upgradeId);
  if (!availability.canBuy) {
    return {
      ok: false,
      state,
      upgradeId,
      reason: availability.reason ?? 'invalid',
      price: def.price,
      trustRequired: def.trustRequired,
    };
  }
  const next = cloneState(state);
  next.coins -= def.price;
  next.upgrades.push(upgradeId);
  if (upgradeId === 'volunteer') {
    next.pipsLeft = Math.min(getPipsMax(next), next.pipsLeft + 1);
  }
  return { ok: true, state: next, upgradeId };
}

export function endDay(state: GameState): GameState {
  if (state.phase !== 'play') return state;
  const next = cloneState(state);
  const rates = getOvernightRates(next);
  const overnight: OvernightEntry[] = [];
  let neglectedCount = 0;

  for (const animal of next.animals) {
    const before: Stats = { ...animal.stats };
    const neglected = before.belly < BALANCE.neglectThreshold || before.clean < BALANCE.neglectThreshold;
    const healthLoss = neglected ? BALANCE.neglectHealthPenalty : 0;
    if (neglected) neglectedCount += 1;
    animal.stats = {
      belly: clamp(before.belly - rates.belly, 0, BALANCE.maxStat),
      spirits: clamp(before.spirits - rates.spirits, 0, BALANCE.maxStat),
      clean: clamp(before.clean - rates.clean, 0, BALANCE.maxStat),
      health: clamp(before.health - healthLoss, 0, BALANCE.maxStat),
    };
    animal.careUsed = [];
    overnight.push({
      uid: animal.uid,
      name: animal.name,
      defId: animal.defId,
      species: animal.species,
      look: animal.look,
      before,
      after: { ...animal.stats },
      neglected,
      healthLoss,
    });
  }

  next.trust = clamp(
    next.trust - neglectedCount * BALANCE.neglectTrustPenalty,
    BALANCE.minTrust,
    BALANCE.maxTrust,
  );
  const summary = {
    day: next.day,
    grant: next.grantToday,
    careSpent: next.careSpentToday,
    adoptionFees: next.adoptionFeesToday,
    trustStart: next.dayStartTrust,
    trustEnd: next.trust,
    adoptions: next.adoptions.filter((adoption) => adoption.day === next.day),
    overnight,
    visitorsUnmatched: next.visitors.length,
  };
  next.daySummary = summary;
  next.visitors = [];
  next.pipsLeft = 0;
  next.phase = 'recap';
  return next;
}

export function continueAfterRecap(state: GameState): GameState {
  if (state.phase !== 'recap') return state;
  if (state.mode === 'campaign' && state.day >= CAMPAIGN_DAYS) {
    const finished = cloneState(state);
    finished.phase = 'results';
    return finished;
  }
  const next = cloneState(state);
  next.day += 1;
  return beginDay(next);
}

export function campaignResults(state: GameState): CampaignResults {
  const adoptions = state.adoptions.length;
  const perfectAdoptions = state.adoptions.filter((adoption) => adoption.fit === 'perfect').length;
  const trust = state.trust;
  const goalAdoptions = BALANCE.goalAdoptions;
  const goalTrust = BALANCE.goalTrust;
  const metAdoptions = adoptions >= goalAdoptions;
  const metTrust = trust >= goalTrust;
  let paws: 1 | 2 | 3 = 1;
  if (adoptions >= BALANCE.twoPawAdoptions && trust >= BALANCE.twoPawTrust) paws = 2;
  if (metAdoptions && metTrust) paws = 3;
  return {
    paws,
    adoptions,
    perfectAdoptions,
    trust,
    goalAdoptions,
    goalTrust,
    metAdoptions,
    metTrust,
    totalFees: state.adoptions.reduce((sum, adoption) => sum + adoption.fee, 0),
  };
}
