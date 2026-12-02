import { t } from '$lib/utils/i18n';
import { getDictionary, type MessageKey } from './dictionaries';
import type { Locale } from './locales';

/** Translates a message key on the server (form actions, load functions) for the request locale. */
export function translate(
	locale: Locale,
	key: MessageKey,
	params?: Record<string, string | number>
): string {
	return t(getDictionary(locale), key, params);
}
