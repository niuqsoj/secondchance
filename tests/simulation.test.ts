import { describe, expect, it } from 'vitest';
import { BALANCE } from '../src/game/content';
import {
  buyUpgrade,
  campaignResults,
  confirmBriefing,
  continueAfterRecap,
  createCampaignState,
  endDay,
  evaluateIntro,
  findAnimal,
  meetVisitor,
  performCare,
} from '../src/game/engine';
import type { CareAction, GameState } from '../src/game/types';
import { isValidGameState } from '../src/storage';

function care(state: GameState, uid: string, action: CareAction): GameState {
  const result = performCare(state, uid, action);
  if (!result.ok) {
    const animal = findAnimal(state, uid);
    throw new Error(
      `Expected ${uid} to receive ${action}, got ${result.reason}. Stats: ${JSON.stringify(animal?.stats)}, careUsed: ${JSON.stringify(animal?.careUsed)}, pips: ${state.pipsLeft}, coins: ${state.coins}`,
    );
  }
  return result.state;
}

function adopt(state: GameState, visitorId: string, animalUid: string): GameState {
  const result = meetVisitor(state, `v-${visitorId}`, animalUid);
  if (!result.ok) {
    const detail = result.reason === 'declined' ? JSON.stringify(result.evaluation.blockers) : result.reason;
    throw new Error(`Expected ${animalUid} to be adopted by ${visitorId}, got ${detail}`);
  }
  return result.state;
}

function buy(state: GameState, id: Parameters<typeof buyUpgrade>[1]): GameState {
  const result = buyUpgrade(state, id);
  if (!result.ok) throw new Error(`Could not buy ${id}: ${result.reason}`);
  return result.state;
}

describe('campaign balance', () => {
  it('a sensible care-and-match plan reaches the 3-paw goal by Day 6', () => {
    let state = createCampaignState();

    // Day 1 — meet Biscuit and Mochi, match them with Tom and Maya.
    state = confirmBriefing(state);
    state = care(state, 'biscuit', 'feed');
    state = care(state, 'biscuit', 'play');
    state = care(state, 'mochi', 'play');
    state = care(state, 'mochi', 'clean');
    state = adopt(state, 'tom', 'biscuit');
    state = adopt(state, 'maya', 'mochi');
    expect(state.adoptions).toHaveLength(2);
    expect(state.trust).toBe(37);
    expect(isValidGameState(state)).toBe(true);
    state = continueAfterRecap(endDay(state));
    expect(state.day).toBe(2);

    // Day 2 — invest in an extra kennel, adopt Pepper, and prepare Luna.
    state = confirmBriefing(state);
    state = buy(state, 'extraKennel');
    state = care(state, 'pepper', 'feed');
    state = care(state, 'pepper', 'clean');
    state = care(state, 'pepper', 'vet');
    state = care(state, 'luna', 'feed');
    state = care(state, 'luna', 'play');
    state = adopt(state, 'sam', 'pepper');
    expect(state.adoptions).toHaveLength(3);
    expect(state.pipsLeft).toBe(0);
    state = continueAfterRecap(endDay(state));
    expect(state.day).toBe(3);
    expect(state.animals.map((animal) => animal.uid)).toEqual(['luna', 'bijou', 'marcel']);

    // Day 3 — finish Luna with Eli, match Bijou with Nadia.
    state = confirmBriefing(state);
    state = care(state, 'luna', 'clean');
    state = care(state, 'luna', 'vet');
    state = adopt(state, 'eli', 'luna');
    state = care(state, 'bijou', 'play');
    state = care(state, 'bijou', 'clean');
    state = adopt(state, 'nadia', 'bijou');
    expect(state.adoptions).toHaveLength(5);
    expect(state.trust).toBe(53);
    expect(state.pipsLeft).toBe(0);
    state = continueAfterRecap(endDay(state));
    expect(state.day).toBe(4);
    expect(state.animals.map((animal) => animal.uid)).toEqual(['marcel', 'nala', 'nougat']);

    // Day 4 — adopt Nougat with Manon, prepare Nala and keep Marcel comfortable.
    state = confirmBriefing(state);
    state = care(state, 'nougat', 'feed');
    state = care(state, 'nougat', 'clean');
    state = adopt(state, 'manon', 'nougat');
    state = care(state, 'nala', 'feed');
    state = care(state, 'nala', 'play');
    state = care(state, 'nala', 'clean');
    state = care(state, 'marcel', 'play');
    expect(state.adoptions).toHaveLength(6);
    expect(state.trust).toBe(59);
    expect(state.pipsLeft).toBe(0);
    state = continueAfterRecap(endDay(state));
    expect(state.day).toBe(5);
    expect(state.animals.map((animal) => animal.uid)).toEqual(['marcel', 'nala', 'pixel']);

    // Day 5 — adopt Pixel with Rosie, finish Nala's vet check, feed Marcel.
    state = confirmBriefing(state);
    state = care(state, 'pixel', 'feed');
    state = care(state, 'pixel', 'play');
    state = care(state, 'pixel', 'clean');
    state = adopt(state, 'rosie', 'pixel');
    state = care(state, 'nala', 'vet');
    state = care(state, 'marcel', 'feed');
    expect(state.adoptions).toHaveLength(7);
    expect(state.trust).toBe(65);
    expect(state.pipsLeft).toBe(0);
    state = continueAfterRecap(endDay(state));
    expect(state.day).toBe(6);
    expect(state.animals.map((animal) => animal.uid)).toEqual(['marcel', 'nala', 'zaza']);

    // Day 6 — adopt BOTH Marcel (with Amélie) and Nala (with Paul) to reach the goal.
    state = confirmBriefing(state);
    state = care(state, 'marcel', 'feed');
    state = care(state, 'marcel', 'clean');
    state = care(state, 'marcel', 'vet');
    state = adopt(state, 'amelie', 'marcel');
    state = adopt(state, 'paul', 'nala');
    expect(state.adoptions).toHaveLength(9);
    expect(state.trust).toBe(75);
    expect(state.phase).toBe('play');
    state = endDay(state);
    expect(state.phase).toBe('recap');
    state = continueAfterRecap(state);
    expect(state.day).toBe(7);
    expect(state.phase).toBe('briefing');
    expect(state.animals.map((animal) => animal.uid)).toEqual(['zaza', 'rusty', 'charlie']);

    // Day 7 — the goal is already secured; finish the day without neglect.
    state = confirmBriefing(state);
    state = endDay(state);
    expect(state.trust).toBe(75);
    state = continueAfterRecap(state);
    expect(state.phase).toBe('results');
    expect(isValidGameState(state)).toBe(true);

    const results = campaignResults(state);
    expect(results.paws).toBe(3);
    expect(results.adoptions).toBe(9);
    expect(results.trust).toBe(75);
    expect(results.perfectAdoptions).toBe(7);
    expect(results.metAdoptions).toBe(true);
    expect(results.metTrust).toBe(true);
    expect(results.goalAdoptions).toBe(BALANCE.goalAdoptions);
    expect(results.goalTrust).toBe(BALANCE.goalTrust);
  });

  it('a player who never acts gets no adoptions and a one-paw result', () => {
    let state = createCampaignState();
    for (let day = 1; day <= 7; day += 1) {
      expect(state.day).toBe(day);
      state = confirmBriefing(state);
      state = endDay(state);
      expect(state.adoptions).toHaveLength(0);
      if (day < 7) {
        state = continueAfterRecap(state);
      }
    }
    state = continueAfterRecap(state);
    expect(state.phase).toBe('results');
    expect(state.adoptions).toHaveLength(0);
    // Neglect lowers trust, but it never goes below zero and the game still finishes cleanly.
    expect(state.trust).toBeGreaterThanOrEqual(0);
    expect(state.trust).toBeLessThan(BALANCE.startTrust);
    const results = campaignResults(state);
    expect(results.paws).toBe(1);
    expect(results.metAdoptions).toBe(false);
    expect(results.metTrust).toBe(false);
    expect(isValidGameState(state)).toBe(true);
  });

  it('the daily grant still gives a path back when the shelter has zero coins', () => {
    let state = confirmBriefing(createCampaignState());
    state.coins = 0;
    // Free care actions remain available; paid care is blocked until the next grant.
    expect(performCare(state, 'biscuit', 'feed').ok).toBe(false);
    state = care(state, 'biscuit', 'play');
    state = endDay(state);
    state = continueAfterRecap(state);
    expect(state.coins).toBe(BALANCE.dailyGrant);
    state = confirmBriefing(state);
    expect(performCare(state, 'biscuit', 'feed').ok).toBe(true);
  });

  it('rerolled campaigns remain winnable with sensible play across seeds', () => {
    for (const seed of [1, 2, 3, 4, 5, 7, 11, 42, 99, 123, 999, 2026]) {
      const finished = playRerolledCampaign(seed);
      const results = campaignResults(finished);
      expect(results.paws, `seed ${seed}: ${results.adoptions} adoptions, ${results.trust} trust`).toBe(3);
    }
  });
});

const NEED_ACTION: Record<string, CareAction> = {
  belly: 'feed',
  spirits: 'play',
  clean: 'clean',
  health: 'vet',
};
const NEED_THRESHOLD: Record<string, number> = { belly: 50, spirits: 60, clean: 50, health: 60 };
const CARE_PIP_COST: Record<CareAction, number> = { feed: 1, play: 1, clean: 1, vet: 2 };
const CARE_COIN_COST: Record<CareAction, number> = { feed: 4, play: 0, clean: 0, vet: 18 };

function requiredCare(state: GameState, animalUid: string): CareAction[] | null {
  const animal = findAnimal(state, animalUid);
  if (!animal) return null;
  const actions: CareAction[] = [];
  for (const need of ['belly', 'spirits', 'clean', 'health'] as const) {
    if (animal.stats[need] >= NEED_THRESHOLD[need]) continue;
    const action = NEED_ACTION[need];
    if (animal.careUsed.includes(action)) return null;
    actions.push(action);
  }
  return actions;
}

function playRerolledCampaign(seed: number): GameState {
  let state = createCampaignState(seed);
  for (let day = 1; day <= 7; day += 1) {
    state = confirmBriefing(state);
    if (day >= 2 && !state.upgrades.includes('extraKennel') && state.coins >= 45) {
      const bought = buyUpgrade(state, 'extraKennel');
      if (bought.ok) state = bought.state;
    }
    for (let guard = 0; guard < 40; guard += 1) {
      if (state.pipsLeft <= 0) break;

      const readyPairs: { visitorUid: string; animalUid: string; perfect: boolean }[] = [];
      for (const visitor of state.visitors) {
        for (const animal of state.animals) {
          const evaluation = evaluateIntro(state, visitor.uid, animal.uid);
          if (evaluation?.willAdopt) {
            readyPairs.push({
              visitorUid: visitor.uid,
              animalUid: animal.uid,
              perfect: evaluation.fit === 'perfect',
            });
          }
        }
      }
      readyPairs.sort((a, b) => Number(b.perfect) - Number(a.perfect));
      let adopted = false;
      for (const pair of readyPairs) {
        const met = meetVisitor(state, pair.visitorUid, pair.animalUid);
        if (met.ok) {
          state = met.state;
          adopted = true;
          break;
        }
      }
      if (adopted) continue;

      let bestPlan: {
        visitorUid: string;
        animalUid: string;
        actions: CareAction[];
        pips: number;
        perfect: boolean;
      } | null = null;
      for (const visitor of state.visitors) {
        for (const animal of state.animals) {
          const evaluation = evaluateIntro(state, visitor.uid, animal.uid);
          if (!evaluation?.traitsOk) continue;
          const actions = requiredCare(state, animal.uid);
          if (!actions) continue;
          const pips = actions.reduce((sum, action) => sum + CARE_PIP_COST[action], 0) + 1;
          if (pips > state.pipsLeft) continue;
          const coins = actions.reduce((sum, action) => sum + CARE_COIN_COST[action], 0);
          if (coins > state.coins) continue;
          const candidate = {
            visitorUid: visitor.uid,
            animalUid: animal.uid,
            actions,
            pips,
            perfect: evaluation.fit === 'perfect',
          };
          if (
            !bestPlan ||
            (candidate.perfect && !bestPlan.perfect && candidate.pips <= bestPlan.pips + 1) ||
            (candidate.perfect === bestPlan.perfect && candidate.pips < bestPlan.pips)
          ) {
            bestPlan = candidate;
          }
        }
      }
      if (bestPlan) {
        let plan = state;
        let ok = true;
        for (const action of bestPlan.actions) {
          const cared = performCare(plan, bestPlan.animalUid, action);
          if (!cared.ok) {
            ok = false;
            break;
          }
          plan = cared.state;
        }
        if (ok) {
          const met = meetVisitor(plan, bestPlan.visitorUid, bestPlan.animalUid);
          if (met.ok) {
            state = met.state;
            continue;
          }
        }
      }

      let careChoice: { animalUid: string; action: CareAction } | null = null;
      let lowestRatio = Infinity;
      for (const animal of state.animals) {
        for (const need of ['belly', 'spirits', 'clean', 'health'] as const) {
          const action = NEED_ACTION[need];
          if (animal.careUsed.includes(action) || animal.stats[need] >= 95) continue;
          if (!performCare(state, animal.uid, action).ok) continue;
          const ratio = animal.stats[need] / NEED_THRESHOLD[need];
          if (ratio < lowestRatio) {
            lowestRatio = ratio;
            careChoice = { animalUid: animal.uid, action };
          }
        }
      }
      if (!careChoice) break;
      const cared = performCare(state, careChoice.animalUid, careChoice.action);
      if (!cared.ok) break;
      state = cared.state;
    }
    state = endDay(state);
    if (day < 7) state = continueAfterRecap(state);
  }
  return continueAfterRecap(state);
}
