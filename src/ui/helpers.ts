import { getContent, t, tCount, tCountText, tText, fillTemplate, formatMoney } from '../i18n';
import type { UiKey } from '../i18n';
import type {
  AdoptionRecord,
  AnimalState,
  CareAction,
  Fit,
  GameState,
  NeedKey,
  Species,
  SpeciesPreference,
  TraitId,
  UpgradeId,
  VisitorState,
} from '../game/types';
import { getCareConfig } from '../game/engine';
import type { IconName } from '../art/icons';
import { icon } from '../art/icons';
import { visitorAvatar } from '../art/visitors';

export const NEED_LABEL_KEYS: Record<NeedKey, UiKey> = {
  belly: 'need.belly',
  spirits: 'need.spirits',
  clean: 'need.clean',
  health: 'need.health',
};

export const NEED_ICONS: Record<NeedKey, IconName> = {
  belly: 'bowl',
  spirits: 'heart',
  clean: 'sparkle',
  health: 'stethoscope',
};

export const CARE_NAME_KEYS: Record<CareAction, UiKey> = {
  feed: 'care.feed.name',
  play: 'care.play.name',
  clean: 'care.clean.name',
  vet: 'care.vet.name',
};

export const NEED_TO_CARE_ACTION: Record<NeedKey, CareAction> = {
  belly: 'feed',
  spirits: 'play',
  clean: 'clean',
  health: 'vet',
};

export function traitLabel(trait: TraitId): string {
  return getContent().traits[trait];
}

export function wantsLabel(preference: SpeciesPreference): string {
  if (preference === 'dog') return t('visitor.wantsDog');
  if (preference === 'cat') return t('visitor.wantsCat');
  return t('visitor.wantsEither');
}

export function speciesName(species: Species): string {
  return t(species === 'dog' ? 'common.dog' : 'common.cat');
}

export function fitLabel(fit: Fit): string {
  return t(fit === 'perfect' ? 'common.perfectMatch' : 'common.goodMatch');
}

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

type StaticAnimalId = keyof ReturnType<typeof getContent>['animals'];

export function animalBio(animal: Pick<AnimalState, 'uid' | 'defId' | 'species' | 'traits'>): string {
  const content = getContent();
  if (animal.defId && animal.defId in content.animals) {
    return content.animals[animal.defId as StaticAnimalId].bio;
  }
  const intros = content.generated.animalIntro[animal.species];
  const intro = intros[hashString(animal.uid) % intros.length];
  const lines = animal.traits.map((trait) => content.generated.traitLines[trait]).join(' ');
  return `${intro} ${lines}`;
}

export function animalStory(animal: Pick<AnimalState, 'uid' | 'defId' | 'species' | 'traits'>): string {
  const content = getContent();
  if (animal.defId && animal.defId in content.animals) {
    return content.animals[animal.defId as StaticAnimalId].story;
  }
  const openers = content.generated.storyOpeners[animal.species];
  const wishes = content.generated.storyWishes;
  const opener = openers[hashString(`${animal.uid}:opener`) % openers.length];
  const wish = wishes[hashString(`${animal.uid}:wish`) % wishes.length];
  return `${opener} ${wish}`;
}

export function recordBio(
  record: Pick<AdoptionRecord, 'animalUid' | 'animalDefId' | 'animalSpecies' | 'animalTraits'>,
): string {
  return animalBio({
    uid: record.animalUid,
    defId: record.animalDefId,
    species: record.animalSpecies,
    traits: record.animalTraits,
  });
}

type StaticVisitorId = keyof ReturnType<typeof getContent>['visitors'];

export function visitorHome(visitor: VisitorState): string {
  const content = getContent();
  if (visitor.defId && visitor.defId in content.visitors) {
    return content.visitors[visitor.defId as StaticVisitorId].home;
  }
  const homes = content.generated.homes;
  return homes[((visitor.homeIndex ?? 0) % homes.length + homes.length) % homes.length];
}

export function visitorQuote(visitor: VisitorState): string {
  const content = getContent();
  if (visitor.defId && visitor.defId in content.visitors) {
    return content.visitors[visitor.defId as StaticVisitorId].quote;
  }
  const quotes = content.generated.quotes;
  return quotes[((visitor.quoteIndex ?? 0) % quotes.length + quotes.length) % quotes.length];
}

export function upgradeCopy(id: UpgradeId): { name: string; description: string } {
  return getContent().upgrades[id];
}

export function diaryEntry(game: GameState): { title: string; note: string } {
  const content = getContent();
  if (game.mode === 'campaign') {
    const key = Math.min(7, Math.max(1, game.day)) as 1 | 2 | 3 | 4 | 5 | 6 | 7;
    return content.diary[key];
  }
  const notes = content.endlessDiary;
  return notes[(Math.max(1, game.day) - 1) % notes.length];
}

export function letterBody(record: AdoptionRecord): string {
  const content = getContent();
  const templates = content.letters[record.animalSpecies];
  const template = templates[record.letterTemplate % templates.length] ?? templates[0];
  return fillTemplate(template, { animal: record.animalName });
}

export function careMetaHtml(state: GameState, action: CareAction): string {
  const config = getCareConfig(state, action);
  const pips = tCount('common.pipCost', config.pips);
  if (config.cost === 0) return t('care.metaFree', { pips });
  return t('care.metaPaid', { pips, cost: formatMoney(config.cost) });
}

export function careMetaText(state: GameState, action: CareAction): string {
  const config = getCareConfig(state, action);
  const pips = tCountText('common.pipCost', config.pips);
  if (config.cost === 0) return tText('care.metaFree', { pips });
  return tText('care.metaPaid', { pips, cost: formatMoney(config.cost) });
}

/** Localized, plain-text reason for a care button, using the real pips cost. */
export function careDisabledReason(
  state: GameState,
  action: CareAction,
  reason: 'pips' | 'coins' | 'used' | 'full',
): string {
  if (reason === 'pips') {
    const config = getCareConfig(state, action);
    return tCountText('care.reason.pips', config.pips);
  }
  if (reason === 'coins') return tText('care.reason.coins');
  if (reason === 'used') return tText('care.reason.used');
  return tText('care.reason.full');
}

export function visitorAvatarHtml(visitor: Pick<VisitorState, 'avatar'>, className = ''): string {
  return visitorAvatar(visitor.avatar, { className });
}

export function langSwitchHtml(locale: 'en' | 'fr', focusPrefix: string): string {
  const button = (code: 'en' | 'fr', label: string): string =>
    `<button type="button" class="lang-btn${locale === code ? ' is-active' : ''}" data-action="set-locale" data-locale="${code}" data-focus-key="${focusPrefix}-lang-${code}" aria-pressed="${locale === code}" title="${t(code === 'en' ? 'lang.en' : 'lang.fr')}" lang="${code}">${label}</button>`;
  return `<div class="lang-switch" role="group" aria-label="${t('title.languageAria')}">${button('en', 'EN')}${button('fr', 'FR')}</div>`;
}

export { icon, formatMoney, t, tCount, tText, tCountText };
