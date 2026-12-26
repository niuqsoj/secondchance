import { describe, expect, it } from 'vitest';
import { BALANCE } from '../src/game/content';
import {
  buyUpgrade,
  campaignResults,
  confirmBriefing,
  continueAfterRecap,
  createCampaignState,
  endDay,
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
});
