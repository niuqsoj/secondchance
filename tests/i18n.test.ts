import { afterEach, describe, expect, it } from 'vitest';
import {
  detectLocale,
  escapeHtml,
  fillTemplate,
  formatMoney,
  getContent,
  getLocale,
  setLocale,
  t,
  tCount,
  tCountText,
  tText,
} from '../src/i18n';
import { enContent, enUi } from '../src/i18n/locales/en';
import { frContent, frUi } from '../src/i18n/locales/fr';
import {
  ANIMALS,
  GENERATED_ENDLESS_NOTE_COUNT,
  GENERATED_HOME_COUNT,
  GENERATED_QUOTE_COUNT,
  GENERATED_STORY_OPENER_COUNT,
  GENERATED_STORY_WISH_COUNT,
  LETTER_TEMPLATE_COUNT,
  TRAITS,
  UPGRADES,
  VISITORS,
  VISITOR_BY_ID,
  ANIMAL_BY_ID,
} from '../src/game/content';
import type { ContentMessages, UiKey } from '../src/i18n';

const EN: Record<string, string> = enUi;
const FR: Record<string, string> = frUi;
const EN_CONTENT: ContentMessages = enContent;
const FR_CONTENT: ContentMessages = frContent;

afterEach(() => {
  setLocale('en');
});

describe('dictionary parity', () => {
  it('has identical UI keys in English and French, with no empty strings', () => {
    const enKeys = Object.keys(EN).sort();
    const frKeys = Object.keys(FR).sort();
    expect(frKeys).toEqual(enKeys);
    expect(enKeys.length).toBeGreaterThan(180);
    for (const key of enKeys) {
      expect(EN[key].trim().length, `EN ${key}`).toBeGreaterThan(0);
      expect(FR[key].trim().length, `FR ${key}`).toBeGreaterThan(0);
    }
  });

  it('keeps interpolation placeholders identical between locales', () => {
    const placeholders = (value: string): string[] =>
      [...value.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
    for (const key of Object.keys(EN)) {
      expect(placeholders(FR[key]), `placeholders differ for ${key}`).toEqual(placeholders(EN[key]));
    }
    const contentPlaceholders = (value: unknown): string[] => {
      if (typeof value === 'string') return placeholders(value);
      if (Array.isArray(value)) return value.flatMap(contentPlaceholders).sort();
      if (value && typeof value === 'object') {
        return Object.values(value).flatMap(contentPlaceholders).sort();
      }
      return [];
    };
    expect(contentPlaceholders(FR_CONTENT)).toEqual(contentPlaceholders(EN_CONTENT));
  });

  it('every pluralized key has one and other forms in both locales', () => {
    const bases = new Set<string>();
    for (const key of Object.keys(EN)) {
      const match = /^(.*)\.(one|other)$/.exec(key);
      if (match) bases.add(match[1]);
    }
    expect(bases.size).toBeGreaterThanOrEqual(6);
    for (const base of bases) {
      expect(EN[`${base}.one`], `EN ${base}.one`).toBeTruthy();
      expect(EN[`${base}.other`], `EN ${base}.other`).toBeTruthy();
      expect(FR[`${base}.one`], `FR ${base}.one`).toBeTruthy();
      expect(FR[`${base}.other`], `FR ${base}.other`).toBeTruthy();
    }
  });

  it('French copy matches the campaign content IDs and array lengths', () => {
    expect(Object.keys(FR_CONTENT.animals).sort()).toEqual(Object.keys(EN_CONTENT.animals).sort());
    expect(Object.keys(FR_CONTENT.visitors).sort()).toEqual(Object.keys(EN_CONTENT.visitors).sort());
    expect(Object.keys(FR_CONTENT.upgrades).sort()).toEqual(Object.keys(EN_CONTENT.upgrades).sort());
    expect(Object.keys(FR_CONTENT.traits).sort()).toEqual(Object.keys(EN_CONTENT.traits).sort());
    expect(Object.keys(FR_CONTENT.generated.traitLines).sort()).toEqual(
      Object.keys(EN_CONTENT.generated.traitLines).sort(),
    );
    expect(Object.keys(FR_CONTENT.diary).sort()).toEqual(Object.keys(EN_CONTENT.diary).sort());

    for (const content of [EN_CONTENT, FR_CONTENT]) {
      expect(Object.keys(content.animals).sort()).toEqual(ANIMALS.map((a) => a.id).sort());
      expect(Object.keys(content.visitors).sort()).toEqual(VISITORS.map((v) => v.id).sort());
      expect(Object.keys(content.upgrades).sort()).toEqual(UPGRADES.map((u) => u.id).sort());
      expect(Object.keys(content.traits).sort()).toEqual([...TRAITS].sort());
      expect(content.diary[1]).toBeTruthy();
      expect(content.diary[7]).toBeTruthy();
      expect(content.endlessDiary).toHaveLength(GENERATED_ENDLESS_NOTE_COUNT);
      expect(content.generated.homes).toHaveLength(GENERATED_HOME_COUNT);
      expect(content.generated.quotes).toHaveLength(GENERATED_QUOTE_COUNT);
      expect(content.letters.dog).toHaveLength(LETTER_TEMPLATE_COUNT);
      expect(content.letters.cat).toHaveLength(LETTER_TEMPLATE_COUNT);
      expect(content.generated.animalIntro.dog.length).toBeGreaterThanOrEqual(3);
      expect(content.generated.animalIntro.cat.length).toBeGreaterThanOrEqual(3);
      expect(content.generated.storyOpeners.dog).toHaveLength(GENERATED_STORY_OPENER_COUNT);
      expect(content.generated.storyOpeners.cat).toHaveLength(GENERATED_STORY_OPENER_COUNT);
      expect(content.generated.storyWishes).toHaveLength(GENERATED_STORY_WISH_COUNT);
      for (const species of ['dog', 'cat'] as const) {
        for (const letter of content.letters[species]) expect(letter).toContain('{animal}');
        for (const intro of content.generated.animalIntro[species]) expect(intro.length).toBeGreaterThan(10);
        for (const opener of content.generated.storyOpeners[species]) expect(opener.length).toBeGreaterThan(30);
      }
      for (const wish of content.generated.storyWishes) expect(wish.length).toBeGreaterThan(30);
      for (const home of content.generated.homes) expect(home.length).toBeGreaterThan(5);
      for (const quote of content.generated.quotes) expect(quote.length).toBeGreaterThan(5);
    }
  });

  it('gives every animal a distinct bilingual story alongside its bio', () => {
    const enStories = new Set<string>();
    const frStories = new Set<string>();
    for (const animal of ANIMALS) {
      const id = animal.id as keyof ContentMessages['animals'];
      const en = EN_CONTENT.animals[id];
      const fr = FR_CONTENT.animals[id];
      expect(en.story.trim().length, `EN ${id}`).toBeGreaterThan(80);
      expect(fr.story.trim().length, `FR ${id}`).toBeGreaterThan(80);
      expect(en.story, `EN ${id} story repeats bio`).not.toBe(en.bio);
      expect(fr.story, `FR ${id} story repeats bio`).not.toBe(fr.bio);
      expect(en.story).not.toBe(fr.story);
      enStories.add(en.story);
      frStories.add(fr.story);
    }
    expect(enStories.size).toBe(ANIMALS.length);
    expect(frStories.size).toBe(ANIMALS.length);
  });

  it('French and English content really are different (French is translated, not copied)', () => {
    for (const animal of ANIMALS) {
      const id = animal.id as keyof ContentMessages['animals'];
      expect(FR_CONTENT.animals[id].bio).not.toBe(EN_CONTENT.animals[id].bio);
      expect(FR_CONTENT.animals[id].bio.length).toBeGreaterThan(20);
      expect(FR_CONTENT.animals[id].story).not.toBe(EN_CONTENT.animals[id].story);
      expect(FR_CONTENT.animals[id].story.length).toBeGreaterThan(80);
    }
    for (const visitor of VISITORS) {
      const id = visitor.id as keyof ContentMessages['visitors'];
      expect(FR_CONTENT.visitors[id].home).not.toBe(EN_CONTENT.visitors[id].home);
      expect(FR_CONTENT.visitors[id].quote).not.toBe(EN_CONTENT.visitors[id].quote);
    }
    for (const upgrade of UPGRADES) {
      expect(FR_CONTENT.upgrades[upgrade.id].name).not.toBe(EN_CONTENT.upgrades[upgrade.id].name);
    }
    for (const trait of TRAITS) {
      expect(FR_CONTENT.traits[trait]).not.toBe(EN_CONTENT.traits[trait]);
    }
    expect(FR_CONTENT.diary[1].note).not.toBe(EN_CONTENT.diary[1].note);
    expect(ANIMAL_BY_ID.biscuit.name).toBe('Biscuit');
    expect(VISITOR_BY_ID.ines.name).toBe('Inès');
  });
});

describe('translation helpers', () => {
  it('interpolates and escapes parameters for HTML', () => {
    setLocale('en');
    expect(t('hud.coinsAria', { amount: '$65' })).toBe('Funds: $65');
    expect(t('common.ready')).toBe('Ready!');
    expect(t('intro.successGood', { animal: 'Biscuit', visitor: '<Tom & Co>' })).toBe(
      'Biscuit can go home with &lt;Tom &amp; Co&gt;!',
    );
    expect(tText('intro.successGood', { animal: 'Biscuit', visitor: 'Tom & Co' })).toBe(
      'Biscuit can go home with Tom & Co!',
    );
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;',
    );
    expect(fillTemplate('Hello {name}', { name: '<Maya>' })).toBe('Hello &lt;Maya&gt;');
    expect(fillTemplate('Hello {name}', { name: '<Maya>' }, false)).toBe('Hello <Maya>');
  });

  it('switches locale and updates translated strings immediately', () => {
    setLocale('fr');
    expect(getLocale()).toBe('fr');
    expect(tText('common.ready')).toBe('Prêt\u00A0!');
    expect(tText('settings.title')).toBe('Réglages');
    expect(getContent().traits.gentle).toBe('Tout doux');
    setLocale('en');
    expect(getLocale()).toBe('en');
    expect(tText('common.ready')).toBe('Ready!');
  });

  it('uses locale-aware plural rules, including French zero-as-singular', () => {
    setLocale('en');
    expect(tCountText('play.animalsCount', 0)).toBe('0 animals');
    expect(tCountText('play.animalsCount', 1)).toBe('1 animal');
    expect(tCountText('play.animalsCount', 3)).toBe('3 animals');
    setLocale('fr');
    expect(tCountText('play.animalsCount', 0)).toBe('0 animal');
    expect(tCountText('play.animalsCount', 1)).toBe('1 animal');
    expect(tCountText('play.animalsCount', 3)).toBe('3 animaux');
    expect(tCount('play.visitorsCount', 2)).toBe('2 visiteurs');
  });

  it('formats money for each locale, including signed amounts', () => {
    setLocale('en');
    expect(formatMoney(4)).toBe('$4');
    expect(formatMoney(35, { signed: true })).toBe('+$35');
    expect(formatMoney(-18, { signed: true })).toBe('−$18');
    expect(formatMoney(0, { signed: true })).toBe('$0');
    setLocale('fr');
    expect(formatMoney(4)).toBe('4\u00A0$');
    expect(formatMoney(35, { signed: true })).toBe('+35\u00A0$');
    expect(formatMoney(-18, { signed: true })).toBe('−18\u00A0$');
    expect(formatMoney(1234)).toBe('1\u202F234\u00A0$');
  });

  it('detects French browsers and falls back to English', () => {
    expect(detectLocale(['fr-FR', 'en-US'])).toBe('fr');
    expect(detectLocale(['en-US', 'fr-FR'])).toBe('fr');
    expect(detectLocale(['fr-CA'])).toBe('fr');
    expect(detectLocale(['en-GB', 'es-ES'])).toBe('en');
    expect(detectLocale(['de-DE'])).toBe('en');
    expect(detectLocale([])).toBe('en');
  });

  it('returns the key itself if a dynamic key is missing', () => {
    setLocale('en');
    expect(t('does.not.exist' as UiKey)).toBe('does.not.exist');
  });
});
