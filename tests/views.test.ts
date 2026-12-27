import { afterEach, describe, expect, it } from 'vitest';
import {
  campaignResults,
  confirmBriefing,
  createCampaignState,
  endDay,
  findAnimal,
  performCare,
} from '../src/game/engine';
import type { AdoptionRecord, AnimalState, GameState, IntroEvaluation } from '../src/game/types';
import { escapeHtml, setLocale } from '../src/i18n';
import { DEFAULT_PROGRESS, DEFAULT_SETTINGS, type Progress, type Settings } from '../src/storage';
import { renderResults } from '../src/ui/results-view';
import { renderGame } from '../src/ui/game-view';
import { renderTitle } from '../src/ui/title-view';
import { renderModal } from '../src/ui/modal-views';
import { animalBio, animalStory } from '../src/ui/helpers';
import type { ActiveModal, UIState, ViewModel } from '../src/ui/types';

afterEach(() => setLocale('en'));

function makeUi(overrides: Partial<UIState> = {}): UIState {
  return {
    screen: 'game',
    slot: 'campaign',
    game: null,
    selectedUid: null,
    modal: null,
    modalOpener: null,
    titleCampaign: null,
    titleEndless: null,
    titleCorrupt: false,
    ...overrides,
  };
}

function viewModel(
  ui: UIState,
  options: {
    locale?: 'en' | 'fr';
    settings?: Partial<Settings>;
    progress?: Partial<Progress>;
    activeModal?: ActiveModal | null;
  } = {},
): ViewModel {
  const locale = options.locale ?? 'en';
  setLocale(locale);
  return {
    locale,
    settings: { ...DEFAULT_SETTINGS, locale, ...options.settings },
    progress: { ...DEFAULT_PROGRESS, ...options.progress },
    ui,
    activeModal: options.activeModal ?? null,
    isFullscreen: false,
  };
}

function inPlay(state = createCampaignState()): GameState {
  return confirmBriefing(state);
}

function played(state = createCampaignState()): GameState {
  let s = inPlay(state);
  let fed = performCare(s, 'biscuit', 'feed');
  if (!fed.ok) throw new Error('feed failed');
  s = fed.state;
  let playedAction = performCare(s, 'biscuit', 'play');
  if (!playedAction.ok) throw new Error('play failed');
  return playedAction.state;
}

function sampleAdoption(index: number): AdoptionRecord {
  const animals = [
    { name: 'Biscuit', species: 'dog' as const, traits: ['gentle', 'cuddly'] as ['gentle', 'cuddly'], look: 0 },
    { name: 'Mochi', species: 'cat' as const, traits: ['gentle', 'shy'] as ['gentle', 'shy'], look: 0 },
    { name: 'Pepper', species: 'dog' as const, traits: ['playful', 'energetic'] as ['playful', 'energetic'], look: 1 },
  ];
  const names = ['Tom', 'Maya', 'Sam', 'Inès', 'Nadia', 'Eli', 'Manon', 'Hugo', 'Noé', 'Clara'];
  const animal = animals[index % animals.length];
  const fit = index % 3 === 0 ? 'good' : 'perfect';
  return {
    day: Math.min(7, 1 + Math.floor(index / 2)),
    animalUid: `animal-${index}`,
    animalDefId: animal.name.toLowerCase(),
    animalName: animal.name,
    animalSpecies: animal.species,
    animalTraits: animal.traits,
    animalLook: animal.look,
    visitorName: names[index % names.length],
    visitorDefId: null,
    visitorAvatar: index % 14,
    fit,
    fee: fit === 'perfect' ? 35 : 25,
    trustGain: fit === 'perfect' ? 6 : 4,
    letterTemplate: index % 3,
  };
}

const KEY_LEAK = /\b(?:common|title|play|intro|adopted|briefing|recap|shop|settings|help|menu|results|toast|hud|animal|care|visitor|need|confirm|brand|meta|story)\.[a-zA-Z][a-zA-Z.]+/;
const PLACEHOLDER = /\{[a-zA-Z]+\}/;

function expectClean(markup: string, label: string): void {
  expect(markup.length, label).toBeGreaterThan(100);
  expect(PLACEHOLDER.test(markup), `${label} has an unresolved placeholder`).toBe(false);
  const visibleText = markup.replace(/<[^>]+>/g, ' ');
  expect(KEY_LEAK.test(visibleText), `${label} leaked an i18n key`).toBe(false);
}

describe('title view', () => {
  it('renders the fresh title in English and French', () => {
    for (const locale of ['en', 'fr'] as const) {
      const vm = viewModel(makeUi({ screen: 'title' }), { locale });
      const html = renderTitle(vm);
      expectClean(html, `title-${locale}`);
      expect(html).toContain(locale === 'en' ? 'Second Chance' : 'Refuge');
      expect(html).toContain(locale === 'en' ? 'Start a new campaign' : 'Commencer une campagne');
      expect(html).toContain(locale === 'en' ? 'Complete the campaign to unlock' : 'Terminez la campagne pour débloquer');
      expect(html).toContain('lang="en"');
      expect(html).toContain('lang="fr"');
    }
  });

  it('shows continue buttons and unlocks endless mode when saves exist', () => {
    const campaign = played();
    const endless = inPlay(createCampaignState());
    const vm = viewModel(
      makeUi({ screen: 'title', titleCampaign: campaign, titleEndless: endless }),
      { progress: { endlessUnlocked: true } },
    );
    const html = renderTitle(vm);
    expect(html).toContain('Continue campaign');
    expect(html).toContain('Continue endless');
    expect(html).toContain('New campaign');
    expect(html).toContain('Start a fresh endless run');
    expect(html).toContain('Day 1 of 7 · Adoptions: 0');
    expect(html).not.toContain('Complete the campaign to unlock');
  });

  it('shows the results label for a finished campaign save', () => {
    const results = { ...createCampaignState(), phase: 'results' as const, day: 7, trust: 70, adoptions: [] };
    const vm = viewModel(makeUi({ screen: 'title', titleCampaign: results }), {
      progress: { endlessUnlocked: true },
    });
    const html = renderTitle(vm);
    expect(html).toContain('View campaign results');
  });
});

describe('game view', () => {
  it('renders the Day 1 shelter in both locales with all animals, visitors, and controls', () => {
    const game = played();
    for (const locale of ['en', 'fr'] as const) {
      const vm = viewModel(
        makeUi({ game, selectedUid: 'biscuit' }),
        { locale, settings: { tutorialDismissed: false } },
      );
      const html = renderGame(vm);
      expectClean(html, `game-${locale}`);
      expect(html).toContain('Biscuit');
      expect(html).toContain('Mochi');
      expect(html).toContain(locale === 'en' ? 'In the shelter' : 'Au refuge');
      expect(html).toContain(locale === 'en' ? "Today's visitors" : 'Les visiteurs du jour');
      expect(html).toContain(locale === 'en' ? 'Getting started' : 'Premiers pas');
      expect(html).toContain('data-testid="animal-card"');
      expect(html).toContain('data-action="open-intro"');
      expect(html).toContain('data-testid="hud-pips"');
      // A ready stamp appears once an animal is ready (Biscuit is after feed + play).
      expect(html).toMatch(/class="ready-stamp"[^>]*>.*?(Ready!|Prêt[\s\u00A0]?!)/s);
      expect(html).toContain(locale === 'en' ? 'Ready for adoption!' : 'Prêt pour l’adoption');
    }
  });

  it('shows the short bio under every animal card and links it as the card description', () => {
    const game = played();
    for (const locale of ['en', 'fr'] as const) {
      const html = renderGame(viewModel(makeUi({ game, selectedUid: 'biscuit' }), { locale }));
      expectClean(html, `game-intro-${locale}`);
      expect(html.match(/class="animal-intro"/g)).toHaveLength(2);
      expect(html).toContain('aria-describedby="animal-intro-0"');
      expect(html).toContain('aria-describedby="animal-intro-1"');
      expect(html).toContain(locale === 'en' ? 'A gentle old soul with a honey-colored coat.' : 'Un vieux sage tout doux au pelage couleur de miel.');
      expect(html).toContain(locale === 'en' ? 'A quiet, shy cat who takes a little time to trust.' : 'Un chat discret et timide, qui a besoin d’un peu de temps pour faire confiance.');
      // The intro is outside the button, so it does not bloat the accessible name.
      expect(html).toContain(`</button>\n      <p class="animal-intro" id="animal-intro-0">`);
    }

    const generated = inPlay();
    generated.animals = [
      {
        ...generated.animals[0],
        uid: 'ga-intro-test',
        defId: null,
        name: 'Juniper',
        traits: ['playful', 'chatty'],
      },
    ];
    const generatedHtml = renderGame(viewModel(makeUi({ game: generated, selectedUid: 'ga-intro-test' })));
    expectClean(generatedHtml, 'game-intro-generated');
    expect(generatedHtml).toContain(
      `<p class="animal-intro" id="animal-intro-0">${escapeHtml(animalBio(generated.animals[0]))}</p>`,
    );
  });

  it('puts a story button in the selected animal tray only when an animal is selected', () => {
    const game = played();
    for (const locale of ['en', 'fr'] as const) {
      const vm = viewModel(makeUi({ game, selectedUid: 'biscuit' }), { locale });
      const html = renderGame(vm);
      expectClean(html, `game-story-${locale}`);
      expect(html).toContain('data-action="open-story"');
      expect(html).toContain('data-animal-uid="biscuit"');
      expect(html).toContain('data-focus-key="story-biscuit"');
      expect(html).toContain('aria-haspopup="dialog"');
      expect(html).toContain(locale === 'en' ? 'Read Biscuit&#39;s story' : 'Lire l’histoire de Biscuit');
      expect(html).toContain(locale === 'en' ? '>Story</span>' : '>Histoire</span>');

      const mochi = renderGame(viewModel(makeUi({ game, selectedUid: 'mochi' }), { locale }));
      expect(mochi).toContain('data-focus-key="story-mochi"');
      expect(mochi).not.toContain('data-focus-key="story-biscuit"');
    }
    const empty = renderGame(viewModel(makeUi({ game: { ...inPlay(), animals: [] }, selectedUid: null })));
    expect(empty).not.toContain('data-action="open-story"');
  });

  it('shows used care as done and prevents repeated use visually', () => {
    const game = played();
    const vm = viewModel(makeUi({ game, selectedUid: 'biscuit' }));
    const html = renderGame(vm);
    expect(html).toMatch(/class="care-btn care-btn--feed is-disabled is-used"/);
    expect(html).toMatch(/class="care-btn care-btn--play is-disabled is-used"/);
    expect(html).toMatch(/data-care="clean"[^>]*aria-disabled="false"/);
    expect(html.match(/Done today/g)?.length).toBe(2);
  });

  it('renders empty kennels and the all-done visitors message after adoptions', () => {
    const game: GameState = {
      ...inPlay(),
      animals: [],
      visitors: [],
    };
    const vm = viewModel(makeUi({ game, selectedUid: null }));
    const html = renderGame(vm);
    expectClean(html, 'game-empty');
    expect(html).toContain('The kennels are quiet');
    expect(html).toContain('Every visitor has gone home happy today.');
    expect(html).not.toContain('class="action-tray');
  });

  it('disables meeting visitors when there is no time left or no animal selected', () => {
    const game = { ...inPlay(), pipsLeft: 0 };
    const html = renderGame(viewModel(makeUi({ game, selectedUid: 'biscuit' })));
    expect(html).toContain('No time left today');
    expect(html).toMatch(/data-action="open-intro"[^>]*aria-disabled="true"/);

    const noAnimal = { ...inPlay(), animals: [], pipsLeft: 5 };
    const noAnimalHtml = renderGame(viewModel(makeUi({ game: noAnimal, selectedUid: null })));
    expect(noAnimalHtml).toContain('Select an animal');
  });

  it('escapes hostile names coming from a tampered save', () => {
    const game = structuredClone(inPlay());
    game.animals[0].name = '<img src=x onerror=alert(1)>';
    game.visitors[0].name = '<script>alert(1)</script>';
    const html = renderGame(viewModel(makeUi({ game, selectedUid: game.animals[0].uid })));
    expect(html).not.toContain('<img src=x');
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  });
});

describe('modal views', () => {
  it('renders the briefing and hides the close button (must use the CTA)', () => {
    const game = createCampaignState();
    for (const locale of ['en', 'fr'] as const) {
      const vm = viewModel(makeUi({ game }), { locale, activeModal: { type: 'briefing' } });
      const html = renderModal(vm);
      expectClean(html, `briefing-${locale}`);
      expect(html).toContain(locale === 'en' ? 'A new beginning' : 'Un nouveau départ');
      expect(html).toContain('data-action="confirm-briefing"');
      expect(html).not.toContain('data-action="modal-close"');
      expect(html).not.toContain('data-action="modal-backdrop"');
    }
  });

  it('renders a successful intro preview with checks and rewards', () => {
    const game = played();
    for (const locale of ['en', 'fr'] as const) {
      const modal: ActiveModal = { type: 'intro', visitorUid: 'v-tom', animalUid: 'biscuit' };
      const vm = viewModel(makeUi({ game, selectedUid: 'biscuit', modal: { type: 'intro', visitorUid: 'v-tom', animalUid: 'biscuit' } }), {
        locale,
        activeModal: modal,
      });
      const html = renderModal(vm);
      expectClean(html, `intro-success-${locale}`);
      expect(html).toContain(locale === 'en' ? 'A perfect match!' : 'Un accord parfait');
      expect(html).toContain('data-action="intro-confirm"');
      expect(html).toContain(locale === 'en' ? 'Complete adoption' : 'Finaliser l’adoption');
      expect(html).toContain(locale === 'en' ? 'Adoption donation +$35' : 'Don d’adoption +35');
      expect(html).toContain(locale === 'en' ? '+6 trust' : '+6 confiance');
      expect(html).toContain(locale === 'en' ? 'About Biscuit' : 'À propos de Biscuit');
      expect(html).toContain(locale === 'en' ? 'A gentle old soul' : 'Un vieux sage tout doux');
      expect(html).toContain(locale === 'en' ? "Biscuit's story" : 'L’histoire de Biscuit');
      expect(html).toContain(locale === 'en' ? 'morning greeter at a neighborhood bakery' : 'mascotte d’une boulangerie de quartier');
      // The authored story sits after the existing bio, never replacing it.
      expect(html.indexOf('intro-bio--story')).toBeGreaterThan(html.indexOf('intro-bio"'));
    }
  });

  it('renders a not-ready preview with an honest warning and try-anyway action', () => {
    const game = inPlay();
    const modal: ActiveModal = { type: 'intro', visitorUid: 'v-maya', animalUid: 'mochi' };
    const html = renderModal(
      viewModel(makeUi({ game, modal: { type: 'intro', visitorUid: 'v-maya', animalUid: 'mochi' } }), {
        activeModal: modal,
      }),
    );
    expectClean(html, 'intro-not-ready');
    expect(html).toContain('Almost there!');
    expect(html).toContain("This introduction wouldn't lead to an adoption yet");
    expect(html).toContain('data-action="intro-confirm"');
    expect(html).toContain('Introduce anyway');
    // Focus goes to the safe cancel button, not the pip-spending button.
    expect(html).toMatch(/data-action="modal-close" data-autofocus/);
  });

  it('renders the declined state after a failed introduction', () => {
    const game = inPlay();
    const failure: IntroEvaluation = {
      needChecks: [
        { key: 'belly', value: 54, threshold: 50, ok: true },
        { key: 'spirits', value: 45, threshold: 60, ok: false },
        { key: 'clean', value: 44, threshold: 50, ok: false },
        { key: 'health', value: 66, threshold: 60, ok: true },
      ],
      ready: false,
      speciesOk: true,
      mustOk: true,
      avoidOk: true,
      bonusOk: true,
      traitsOk: true,
      fit: 'perfect',
      fee: 35,
      trustGain: 6,
      hasPips: true,
      willAdopt: false,
      blockers: ['not_ready'],
    };
    const modal: ActiveModal = {
      type: 'intro',
      visitorUid: 'v-maya',
      animalUid: 'mochi',
      failure: { evaluation: failure },
    };
    const html = renderModal(
      viewModel(makeUi({ game }), {
        locale: 'fr',
        activeModal: modal,
      }),
    );
    expectClean(html, 'intro-declined');
    expect(html).toContain('Ce sera pour une autre fois');
    expect(html).toContain('Retour au refuge');
    expect(html).toContain('data-autofocus');
  });

  it('renders the selected animal story in a dismissible modal for static and generated animals', () => {
    const game = played();
    for (const locale of ['en', 'fr'] as const) {
      const modal: ActiveModal = { type: 'story', animalUid: 'biscuit' };
      const html = renderModal(
        viewModel(makeUi({ game, selectedUid: 'biscuit', modal }), { locale, activeModal: modal }),
      );
      expectClean(html, `story-${locale}`);
      expect(html).toContain('modal-card--story');
      expect(html).toContain('role="dialog"');
      expect(html).toContain('aria-modal="true"');
      expect(html).toContain(locale === 'en' ? "Biscuit's story" : 'L’histoire de Biscuit');
      expect(html).toContain(locale === 'en' ? 'morning greeter at a neighborhood bakery' : 'mascotte d’une boulangerie de quartier');
      expect(html).toContain('data-action="modal-backdrop"');
      expect(html).toMatch(/data-action="modal-close" data-autofocus data-focus-key="story-back"/);
    }

    const generated = structuredClone(game);
    generated.animals[0].defId = null;
    generated.animals[0].uid = 'ga-story-42';
    for (const locale of ['en', 'fr'] as const) {
      setLocale(locale);
      const expected = escapeHtml(animalStory(generated.animals[0]));
      const modal: ActiveModal = { type: 'story', animalUid: 'ga-story-42' };
      const html = renderModal(
        viewModel(makeUi({ game: generated, selectedUid: 'ga-story-42', modal }), { locale, activeModal: modal }),
      );
      expectClean(html, `story-generated-${locale}`);
      expect(html).toContain(expected);
    }
  });

  it('keeps generated Endless stories stable across renders and locale switches', () => {
    const animal: AnimalState = {
      uid: 'ga-story-7',
      defId: null,
      name: 'Story Test',
      species: 'dog',
      traits: ['gentle', 'playful'],
      look: 0,
      stats: { belly: 50, spirits: 60, clean: 50, health: 60 },
      careUsed: [],
    };
    setLocale('en');
    const en = animalStory(animal);
    expect(animalStory(animal)).toBe(en);
    setLocale('fr');
    const fr = animalStory(animal);
    expect(fr).not.toBe(en);
    expect(en.length).toBeGreaterThan(120);
    expect(fr.length).toBeGreaterThan(120);

    setLocale('en');
    expect(animalStory({ ...animal, defId: 'biscuit', uid: 'biscuit' })).toContain('morning greeter at a neighborhood bakery');
    setLocale('fr');
    expect(animalStory({ ...animal, defId: 'biscuit', uid: 'biscuit' })).toContain('mascotte d’une boulangerie de quartier');
  });

  it('renders the adoption celebration, shop, help, settings, menu, and confirmations', () => {
    const game = { ...played(), trust: 30, coins: 200 };
    const adoptionHtml = renderModal(
      viewModel(makeUi({ game }), { activeModal: { type: 'adoption', record: sampleAdoption(0) } }),
    );
    expectClean(adoptionHtml, 'adoption');
    expect(adoptionHtml).toContain('Home at last');
    expect(adoptionHtml).toContain('Biscuit is going home with Tom!');
    expect(adoptionHtml).toContain('data-action="modal-close"');

    for (const locale of ['en', 'fr'] as const) {
      for (const modal of [{ type: 'shop' }, { type: 'settings' }, { type: 'help' }, { type: 'menu' }] as const) {
        const html = renderModal(
          viewModel(makeUi({ game, modal }), { locale, activeModal: modal }),
        );
        expectClean(html, `${modal.type}-${locale}`);
        expect(html).toContain('role="dialog"');
        expect(html).toContain('aria-modal="true"');
        expect(html).toContain('data-action="modal-close"');
        expect(html).toContain('data-action="modal-backdrop"');
      }
    }
    const shop = renderModal(viewModel(makeUi({ game, modal: { type: 'shop' } }), { activeModal: { type: 'shop' } }));
    expect(shop).toContain('Extra kennel');
    expect(shop).toContain('$45');
    expect(shop).toContain('Needs 40 trust');
    expect(shop).toContain('Needs 45 trust');
    const helpFr = renderModal(
      viewModel(makeUi({ game, modal: { type: 'help' } }), { locale: 'fr', activeModal: { type: 'help' } }),
    );
    expect(helpFr).toContain('Une journée au refuge');
    expect(helpFr).toContain('Comment jouer');

    const confirm: ActiveModal = { type: 'confirm', kind: 'endDay' };
    const confirmHtml = renderModal(
      viewModel(makeUi({ game, modal: { type: 'confirm', kind: 'endDay' } }), { activeModal: confirm }),
    );
    expect(confirmHtml).toContain('End the day?');
    expect(confirmHtml).toContain('data-action="confirm-yes"');
    expect(confirmHtml).toContain('data-kind="endDay"');
    expect(confirmHtml).toContain('Unused time pips: 5');
  });

  it('renders the recap with adoption rows, ledger, overnight deltas, and neglect warnings', () => {
    const state = played();
    // Force some neglect on the remaining animal to exercise that path.
    const mochi = findAnimal(state, 'mochi')!;
    mochi.stats.belly = 20;
    const result = endDay(state);
    const modal: ActiveModal = { type: 'recap' };
    for (const locale of ['en', 'fr'] as const) {
      const html = renderModal(
        viewModel(makeUi({ game: result }), { locale, activeModal: modal }),
      );
      expectClean(html, `recap-${locale}`);
      expect(html).toContain(locale === 'en' ? 'Evening recap' : 'Bilan du soir');
      expect(html).toContain(locale === 'en' ? 'Homes found today' : 'Familles trouvées aujourd’hui');
      expect(html).toContain(locale === 'en' ? 'Needs were very low' : 'Besoins très bas');
      expect(html).toContain('data-action="recap-continue"');
      expect(html).not.toContain('data-action="modal-close"');
    }
    expect(result.phase).toBe('recap');
  });

  it('renders the results screen with paws, goals, stats, and letters', () => {
    let game = createCampaignState();
    game.phase = 'results';
    game.day = 7;
    game.trust = 75;
    game.adoptions = Array.from({ length: 9 }, (_, index) => sampleAdoption(index));
    game.animals = [];
    for (const locale of ['en', 'fr'] as const) {
      const vm = viewModel(makeUi({ game }), { locale, progress: { endlessUnlocked: true } });
      const html = renderResults(vm);
      expectClean(html, `results-${locale}`);
      expect(html).toContain('data-testid="results-screen"');
      expect(html).toContain('data-paws="3"');
      expect(html).toContain(locale === 'en' ? 'A shelter full of second chances.' : 'Un refuge plein de secondes chances.');
      expect(html).toContain(locale === 'en' ? 'Letters from the new families' : 'Lettres des nouvelles familles');
      expect(html).toContain(locale === 'en' ? 'Continue in Endless mode' : 'Continuer en mode sans fin');
      expect(html.match(/class="letter-card"/g)?.length).toBe(9);
      expect(html).toContain(locale === 'en' ? 'Rehome 9 animals' : 'Faire adopter 9 animaux');
      expect(html).toContain('data-action="results-continue-endless"');
    }
    const results = campaignResults(game);
    expect(results.paws).toBe(3);
  });

  it('renders a gentle results page when no animals were adopted', () => {
    const game = { ...createCampaignState(), phase: 'results' as const, day: 7, animals: [], trust: 15 };
    const html = renderResults(viewModel(makeUi({ game }), { progress: { endlessUnlocked: true } }));
    expectClean(html, 'results-empty');
    expect(html).toContain('data-paws="1"');
    expect(html).toContain('No letters this time');
  });
});
