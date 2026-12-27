import { describe, expect, it } from 'vitest';
import {
  ANIMALS,
  ANIMAL_BY_ID,
  BALANCE,
  CAMPAIGN_ANIMAL_POOL_SIZE,
  CAMPAIGN_DAYS,
  CAMPAIGN_VISITOR_POOL_SIZE,
  CLASSIC_ANIMAL_ORDER,
  CLASSIC_VISITOR_ORDER,
  GENERATED_LOOK_COUNTS,
  GENERATED_VISITOR_AVATAR_COUNT,
  TOTAL_CAMPAIGN_ANIMALS,
  TOTAL_CAMPAIGN_VISITORS,
  UPGRADES,
  VISITORS,
  VISITOR_BY_ID,
} from '../src/game/content';
import {
  buyUpgrade,
  campaignResults,
  careAvailability,
  confirmBriefing,
  continueAfterRecap,
  createCampaignState,
  createEndlessState,
  endDay,
  evaluateIntro,
  findAnimal,
  findVisitor,
  getCareConfig,
  getCapacity,
  getOvernightRates,
  getPipsMax,
  isReady,
  meetVisitor,
  performCare,
} from '../src/game/engine';
import type { CareAction, GameState } from '../src/game/types';
import { isValidGameState } from '../src/storage';

function must(condition: unknown, message = 'operation failed'): asserts condition {
  if (!condition) throw new Error(message);
}

function care(state: GameState, uid: string, action: CareAction): GameState {
  const result = performCare(state, uid, action);
  must(result.ok, `care ${uid}/${action} failed: ${result.ok ? '' : result.reason}`);
  return result.state;
}

describe('campaign setup', () => {
  it('opens Day 1 with two rescues, two visitors, a city grant, and seven pips', () => {
    const state = createCampaignState();
    expect(state.mode).toBe('campaign');
    expect(state.day).toBe(1);
    expect(state.phase).toBe('briefing');
    expect(state.coins).toBe(BALANCE.startCoins + BALANCE.dailyGrant);
    expect(state.grantToday).toBe(BALANCE.dailyGrant);
    expect(state.trust).toBe(BALANCE.startTrust);
    expect(state.pipsLeft).toBe(BALANCE.basePips);
    expect(state.animals.map((animal) => animal.uid)).toEqual(['biscuit', 'mochi']);
    expect(state.visitors.map((visitor) => visitor.uid)).toEqual(['v-maya', 'v-tom']);
    expect(state.arrivals).toHaveLength(CLASSIC_ANIMAL_ORDER.length - 2);
    expect(state.usedVisitorIds).toBeUndefined();
    expect(state.adoptions).toEqual([]);
    expect(isValidGameState(state)).toBe(true);
    expect(confirmBriefing(state).phase).toBe('play');
  });

  it('has a full, compatible content pool with distinct wishes', () => {
    for (const visitor of VISITORS) {
      expect(visitor.must).not.toBe(visitor.bonus);
      expect(visitor.must).not.toBe(visitor.avoid);
      expect(visitor.bonus).not.toBe(visitor.avoid);
    }
    expect(ANIMALS).toHaveLength(CAMPAIGN_ANIMAL_POOL_SIZE);
    expect(ANIMALS.filter((animal) => animal.species === 'dog')).toHaveLength(12);
    expect(ANIMALS.filter((animal) => animal.species === 'cat')).toHaveLength(12);
    expect(VISITORS).toHaveLength(CAMPAIGN_VISITOR_POOL_SIZE);
    expect(new Set(ANIMALS.map((animal) => animal.id)).size).toBe(ANIMALS.length);
    expect(new Set(VISITORS.map((visitor) => visitor.id)).size).toBe(VISITORS.length);
    expect(new Set(ANIMALS.map((animal) => animal.name)).size).toBe(ANIMALS.length);
    expect(new Set(VISITORS.map((visitor) => visitor.name)).size).toBe(VISITORS.length);
    for (const species of ['dog', 'cat'] as const) {
      expect(GENERATED_LOOK_COUNTS[species]).toBe(12);
      expect(ANIMALS.filter((animal) => animal.species === species).every((animal) => animal.look < GENERATED_LOOK_COUNTS[species])).toBe(true);
    }
    for (const visitor of VISITORS) {
      expect(visitor.avatar).toBeLessThan(GENERATED_VISITOR_AVATAR_COUNT);
    }
    for (const animal of ANIMALS) {
      const matches = VISITORS.filter(
        (visitor) =>
          (visitor.species === 'either' || visitor.species === animal.species) &&
          animal.traits.includes(visitor.must) &&
          !animal.traits.includes(visitor.avoid),
      );
      expect(matches.length, `${animal.id} needs enough compatible visitors`).toBeGreaterThanOrEqual(4);
    }
  });

  it('rolls a deterministic, balanced 12-animal roster from the expanded pool for a seed', () => {
    const same = createCampaignState(2026);
    const repeat = createCampaignState(2026);
    const other = createCampaignState(2027);
    expect(same).toEqual(repeat);
    expect(other).not.toEqual(same);
    expect(same.usedVisitorIds).toHaveLength(2);

    const selectedIds = [
      ...same.animals.map((animal) => animal.defId!),
      ...same.arrivals.map((pending) => pending.animalId),
    ];
    expect(selectedIds).toHaveLength(TOTAL_CAMPAIGN_ANIMALS);
    expect(new Set(selectedIds).size).toBe(TOTAL_CAMPAIGN_ANIMALS);
    const selectedTeams = selectedIds.map((id) => ANIMAL_BY_ID[id]);
    expect(selectedTeams.filter((animal) => animal.species === 'dog')).toHaveLength(6);
    expect(selectedTeams.filter((animal) => animal.species === 'cat')).toHaveLength(6);

    const dayCounts = new Map<number, number>([[1, same.animals.length]]);
    for (const pending of same.arrivals) {
      dayCounts.set(pending.availableDay, (dayCounts.get(pending.availableDay) ?? 0) + 1);
    }
    for (let day = 1; day <= 7; day += 1) {
      if (day <= 6) expect(dayCounts.get(day)).toBe(2);
      else expect(dayCounts.get(day) ?? 0).toBe(0);
    }
    expect(isValidGameState(same)).toBe(true);
  });

  it('picks fresh, compatible visitors from the pool across a rerolled campaign', () => {
    const signatures = new Set<string>();
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const state = createCampaignState(seed);
      const roster = [
        ...state.animals.map((animal) => animal.defId!),
        ...state.arrivals.map((pending) => pending.animalId),
      ]
        .sort()
        .join(',');
      signatures.add(`${roster}|${state.usedVisitorIds?.join(',')}`);
    }
    expect(signatures.size).toBeGreaterThan(5);

    let state = createCampaignState(2026);
    const seen = new Set<string>();
    for (let day = 1; day <= 7; day += 1) {
      state = confirmBriefing(state);
      expect(state.visitors).toHaveLength(2);
      if (day === 1) {
        for (const visitor of state.visitors) {
          expect(
            state.animals.some((animal) => evaluateIntro(state, visitor.uid, animal.uid)?.traitsOk),
          ).toBe(true);
        }
      }
      const avatars = state.visitors.map((visitor) => visitor.avatar);
      expect(new Set(avatars).size).toBe(2);
      for (const visitor of state.visitors) {
        expect(visitor.defId).not.toBeNull();
        expect(VISITOR_BY_ID[visitor.defId!]).toBeTruthy();
        expect(visitor.avatar).toBeGreaterThanOrEqual(0);
        expect(visitor.avatar).toBeLessThan(GENERATED_VISITOR_AVATAR_COUNT);
        expect(seen.has(visitor.defId!)).toBe(false);
        seen.add(visitor.defId!);
      }
      state = endDay(state);
      if (day < 7) state = continueAfterRecap(state);
    }
    expect(seen.size).toBe(TOTAL_CAMPAIGN_VISITORS);
    expect(CLASSIC_VISITOR_ORDER).toHaveLength(TOTAL_CAMPAIGN_VISITORS);
  });
});

describe('care actions', () => {
  it('feeds, plays, cleans, and vets with the expected costs and gains', () => {
    let state = confirmBriefing(createCampaignState());
    const original = structuredClone(state);

    state = care(state, 'biscuit', 'feed');
    expect(findAnimal(state, 'biscuit')?.stats.belly).toBe(73);
    expect(state.pipsLeft).toBe(6);
    expect(state.coins).toBe(61);
    expect(state.careSpentToday).toBe(4);
    expect(findAnimal(state, 'biscuit')?.careUsed).toEqual(['feed']);

    state = care(state, 'biscuit', 'play');
    expect(findAnimal(state, 'biscuit')?.stats.spirits).toBe(82);
    expect(state.pipsLeft).toBe(5);
    expect(state.coins).toBe(61);

    state = care(state, 'mochi', 'clean');
    expect(findAnimal(state, 'mochi')?.stats.clean).toBe(79);
    expect(state.pipsLeft).toBe(4);

    state = care(state, 'biscuit', 'vet');
    expect(findAnimal(state, 'biscuit')?.stats.health).toBe(100);
    expect(state.pipsLeft).toBe(2);
    expect(state.coins).toBe(43);

    // Pure engine: the original state is untouched.
    expect(original.coins).toBe(65);
    expect(findAnimal(original, 'biscuit')?.stats.belly).toBe(38);
  });

  it('allows each care action only once per animal per day', () => {
    let state = confirmBriefing(createCampaignState());
    state = care(state, 'biscuit', 'feed');
    const again = performCare(state, 'biscuit', 'feed');
    expect(again.ok).toBe(false);
    if (!again.ok) expect(again.reason).toBe('used');
    expect(careAvailability(state, findAnimal(state, 'biscuit')!, 'feed')).toBe('used');
    // Another animal can still be fed.
    const other = performCare(state, 'mochi', 'feed');
    expect(other.ok).toBe(true);
  });

  it('blocks care when pips, coins, or the stat cap would make it invalid', () => {
    let state = confirmBriefing(createCampaignState());
    state = { ...structuredClone(state), pipsLeft: 1 };
    const vet = performCare(state, 'biscuit', 'vet');
    expect(vet.ok).toBe(false);
    if (!vet.ok) expect(vet.reason).toBe('pips');

    state = { ...structuredClone(state), pipsLeft: 5, coins: 3 };
    const feed = performCare(state, 'biscuit', 'feed');
    expect(feed.ok).toBe(false);
    if (!feed.ok) expect(feed.reason).toBe('coins');

    state = { ...structuredClone(state), coins: 50 };
    const biscuit = findAnimal(state, 'biscuit')!;
    biscuit.stats.health = 100;
    const fullVet = performCare(state, 'biscuit', 'vet');
    expect(fullVet.ok).toBe(false);
    if (!fullVet.ok) expect(fullVet.reason).toBe('full');
  });

  it('clamps stats at 100 and reports the actual gain', () => {
    let state = confirmBriefing(createCampaignState());
    findAnimal(state, 'biscuit')!.stats.belly = 91;
    const result = performCare(state, 'biscuit', 'feed');
    must(result.ok);
    expect(result.gain).toBe(9);
    expect(result.statAfter).toBe(100);
  });

  it('marks an animal ready as soon as all four thresholds are met', () => {
    let state = confirmBriefing(createCampaignState());
    const mochi = findAnimal(state, 'mochi')!;
    expect(isReady(mochi)).toBe(false);
    state = care(state, 'mochi', 'play');
    expect(isReady(findAnimal(state, 'mochi')!)).toBe(false);
    const result = performCare(state, 'mochi', 'clean');
    must(result.ok);
    expect(result.newlyReady).toBe(true);
    expect(isReady(findAnimal(result.state, 'mochi')!)).toBe(true);
  });
});

describe('adoption matching', () => {
  it('evaluates a perfect match, a good match, and mismatches with transparent reasons', () => {
    let state = confirmBriefing(createCampaignState());
    state = care(state, 'biscuit', 'feed');
    state = care(state, 'biscuit', 'play');

    const perfect = evaluateIntro(state, 'v-tom', 'biscuit');
    must(perfect);
    expect(perfect.willAdopt).toBe(true);
    expect(perfect.fit).toBe('perfect');
    expect(perfect.fee).toBe(BALANCE.baseFee + BALANCE.perfectFeeBonus);
    expect(perfect.trustGain).toBe(BALANCE.perfectTrust);
    expect(perfect.blockers).toEqual([]);

    // Maya wants a cat: species mismatch, even though Biscuit is gentle.
    const wrongSpecies = evaluateIntro(state, 'v-maya', 'biscuit');
    must(wrongSpecies);
    expect(wrongSpecies.speciesOk).toBe(false);
    expect(wrongSpecies.mustOk).toBe(true);
    expect(wrongSpecies.traitsOk).toBe(false);
    expect(wrongSpecies.willAdopt).toBe(false);
    expect(wrongSpecies.blockers).toContain('species');

    // Tom with Mochi: Mochi is not cuddly, so it fails the must-have.
    const wrongTrait = evaluateIntro(state, 'v-tom', 'mochi');
    must(wrongTrait);
    expect(wrongTrait.mustOk).toBe(false);
    expect(wrongTrait.traitsOk).toBe(false);
    expect(wrongTrait.blockers).toContain('must');

    // Tom with a ready Marcel: calm + cuddly matches the must-have but not gentle → a good match.
    state.animals.push({
      uid: 'marcel',
      defId: 'marcel',
      name: 'Marcel',
      species: 'dog',
      traits: ['calm', 'cuddly'],
      look: 2,
      stats: { belly: 80, spirits: 80, clean: 80, health: 80 },
      careUsed: [],
    });
    const good = evaluateIntro(state, 'v-tom', 'marcel');
    must(good);
    expect(good.willAdopt).toBe(true);
    expect(good.fit).toBe('good');
    expect(good.fee).toBe(BALANCE.baseFee);
    expect(good.trustGain).toBe(BALANCE.goodTrust);
  });

  it('blocks adoption until the visitor requirements and readiness are both met', () => {
    const state = confirmBriefing(createCampaignState());
    // Mochi passes Maya's traits but is not ready yet (Spirits 45, Cleanliness 44).
    const notReady = evaluateIntro(state, 'v-maya', 'mochi');
    must(notReady);
    expect(notReady.traitsOk).toBe(true);
    expect(notReady.ready).toBe(false);
    expect(notReady.willAdopt).toBe(false);
    expect(notReady.blockers).toContain('not_ready');

    const attempt = meetVisitor(state, 'v-maya', 'mochi');
    expect(attempt.ok).toBe(false);
    if (!attempt.ok) expect(attempt.reason).toBe('declined');
  });

  it('completes a perfect adoption, updates funds and trust, and records the match', () => {
    let state = confirmBriefing(createCampaignState());
    state = care(state, 'biscuit', 'feed');
    state = care(state, 'biscuit', 'play');
    const before = state;
    const result = meetVisitor(state, 'v-tom', 'biscuit');
    must(result.ok);

    expect(result.evaluation.fit).toBe('perfect');
    expect(result.state.coins).toBe(before.coins + 35);
    expect(result.state.trust).toBe(before.trust + 6);
    expect(result.state.pipsLeft).toBe(before.pipsLeft - 1);
    expect(result.state.adoptionFeesToday).toBe(35);
    expect(result.state.animals.map((animal) => animal.uid)).toEqual(['mochi']);
    expect(result.state.visitors.map((visitor) => visitor.uid)).toEqual(['v-maya']);
    expect(result.state.adoptions).toHaveLength(1);
    expect(result.adoption).toMatchObject({
      day: 1,
      animalUid: 'biscuit',
      animalName: 'Biscuit',
      animalSpecies: 'dog',
      animalTraits: ['gentle', 'cuddly'],
      visitorName: 'Tom',
      fit: 'perfect',
      fee: 35,
      trustGain: 6,
      letterTemplate: 0,
      animalLook: 0,
    });
    // The visitor and animal are gone, so the same meeting is now invalid.
    const again = meetVisitor(result.state, 'v-tom', 'biscuit');
    expect(again.ok).toBe(false);
  });

  it('charges one pip for a declined introduction and keeps both parties available', () => {
    const state = confirmBriefing(createCampaignState());
    const beforeCoins = state.coins;
    const beforeTrust = state.trust;
    const result = meetVisitor(state, 'v-maya', 'mochi');
    expect(result.ok).toBe(false);
    must(!result.ok && result.reason === 'declined');
    expect(result.state.pipsLeft).toBe(state.pipsLeft - 1);
    expect(result.state.coins).toBe(beforeCoins);
    expect(result.state.trust).toBe(beforeTrust);
    expect(findVisitor(result.state, 'v-maya')).toBeTruthy();
    expect(findAnimal(result.state, 'mochi')).toBeTruthy();
    expect(result.evaluation.blockers).toContain('not_ready');
  });

  it('refuses to spend a pip that is not available', () => {
    let state = confirmBriefing(createCampaignState());
    state = { ...structuredClone(state), pipsLeft: 0 };
    const result = meetVisitor(state, 'v-maya', 'mochi');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe('no_pips');
    expect(state.pipsLeft).toBe(0);
  });

  it('returns good-match fees and trust correctly, including matchmaker nook bonuses', () => {
    const state = confirmBriefing(createCampaignState());
    state.animals.push({
      uid: 'marcel',
      defId: 'marcel',
      name: 'Marcel',
      species: 'dog',
      traits: ['calm', 'cuddly'],
      look: 2,
      stats: { belly: 80, spirits: 80, clean: 80, health: 80 },
      careUsed: [],
    });
    const good = meetVisitor(state, 'v-tom', 'marcel');
    must(good.ok);
    expect(good.adoption.fit).toBe('good');
    expect(good.adoption.fee).toBe(25);
    expect(good.adoption.trustGain).toBe(4);

    let nook = confirmBriefing(createCampaignState());
    nook.trust = 60;
    nook.coins = 100;
    const bought = buyUpgrade(nook, 'matchmakerNook');
    must(bought.ok);
    nook = bought.state;
    nook.animals.push({
      uid: 'honey',
      defId: null,
      name: 'Honey',
      species: 'dog',
      traits: ['gentle', 'cuddly'],
      look: 0,
      stats: { belly: 80, spirits: 80, clean: 80, health: 80 },
      careUsed: [],
    });
    const boosted = meetVisitor(nook, 'v-tom', 'honey');
    must(boosted.ok);
    expect(boosted.adoption.fit).toBe('perfect');
    expect(boosted.adoption.fee).toBe(45);
    expect(boosted.adoption.trustGain).toBe(8);
  });
});

describe('shop upgrades', () => {
  it('sells each upgrade once, with trust gates and coin checks', () => {
    let state = confirmBriefing(createCampaignState());
    state.coins = 200;
    const locked = buyUpgrade(state, 'matchmakerNook');
    expect(locked.ok).toBe(false);
    if (!locked.ok) expect(locked.reason).toBe('trust');

    state.trust = 50;
    const bought = buyUpgrade(state, 'matchmakerNook');
    must(bought.ok);
    expect(bought.state.coins).toBe(145);
    expect(bought.state.upgrades).toContain('matchmakerNook');
    const again = buyUpgrade(bought.state, 'matchmakerNook');
    expect(again.ok).toBe(false);
    if (!again.ok) expect(again.reason).toBe('owned');

    state = { ...structuredClone(state), trust: 50, coins: 5 };
    state.upgrades = [];
    const broke = buyUpgrade(state, 'extraKennel');
    expect(broke.ok).toBe(false);
    if (!broke.ok) expect(broke.reason).toBe('coins');

    const unknown = buyUpgrade(state, 'not-a-real-upgrade' as never);
    expect(unknown.ok).toBe(false);
    if (!unknown.ok) expect(unknown.reason).toBe('invalid');

    const inBriefing = createCampaignState();
    const wrongPhase = buyUpgrade(inBriefing, 'extraKennel');
    expect(wrongPhase.ok).toBe(false);
    if (!wrongPhase.ok) expect(wrongPhase.reason).toBe('phase');
  });

  it('applies heartier kibble and play yard effects to care', () => {
    const base = confirmBriefing(createCampaignState());
    expect(getCareConfig(base, 'feed')).toMatchObject({ cost: 4, gain: 35 });
    expect(getCareConfig(base, 'play')).toMatchObject({ gain: 30 });

    const upgraded: GameState = {
      ...structuredClone(base),
      upgrades: ['heartyKibble', 'playYard'],
      coins: 100,
    };
    expect(getCareConfig(upgraded, 'feed')).toMatchObject({ cost: 2, gain: 45 });
    expect(getCareConfig(upgraded, 'play')).toMatchObject({ gain: 40 });

    let state = care(upgraded, 'biscuit', 'feed');
    expect(findAnimal(state, 'biscuit')?.stats.belly).toBe(83);
    expect(state.coins).toBe(98);
    state = care(state, 'mochi', 'play');
    expect(findAnimal(state, 'mochi')?.stats.spirits).toBe(85);
  });

  it('extra kennel raises capacity and fills the new space on the next morning', () => {
    let state = confirmBriefing(createCampaignState());
    state.coins = 200;
    const bought = buyUpgrade(state, 'extraKennel');
    must(bought.ok);
    state = bought.state;
    expect(getCapacity(state)).toBe(3);
    expect(state.animals).toHaveLength(2);

    state = continueAfterRecap(endDay(state));
    expect(state.day).toBe(2);
    expect(state.animals.map((animal) => animal.uid)).toEqual(['biscuit', 'mochi', 'pepper']);
    expect(isValidGameState(state)).toBe(true);
  });

  it('volunteer grants one extra pip right away and every morning after', () => {
    let state = confirmBriefing(createCampaignState());
    state.coins = 200;
    state.trust = 45;
    state = care(state, 'biscuit', 'play');
    expect(state.pipsLeft).toBe(6);
    const bought = buyUpgrade(state, 'volunteer');
    must(bought.ok);
    state = bought.state;
    expect(state.pipsLeft).toBe(7);
    expect(getPipsMax(state)).toBe(8);
    expect(state.upgrades).toContain('volunteer');

    state = continueAfterRecap(endDay(state));
    expect(state.pipsLeft).toBe(8);
    expect(getPipsMax(state)).toBe(8);
  });

  it('cozy kennels softens overnight decay', () => {
    const base = confirmBriefing(createCampaignState());
    expect(getOvernightRates(base)).toMatchObject({ belly: 15, clean: 10, spirits: 5 });
    const cozy = { ...structuredClone(base), upgrades: ['cozyKennels' as const] };
    expect(getOvernightRates(cozy)).toMatchObject({ belly: 15, clean: 5, spirits: 0 });
  });

  it('ships six upgrades with the advertised prices and gates', () => {
    expect(UPGRADES).toHaveLength(6);
    expect(UPGRADES.find((upgrade) => upgrade.id === 'extraKennel')?.price).toBe(45);
    expect(UPGRADES.find((upgrade) => upgrade.id === 'matchmakerNook')?.trustRequired).toBe(40);
    expect(UPGRADES.find((upgrade) => upgrade.id === 'volunteer')?.trustRequired).toBe(45);
  });
});

describe('overnight and recap', () => {
  it('applies light overnight decay and produces a complete summary', () => {
    let state = confirmBriefing(createCampaignState());
    state = care(state, 'biscuit', 'feed'); // belly 73, spirits 52, clean 54, health 68
    const overnightResult = endDay(state);
    expect(overnightResult.phase).toBe('recap');
    expect(overnightResult.daySummary).not.toBeNull();
    const biscuit = findAnimal(overnightResult, 'biscuit')!;
    expect(biscuit.stats).toEqual({ belly: 58, spirits: 47, clean: 44, health: 68 });
    expect(biscuit.careUsed).toEqual([]);
    expect(overnightResult.trust).toBe(25);
    expect(overnightResult.pipsLeft).toBe(0);
    expect(overnightResult.visitors).toEqual([]);

    const summary = overnightResult.daySummary!;
    expect(summary.day).toBe(1);
    expect(summary.grant).toBe(25);
    expect(summary.careSpent).toBe(4);
    expect(summary.adoptionFees).toBe(0);
    expect(summary.adoptions).toEqual([]);
    expect(summary.visitorsUnmatched).toBe(2);
    expect(summary.overnight.find((entry) => entry.uid === 'biscuit')).toMatchObject({
      neglected: false,
      healthLoss: 0,
      before: { belly: 73, spirits: 52, clean: 54, health: 68 },
      after: { belly: 58, spirits: 47, clean: 44, health: 68 },
    });
    expect(isValidGameState(overnightResult)).toBe(true);
  });

  it('penalizes neglect when Belly or Cleanliness ends the day under 25', () => {
    const state = confirmBriefing(createCampaignState());
    const biscuit = findAnimal(state, 'biscuit')!;
    biscuit.stats = { belly: 20, spirits: 60, clean: 40, health: 100 };
    const mochi = findAnimal(state, 'mochi')!;
    mochi.stats = { belly: 30, spirits: 60, clean: 30, health: 60 };
    state.trust = 50;
    state.dayStartTrust = 50;

    const recap = endDay(state);
    expect(findAnimal(recap, 'biscuit')!.stats).toEqual({ belly: 5, spirits: 55, clean: 30, health: 85 });
    // Mochi was not neglected at the end-of-day check: 30/30 are both above 25.
    expect(findAnimal(recap, 'mochi')!.stats).toEqual({ belly: 15, spirits: 55, clean: 20, health: 60 });
    expect(recap.trust).toBe(45);
    expect(recap.daySummary!.trustStart).toBe(50);
    expect(recap.daySummary!.trustEnd).toBe(45);
    const entry = recap.daySummary!.overnight.find((item) => item.uid === 'biscuit')!;
    expect(entry.neglected).toBe(true);
    expect(entry.healthLoss).toBe(15);
    expect(recap.daySummary!.overnight.find((item) => item.uid === 'mochi')!.neglected).toBe(false);
  });

  it('uses cozy kennel rates when installed, even for neglected animals', () => {
    const state = confirmBriefing(createCampaignState());
    state.upgrades = ['cozyKennels'];
    const biscuit = findAnimal(state, 'biscuit')!;
    biscuit.stats = { belly: 20, spirits: 50, clean: 40, health: 70 };
    const recap = endDay(state);
    expect(findAnimal(recap, 'biscuit')!.stats).toEqual({ belly: 5, spirits: 50, clean: 35, health: 55 });
    expect(recap.trust).toBe(20);
  });

  it('starts the next morning with a fresh grant, full pips, cleared care, and new visitors', () => {
    let state = confirmBriefing(createCampaignState());
    state = care(state, 'biscuit', 'feed');
    const coinsBefore = state.coins;
    state = endDay(state);
    const next = continueAfterRecap(state);
    expect(next.day).toBe(2);
    expect(next.phase).toBe('briefing');
    expect(next.grantToday).toBe(25);
    expect(next.coins).toBe(coinsBefore + 25);
    expect(next.pipsLeft).toBe(7);
    expect(next.daySummary).toBeNull();
    for (const animal of next.animals) expect(animal.careUsed).toEqual([]);
    expect(next.visitors.map((visitor) => visitor.uid)).toEqual(['v-ines', 'v-sam']);
    expect(next.animals.map((animal) => animal.uid)).toEqual(['biscuit', 'mochi']);
    expect(isValidGameState(next)).toBe(true);
  });

  it('ignores endDay outside play and advance outside recap', () => {
    const briefing = createCampaignState();
    expect(endDay(briefing)).toBe(briefing);
    expect(continueAfterRecap(briefing)).toBe(briefing);
  });

  it('retires visitors at day end without penalty, and delayed arrivals wait for space', () => {
    let state = confirmBriefing(createCampaignState());
    state = endDay(state);
    expect(state.trust).toBe(25);
    expect(state.daySummary!.visitorsUnmatched).toBe(2);
    let next = continueAfterRecap(state);
    // Both kennels are still occupied, so no new animal arrives on Day 2.
    expect(next.day).toBe(2);
    expect(next.animals.map((animal) => animal.uid)).toEqual(['biscuit', 'mochi']);
    expect(next.arrivals.find((pending) => pending.animalId === 'pepper')).toBeTruthy();
    expect(next.dayArrivals).toEqual([]);
  });
});

describe('campaign scoring', () => {
  function withAdoptions(state: GameState, count: number, trust: number): GameState {
    const copy = structuredClone(state);
    copy.trust = trust;
    copy.adoptions = Array.from({ length: count }, (_, index) => ({
      day: Math.min(7, 1 + Math.floor(index / 2)),
      animalUid: `a-${index}`,
      animalDefId: null,
      animalName: 'Test',
      animalSpecies: 'dog',
      animalTraits: ['gentle', 'playful'],
      animalLook: 0,
      visitorName: 'Friend',
      visitorDefId: null,
      visitorAvatar: 0,
      fit: index % 2 === 0 ? 'perfect' : 'good',
      fee: index % 2 === 0 ? 35 : 25,
      trustGain: index % 2 === 0 ? 6 : 4,
      letterTemplate: index % 3,
    }));
    copy.day = 7;
    copy.phase = 'results';
    return copy;
  }

  it('awards three paws only when both 9 adoptions and 60 trust are reached', () => {
    const base = createCampaignState();
    expect(campaignResults(withAdoptions(base, 9, 60)).paws).toBe(3);
    expect(campaignResults(withAdoptions(base, 12, 90)).paws).toBe(3);
    expect(campaignResults(withAdoptions(base, 9, 59)).paws).toBe(2);
    expect(campaignResults(withAdoptions(base, 8, 80)).paws).toBe(2);
    expect(campaignResults(withAdoptions(base, 6, 40)).paws).toBe(2);
    expect(campaignResults(withAdoptions(base, 5, 80)).paws).toBe(1);
    expect(campaignResults(withAdoptions(base, 6, 39)).paws).toBe(1);
    const result = campaignResults(withAdoptions(base, 9, 60));
    expect(result.metAdoptions).toBe(true);
    expect(result.metTrust).toBe(true);
    expect(result.goalAdoptions).toBe(9);
    expect(result.goalTrust).toBe(60);
    expect(result.goalAdoptions).toBe(BALANCE.goalAdoptions);
    expect(result.goalTrust).toBe(BALANCE.goalTrust);
  });

  it('finishes only after the Day 7 recap, not earlier', () => {
    let state = confirmBriefing(createCampaignState());
    state = endDay(state);
    for (let day = 1; day < CAMPAIGN_DAYS; day += 1) {
      expect(state.phase).toBe('recap');
      state = continueAfterRecap(state);
      expect(state.day).toBe(day + 1);
      expect(state.phase).toBe('briefing');
      state = endDay(confirmBriefing(state));
    }
    expect(state.day).toBe(7);
    expect(state.phase).toBe('recap');
    const finished = continueAfterRecap(state);
    expect(finished.phase).toBe('results');
    expect(finished.day).toBe(7);
    expect(isValidGameState(finished)).toBe(true);
  });
});

describe('endless mode', () => {
  it('generates deterministic, valid days from a seed', () => {
    const a = createEndlessState({ seed: 12345 });
    const b = createEndlessState({ seed: 12345 });
    const c = createEndlessState({ seed: 54321 });
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
    expect(a.mode).toBe('endless');
    expect(a.day).toBe(1);
    expect(a.phase).toBe('briefing');
    expect(a.animals).toHaveLength(2);
    expect(a.visitors).toHaveLength(2);
    expect(a.animals.every((animal) => animal.defId === null && animal.uid.startsWith('ga-'))).toBe(true);
    expect(a.visitors.every((visitor) => visitor.defId === null && visitor.uid.startsWith('gv-'))).toBe(true);
    expect(isValidGameState(a)).toBe(true);
  });

  it('every generated visitor has a compatible animal in the shelter', () => {
    for (const seed of [1, 7, 42, 999, 2026]) {
      const state = confirmBriefing(createEndlessState({ seed }));
      for (const visitor of state.visitors) {
        const compatible = state.animals.some((animal) => {
          const evaluation = evaluateIntro(state, visitor.uid, animal.uid);
          return evaluation?.traitsOk === true;
        });
        expect(compatible, `seed ${seed}, visitor ${visitor.uid}`).toBe(true);
        expect(visitor.must).not.toBe(visitor.bonus);
        expect(visitor.avoid).not.toBe(visitor.must);
        expect(visitor.avoid).not.toBe(visitor.bonus);
        expect(visitor.homeIndex).toBeGreaterThanOrEqual(0);
        expect(visitor.homeIndex).toBeLessThan(8);
        expect(visitor.quoteIndex).toBeGreaterThanOrEqual(0);
        expect(visitor.quoteIndex).toBeLessThan(8);
      }
    }
  });

  it('can be played for ten days without running out of animals, visitors, or matches', () => {
    let state = confirmBriefing(createEndlessState({ seed: 20261226 }));
    let totalAdoptions = 0;
    for (let day = 1; day <= 10; day += 1) {
      expect(state.day).toBe(day);
      expect(state.animals.length).toBe(getCapacity(state));
      expect(state.visitors.length).toBe(2);
      // Find a visitor + compatible animal that can be made ready today, then adopt.
      let adoptedToday = false;
      for (const visitor of state.visitors) {
        for (const candidate of state.animals) {
          const evaluation = evaluateIntro(state, visitor.uid, candidate.uid);
          if (!evaluation?.traitsOk) continue;
          const needed: CareAction[] = [];
          let impossible = false;
          for (const need of ['belly', 'spirits', 'clean', 'health'] as const) {
            const threshold = need === 'spirits' || need === 'health' ? 60 : 50;
            if (candidate.stats[need] < threshold) {
              const action = ({ belly: 'feed', spirits: 'play', clean: 'clean', health: 'vet' } as const)[need];
              if (candidate.careUsed.includes(action)) {
                impossible = true;
                break;
              }
              needed.push(action);
            }
          }
          if (impossible || needed.length === 0) continue;
          // Try the plan on a copy first: a degraded leftover animal may be impossible to
          // finish in a single day because each care action is limited to once per day.
          let plan = structuredClone(state);
          let feasible = true;
          for (const action of needed) {
            const cared = performCare(plan, candidate.uid, action);
            if (!cared.ok) {
              feasible = false;
              break;
            }
            plan = cared.state;
          }
          if (!feasible) continue;
          const afterCare = evaluateIntro(plan, visitor.uid, candidate.uid);
          if (!afterCare?.willAdopt) continue;
          const met = meetVisitor(plan, visitor.uid, candidate.uid);
          must(met.ok, `endless adoption failed: ${met.ok ? '' : met.reason}`);
          state = met.state;
          totalAdoptions += 1;
          adoptedToday = true;
          break;
        }
        if (adoptedToday) break;
      }
      expect(adoptedToday, `day ${day} should allow an adoption`).toBe(true);
      expect(state.trust).toBeGreaterThanOrEqual(BALANCE.startTrust);
      expect(state.adoptions.length).toBe(totalAdoptions);
      state = endDay(state);
      expect(isValidGameState(state)).toBe(true);
      state = confirmBriefing(continueAfterRecap(state));
    }
    expect(totalAdoptions).toBe(10);
    expect(state.adoptions).toHaveLength(10);
    expect(state.day).toBe(11);
  });

  it('shuffles endless names by seed instead of always opening with the same cast', () => {
    const openings = new Set<string>();
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const state = createEndlessState({ seed });
      openings.add(
        `${state.animals.map((animal) => animal.name).join('|')} / ${state.visitors
          .map((visitor) => visitor.name)
          .join('|')}`,
      );
    }
    expect(openings.size).toBeGreaterThan(4);

    let state = createEndlessState({ seed: 99 });
    const names = new Set<string>();
    for (let day = 1; day <= 12; day += 1) {
      state = confirmBriefing(state);
      for (const animal of state.animals) names.add(animal.name);
      state = { ...state, animals: [] };
      state = endDay(state);
      if (day < 12) state = continueAfterRecap(state);
    }
    expect(state.day).toBe(12);
    expect(names.size).toBe(24);
  });

  it('carries upgrades, trust, and funds over from a campaign', () => {
    const state = createEndlessState({
      seed: 77,
      carry: { upgrades: ['extraKennel', 'cozyKennels', 'playYard'], coins: 99, trust: 70 },
    });
    expect(state.coins).toBe(99 + 25);
    expect(state.trust).toBe(70);
    expect(state.upgrades).toEqual(['extraKennel', 'cozyKennels', 'playYard']);
    expect(getCapacity(state)).toBe(3);
    expect(state.animals).toHaveLength(3);
    expect(isValidGameState(state)).toBe(true);
  });
});
