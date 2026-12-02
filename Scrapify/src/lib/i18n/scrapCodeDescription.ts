import { DEFAULT_LOCALE, type Locale } from './locales';

/** Scrap code description per language, as provided by the `vScrapCodes` view. */
export type ScrapCodeTranslations = Partial<Record<Locale, string>>;

function nonBlank(value: string | null | undefined): string | undefined {
	return value?.trim() ? value : undefined;
}

/**
 * Languages tried in order for `locale`. NE/UK operators understand English better than Slovak,
 * so they fall back to English first; English falls back to Slovak.
 */
function fallbackChain(locale: Locale): Locale[] {
	const chain: Locale[] = [locale];
	if (locale !== DEFAULT_LOCALE && locale !== 'en') chain.push('en');
	if (locale !== DEFAULT_LOCALE) chain.push(DEFAULT_LOCALE);
	return chain;
}

/**
 * Description of a scrap code to show in `locale`.
 * Falls back along `fallbackChain` (NE/UK → EN → SK, EN → SK), then to the description stored
 * with the data (`PartGroupScrapCodes.description` or `ScrapRecord.scrapCodeDescription`).
 */
export function pickScrapCodeDescription(
	translations: ScrapCodeTranslations | null | undefined,
	stored: string | null | undefined,
	locale: Locale
): string {
	for (const candidate of fallbackChain(locale)) {
		const text = nonBlank(translations?.[candidate]);
		if (text) return text;
	}
	return nonBlank(stored) ?? '';
}

/**
 * Text the reason combobox searches in: code, active translation, the Slovak description and the
 * stored (original) description, so operators can still find a reason by its old wording.
 */
export function scrapCodeSearchText(
	code: string,
	translations: ScrapCodeTranslations | null | undefined,
	stored: string | null | undefined,
	locale: Locale
): string {
	const parts = [
		code,
		pickScrapCodeDescription(translations, stored, locale),
		pickScrapCodeDescription(translations, stored, DEFAULT_LOCALE),
		nonBlank(stored) ?? ''
	];
	return [...new Set(parts.filter(Boolean))].join(' ');
}
