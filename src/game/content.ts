import type {
  AnimalDef,
  CareAction,
  CareDef,
  NeedKey,
  TraitId,
  UpgradeDef,
  UpgradeId,
  VisitorDef,
} from './types';

export const CAMPAIGN_DAYS = 7;
export const TOTAL_CAMPAIGN_ANIMALS = 12;
export const TOTAL_CAMPAIGN_VISITORS = 14;

export const NEEDS: readonly NeedKey[] = ['belly', 'spirits', 'clean', 'health'];
export const CARE_ACTIONS: readonly CareAction[] = ['feed', 'play', 'clean', 'vet'];
export const TRAITS: readonly TraitId[] = [
  'gentle',
  'playful',
  'shy',
  'energetic',
  'independent',
  'cuddly',
  'calm',
  'chatty',
];

export const NEED_THRESHOLDS: Record<NeedKey, number> = {
  belly: 50,
  spirits: 60,
  clean: 50,
  health: 60,
};

export const BALANCE = {
  startCoins: 40,
  dailyGrant: 25,
  startTrust: 25,
  basePips: 7,
  baseCapacity: 2,
  extraCapacity: 1,
  maxTrust: 100,
  minTrust: 0,
  maxStat: 100,
  neglectThreshold: 25,
  neglectTrustPenalty: 5,
  neglectHealthPenalty: 15,
  overnight: {
    belly: 15,
    clean: 10,
    spirits: 5,
  },
  cozyOvernight: {
    belly: 15,
    clean: 5,
    spirits: 0,
  },
  baseFee: 25,
  perfectFeeBonus: 10,
  goodTrust: 4,
  perfectTrust: 6,
  nookExtraFee: 10,
  nookExtraTrust: 2,
  goalAdoptions: 9,
  goalTrust: 60,
  twoPawAdoptions: 6,
  twoPawTrust: 40,
} as const;

export const CARE_BASE: Record<CareAction, CareDef> = {
  feed: { action: 'feed', need: 'belly', icon: 'bowl', pips: 1, cost: 4, gain: 35 },
  play: { action: 'play', need: 'spirits', icon: 'ball', pips: 1, cost: 0, gain: 30 },
  clean: { action: 'clean', need: 'clean', icon: 'sparkle', pips: 1, cost: 0, gain: 35 },
  vet: { action: 'vet', need: 'health', icon: 'stethoscope', pips: 2, cost: 18, gain: 45 },
};

export const KIBBLE_FEED_COST = 2;
export const KIBBLE_FEED_GAIN = 45;
export const PLAY_YARD_GAIN = 40;

export const UPGRADE_IDS: readonly UpgradeId[] = [
  'extraKennel',
  'heartyKibble',
  'playYard',
  'cozyKennels',
  'matchmakerNook',
  'volunteer',
];

export const UPGRADES: readonly UpgradeDef[] = [
  { id: 'extraKennel', icon: 'home', price: 45, trustRequired: 0 },
  { id: 'heartyKibble', icon: 'kibble', price: 32, trustRequired: 0 },
  { id: 'playYard', icon: 'ball', price: 38, trustRequired: 0 },
  { id: 'cozyKennels', icon: 'bed', price: 34, trustRequired: 0 },
  { id: 'matchmakerNook', icon: 'heartHands', price: 55, trustRequired: 40 },
  { id: 'volunteer', icon: 'users', price: 60, trustRequired: 45 },
];

export const UPGRADE_BY_ID: Record<UpgradeId, UpgradeDef> = Object.fromEntries(
  UPGRADES.map((upgrade) => [upgrade.id, upgrade]),
) as Record<UpgradeId, UpgradeDef>;

// Arrival order matters: within a morning, pending animals are admitted in this order.
// All text that pets or visitors "say" lives in src/i18n, keyed by these IDs.
export const ANIMALS: readonly AnimalDef[] = [
  {
    id: 'biscuit',
    name: 'Biscuit',
    species: 'dog',
    traits: ['gentle', 'cuddly'],
    look: 0,
    baseStats: { belly: 38, spirits: 52, clean: 54, health: 68 },
    arrivalDay: 1,
  },
  {
    id: 'mochi',
    name: 'Mochi',
    species: 'cat',
    traits: ['gentle', 'shy'],
    look: 0,
    baseStats: { belly: 54, spirits: 45, clean: 44, health: 66 },
    arrivalDay: 1,
  },
  {
    id: 'pepper',
    name: 'Pepper',
    species: 'dog',
    traits: ['playful', 'energetic'],
    look: 1,
    baseStats: { belly: 44, spirits: 68, clean: 38, health: 56 },
    arrivalDay: 2,
  },
  {
    id: 'luna',
    name: 'Luna',
    species: 'cat',
    traits: ['independent', 'calm'],
    look: 1,
    baseStats: { belly: 46, spirits: 48, clean: 52, health: 53 },
    arrivalDay: 2,
  },
  {
    id: 'bijou',
    name: 'Bijou',
    species: 'cat',
    traits: ['cuddly', 'chatty'],
    look: 2,
    baseStats: { belly: 50, spirits: 38, clean: 46, health: 62 },
    arrivalDay: 3,
  },
  {
    id: 'marcel',
    name: 'Marcel',
    species: 'dog',
    traits: ['calm', 'cuddly'],
    look: 2,
    baseStats: { belly: 42, spirits: 54, clean: 55, health: 50 },
    arrivalDay: 3,
  },
  {
    id: 'nala',
    name: 'Nala',
    species: 'dog',
    traits: ['gentle', 'playful'],
    look: 3,
    baseStats: { belly: 47, spirits: 50, clean: 40, health: 58 },
    arrivalDay: 4,
  },
  {
    id: 'nougat',
    name: 'Nougat',
    species: 'cat',
    traits: ['playful', 'energetic'],
    look: 3,
    baseStats: { belly: 45, spirits: 65, clean: 37, health: 70 },
    arrivalDay: 4,
  },
  {
    id: 'pixel',
    name: 'Pixel',
    species: 'dog',
    traits: ['shy', 'calm'],
    look: 4,
    baseStats: { belly: 49, spirits: 36, clean: 46, health: 61 },
    arrivalDay: 5,
  },
  {
    id: 'zaza',
    name: 'Zaza',
    species: 'cat',
    traits: ['chatty', 'independent'],
    look: 4,
    baseStats: { belly: 52, spirits: 44, clean: 48, health: 55 },
    arrivalDay: 5,
  },
  {
    id: 'rusty',
    name: 'Rusty',
    species: 'dog',
    traits: ['playful', 'chatty'],
    look: 5,
    baseStats: { belly: 40, spirits: 58, clean: 35, health: 57 },
    arrivalDay: 6,
  },
  {
    id: 'charlie',
    name: 'Charlie',
    species: 'cat',
    traits: ['gentle', 'playful'],
    look: 5,
    baseStats: { belly: 51, spirits: 47, clean: 42, health: 64 },
    arrivalDay: 6,
  },
];

export const ANIMAL_BY_ID: Record<string, AnimalDef> = Object.fromEntries(
  ANIMALS.map((animal) => [animal.id, animal]),
);

export const VISITORS: readonly VisitorDef[] = [
  // Day 1
  {
    id: 'maya',
    name: 'Maya',
    avatar: 0,
    day: 1,
    species: 'cat',
    must: 'gentle',
    bonus: 'shy',
    avoid: 'energetic',
  },
  {
    id: 'tom',
    name: 'Tom',
    avatar: 1,
    day: 1,
    species: 'either',
    must: 'cuddly',
    bonus: 'gentle',
    avoid: 'energetic',
  },
  // Day 2
  {
    id: 'ines',
    name: 'Inès',
    avatar: 2,
    day: 2,
    species: 'either',
    must: 'calm',
    bonus: 'independent',
    avoid: 'energetic',
  },
  {
    id: 'sam',
    name: 'Sam',
    avatar: 3,
    day: 2,
    species: 'either',
    must: 'playful',
    bonus: 'energetic',
    avoid: 'shy',
  },
  // Day 3
  {
    id: 'nadia',
    name: 'Nadia',
    avatar: 4,
    day: 3,
    species: 'either',
    must: 'chatty',
    bonus: 'cuddly',
    avoid: 'independent',
  },
  {
    id: 'eli',
    name: 'Eli',
    avatar: 5,
    day: 3,
    species: 'either',
    must: 'calm',
    bonus: 'cuddly',
    avoid: 'energetic',
  },
  // Day 4
  {
    id: 'manon',
    name: 'Manon',
    avatar: 6,
    day: 4,
    species: 'cat',
    must: 'playful',
    bonus: 'energetic',
    avoid: 'shy',
  },
  {
    id: 'hugo',
    name: 'Hugo',
    avatar: 7,
    day: 4,
    species: 'either',
    must: 'gentle',
    bonus: 'playful',
    avoid: 'energetic',
  },
  // Day 5
  {
    id: 'jules',
    name: 'Jules',
    avatar: 8,
    day: 5,
    species: 'cat',
    must: 'independent',
    bonus: 'chatty',
    avoid: 'cuddly',
  },
  {
    id: 'rosie',
    name: 'Rosie',
    avatar: 9,
    day: 5,
    species: 'either',
    must: 'shy',
    bonus: 'calm',
    avoid: 'energetic',
  },
  // Day 6
  {
    id: 'paul',
    name: 'Paul',
    avatar: 10,
    day: 6,
    species: 'either',
    must: 'playful',
    bonus: 'chatty',
    avoid: 'independent',
  },
  {
    id: 'amelie',
    name: 'Amélie',
    avatar: 11,
    day: 6,
    species: 'either',
    must: 'calm',
    bonus: 'cuddly',
    avoid: 'shy',
  },
  // Day 7
  {
    id: 'noe',
    name: 'Noé',
    avatar: 12,
    day: 7,
    species: 'either',
    must: 'chatty',
    bonus: 'cuddly',
    avoid: 'energetic',
  },
  {
    id: 'clara',
    name: 'Clara',
    avatar: 13,
    day: 7,
    species: 'either',
    must: 'gentle',
    bonus: 'cuddly',
    avoid: 'independent',
  },
];

export const VISITOR_BY_ID: Record<string, VisitorDef> = Object.fromEntries(
  VISITORS.map((visitor) => [visitor.id, visitor]),
);

export const CAMPAIGN_VISITOR_COUNT_PER_DAY = 2;

// Endless mode pools. Names are proper nouns shared by both languages.
export const ENDLESS_ANIMAL_NAMES = [
  'Praline',
  'Sacha',
  'Filou',
  'Lutin',
  'Pomme',
  'Biscotte',
  'Gribouille',
  'Miette',
  'Roudoudou',
  'Suzette',
  'Ziggy',
  'Olive',
  'Taco',
  'Waffle',
  'Croissant',
  'Meringue',
  'Brioche',
  'Noodle',
  'Pickle',
  'Cannelle',
  'Pistache',
  'Pirouette',
  'Caramel',
  'Pilou',
] as const;

export const ENDLESS_VISITOR_NAMES = [
  'Léa',
  'Yanis',
  'Chloé',
  'Basile',
  'Anna',
  'Rémi',
  'Sofia',
  'Gaspard',
  'Lina',
  'Victor',
  'Emma',
  'Théo',
  'Zoé',
  'Arthur',
  'Jade',
  'Marius',
  'Alice',
  'Noah',
  'Iris',
  'Maël',
  'Lou',
  'Simone',
  'Axel',
  'Margaux',
] as const;

export const GENERATED_LOOK_COUNTS = { dog: 8, cat: 8 } as const;
export const GENERATED_VISITOR_AVATAR_COUNT = 14;
export const GENERATED_HOME_COUNT = 8;
export const GENERATED_QUOTE_COUNT = 8;
export const GENERATED_ENDLESS_NOTE_COUNT = 5;
export const LETTER_TEMPLATE_COUNT = 3;

export const ENDLESS_VISITOR_EITHER_CHANCE = 0.22;
export const ENDLESS_VISITOR_BONUS_CHANCE = 0.72;

export function visitorsForDay(day: number): VisitorDef[] {
  return VISITORS.filter((visitor) => visitor.day === day);
}

export function animalsForDay(day: number): AnimalDef[] {
  return ANIMALS.filter((animal) => animal.arrivalDay === day);
}
