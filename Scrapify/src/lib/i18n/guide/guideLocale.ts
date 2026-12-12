import { parseLocale } from '$lib/utils/i18n';

/** Languages of the admin guide. Independent of the Assembly scan languages and the `locale` cookie. */
export const GUIDE_LOCALES = ['sk', 'en'] as const;

export type GuideLocale = (typeof GUIDE_LOCALES)[number];

/** URL query parameter that switches the guide language. */
export const GUIDE_LANG_PARAM = 'lang';

/** The guide always opens in Slovak; only `?lang=en` switches it to English. */
export function guideLocale(lang: string | null | undefined): GuideLocale {
	return parseLocale(lang, GUIDE_LOCALES, 'sk');
}

/** Stable chapter anchors: forms and colleagues link to `/admin/guide#<id>`. */
export type GuideChapterId =
	| 'flow'
	| 'new-project'
	| 'mask'
	| 'part-group-settings'
	| 'qad-identity';

/** Props every chapter body component receives from the guide page. */
export interface GuideChapterProps {
	locale: GuideLocale;
}

/** One part of the guide dictionary (a chapter or the page frame), with a text per locale. */
export type GuideSection<K extends string = string> = Record<GuideLocale, Record<K, string>>;

/**
 * Defines a guide dictionary section with Slovak as the source.
 * The English dictionary is typed from the Slovak keys, so a missing or extra key fails `npm run check`.
 */
export function defineGuideSection<const S extends Record<string, string>>(
	sk: S,
	en: { [K in keyof S]: string }
): GuideSection<keyof S & string> {
	return { sk, en };
}
