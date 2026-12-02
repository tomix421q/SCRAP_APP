import type { I18n } from '$lib/i18n/i18n.svelte';
import type { ScrapCodeDef } from '../ScrapManager.svelte';

/** Reason combobox items: label in the active language, search also by code and Slovak description. */
export function scrapCodeOptions(scrapCodes: ScrapCodeDef[] | undefined, i18n: I18n) {
	return (scrapCodes ?? []).map((sc) => {
		const description = i18n.scrapCodeDescription(sc.translations, sc.description);
		return {
			id: sc.code,
			name: description ? `${sc.code} - ${description}` : sc.code,
			searchText: i18n.scrapCodeSearchText(sc.code, sc.translations, sc.description)
		};
	});
}
