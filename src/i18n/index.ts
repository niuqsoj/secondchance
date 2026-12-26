import type { Locale } from '../game/types';
import { enContent, enUi } from './locales/en';
import type { ContentMessages, UiKey } from './locales/en';
import { frContent, frUi } from './locales/fr';

export type { ContentMessages, UiKey };
export type MessageParams = Record<string, string | number>;

const UI: Record<Locale, Record<UiKey, string>> = {
  en: enUi,
  fr: frUi,
};

const CONTENT: Record<Locale, ContentMessages> = {
  en: enContent,
  fr: frContent,
};

let currentLocale: Locale = 'en';

export function escapeHtml(value: unknown): string {
  return String(value).replace(/[&<>"']/g, (char) => {
    switch (char) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      default:
        return '&#39;';
    }
  });
}

function interpolate(template: string, params: MessageParams, escape: boolean): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    if (!(key in params)) return match;
    const value = params[key];
    return escape ? escapeHtml(value) : String(value);
  });
}

export function setLocale(next: Locale): void {
  currentLocale = next;
  if (typeof document !== 'undefined') {
    document.documentElement.lang = next;
  }
}

export function getLocale(): Locale {
  return currentLocale;
}

export function getContent(): ContentMessages {
  return CONTENT[currentLocale];
}

/** First launch follows the browser's preferred languages. Any French preference selects French. */
export function detectLocale(languages?: readonly string[] | null): Locale {
  const list =
    languages ??
    (typeof navigator !== 'undefined'
      ? navigator.languages && navigator.languages.length > 0
        ? navigator.languages
        : [navigator.language]
      : []);
  return list.some((lang) => /^fr(?:-|$)/i.test(lang)) ? 'fr' : 'en';
}

/** HTML-safe translation: interpolation params are escaped. */
export function t(key: UiKey, params: MessageParams = {}): string {
  return interpolate(UI[currentLocale][key] ?? key, params, true);
}

/** Plain-text translation for textContent, live regions, and accessible names. */
export function tText(key: UiKey, params: MessageParams = {}): string {
  return interpolate(UI[currentLocale][key] ?? key, params, false);
}

function pluralForm(count: number): 'one' | 'other' {
  try {
    const rule = new Intl.PluralRules(currentLocale).select(count);
    return rule === 'one' ? 'one' : 'other';
  } catch {
    return count === 1 ? 'one' : 'other';
  }
}

export function pluralKey(base: string, count: number): UiKey {
  return `${base}.${pluralForm(count)}` as UiKey;
}

/** HTML-safe pluralized translation. `base` must have `.one` and `.other` keys. */
export function tCount(base: string, count: number, params: MessageParams = {}): string {
  return t(pluralKey(base, count), { count, ...params });
}

/** Plain-text pluralized translation. */
export function tCountText(base: string, count: number, params: MessageParams = {}): string {
  return tText(pluralKey(base, count), { count, ...params });
}

/** Fill placeholders in a content template. Params are escaped by default. */
export function fillTemplate(
  template: string,
  params: MessageParams,
  escape = true,
): string {
  return interpolate(template, params, escape);
}

/** Locale-aware money: `$4` in English, `4 $` in French. */
export function formatMoney(amount: number, options: { signed?: boolean } = {}): string {
  const rounded = Math.round(amount);
  const absolute = Math.abs(rounded);
  const formatted = new Intl.NumberFormat(currentLocale === 'fr' ? 'fr-FR' : 'en-US', {
    maximumFractionDigits: 0,
  }).format(absolute);
  const sign = rounded < 0 ? '−' : options.signed && rounded > 0 ? '+' : '';
  if (currentLocale === 'fr') return `${sign}${formatted}\u00A0$`;
  return `${sign}$${formatted}`;
}
