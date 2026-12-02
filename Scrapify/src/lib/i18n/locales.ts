/** Single source of truth for supported languages. A new language also needs a dictionary (dictionaries.ts) and a flag (LanguageSwitcher.svelte). */
export const LOCALES = ['sk', 'en', 'ne', 'uk'] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'sk';

/** Cookie holding the language chosen on this PC (per line terminal, not per operator). */
export const LOCALE_COOKIE = 'locale';

/** One year in seconds. */
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;
