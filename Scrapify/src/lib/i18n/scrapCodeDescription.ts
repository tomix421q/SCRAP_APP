import { DEFAULT_LOCALE, type Locale } from './locales';

/** Scrap code description per language, as provided by the `vScrapCodes` view. */
export type ScrapCodeTranslations = Partial<Record<Locale, string>>;

function nonBlank(value: string | null | undefined): string | undefined {
	return value?.trim() ? value : undefined;
}

/**
 * Description of a scrap code to show in `locale`.
 * Falls back to the Slovak translation, then to the description stored with the data
 * (`PartGroupScrapCodes.description` or `ScrapRecord.scrapCodeDescription`).
 */
export function pickScrapCodeDescription(
	translations: ScrapCodeTranslations | null | undefined,
	stored: string | null | undefined,
	locale: Locale
): string {
	return (
		nonBlank(translations?.[locale]) ??
		nonBlank(translations?.[DEFAULT_LOCALE]) ??
		nonBlank(stored) ??
		''
	);
}

/** Text the reason combobox searches in: code, active translation and the Slovak description. */
export function scrapCodeSearchText(
	code: string,
	translations: ScrapCodeTranslations | null | undefined,
	stored: string | null | undefined,
	locale: Locale
): string {
	const parts = [
		code,
		pickScrapCodeDescription(translations, stored, locale),
		pickScrapCodeDescription(translations, stored, DEFAULT_LOCALE)
	];
	return [...new Set(parts.filter(Boolean))].join(' ');
}
