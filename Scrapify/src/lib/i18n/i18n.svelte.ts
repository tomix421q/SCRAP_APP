import { getContext, setContext } from 'svelte';
import { t } from '$lib/utils/i18n';
import { getDictionary, type MessageKey } from './dictionaries';
import { LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE, type Locale } from './locales';
import {
	pickScrapCodeDescription,
	scrapCodeSearchText,
	type ScrapCodeTranslations
} from './scrapCodeDescription';

const I18N_CONTEXT = Symbol('i18n');

/**
 * Reactive language state for one page tree. Created per request via context
 * (never a module singleton, which would be shared between requests on the server).
 */
export class I18n {
	#chosen = $state<Locale>();
	#serverLocale: () => Locale;

	/** @param serverLocale Language resolved on the server from the cookie (layout data). */
	constructor(serverLocale: () => Locale) {
		this.#serverLocale = serverLocale;
	}

	get locale(): Locale {
		return this.#chosen ?? this.#serverLocale();
	}

	/** Switches the language without a reload and remembers it for this PC. */
	setLocale(locale: Locale) {
		this.#chosen = locale;
		document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; SameSite=Lax`;
	}

	t = (key: MessageKey, params?: Record<string, string | number>): string =>
		t(getDictionary(this.locale), key, params);

	/** Scrap code description in the active language (see `pickScrapCodeDescription` for fallbacks). */
	scrapCodeDescription = (
		translations: ScrapCodeTranslations | null | undefined,
		stored: string | null | undefined
	): string => pickScrapCodeDescription(translations, stored, this.locale);

	/** Combobox search text of a scrap code: code, active translation and Slovak description. */
	scrapCodeSearchText = (
		code: string,
		translations: ScrapCodeTranslations | null | undefined,
		stored: string | null | undefined
	): string => scrapCodeSearchText(code, translations, stored, this.locale);
}

export function provideI18n(serverLocale: () => Locale): I18n {
	const i18n = new I18n(serverLocale);
	setContext(I18N_CONTEXT, i18n);
	return i18n;
}

export function useI18n(): I18n {
	const i18n = getContext<I18n | undefined>(I18N_CONTEXT);
	if (!i18n) {
		throw new Error(
			'useI18n() needs provideI18n() in a parent layout (only Assembly scan is translated).'
		);
	}
	return i18n;
}
