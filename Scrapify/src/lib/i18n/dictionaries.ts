import sk from './sk.json';
import en from './en.json';
import ne from './ne.json';
import uk from './uk.json';
import type { Locale } from './locales';

/** Every translation key; derived from the Slovak source dictionary. */
export type MessageKey = keyof typeof sk;

type Dictionary = Record<MessageKey, string>;

// Typed as Dictionary, so a key missing in `en.json` (or any later language) fails `npm run check`.
const dictionaries: Record<Locale, Dictionary> = { sk, en, ne, uk };

export function getDictionary(locale: Locale): Dictionary {
	return dictionaries[locale];
}
