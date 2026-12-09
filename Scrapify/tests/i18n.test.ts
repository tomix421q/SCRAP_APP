import { describe, expect, it } from 'vitest';
import { parseLocale, t } from '$lib/utils/i18n';
import { getDictionary } from '$lib/i18n/dictionaries';
import { DEFAULT_LOCALE, LOCALES } from '$lib/i18n/locales';

describe('t', () => {
	const dictionary = {
		greeting: 'Hello',
		ambiguous: 'Code "{barcode}" matches {count} projects'
	};

	it('returns the translation for a known key', () => {
		expect(t(dictionary, 'greeting')).toBe('Hello');
	});

	it('fills params', () => {
		expect(t(dictionary, 'ambiguous', { barcode: 'A1', count: 2 })).toBe(
			'Code "A1" matches 2 projects'
		);
	});

	it('keeps a placeholder without a matching param', () => {
		expect(t(dictionary, 'ambiguous', { barcode: 'A1' })).toBe(
			'Code "A1" matches {count} projects'
		);
	});

	it('ignores params that are not in the text', () => {
		expect(t(dictionary, 'greeting', { unused: 1 })).toBe('Hello');
	});

	it('returns the key when it is missing', () => {
		expect(t<string>(dictionary, 'missing.key')).toBe('missing.key');
	});
});

describe('parseLocale', () => {
	it('accepts a supported locale', () => {
		expect(parseLocale('en', LOCALES, DEFAULT_LOCALE)).toBe('en');
	});

	it('falls back to sk when the cookie is missing', () => {
		expect(parseLocale(undefined, LOCALES, DEFAULT_LOCALE)).toBe('sk');
	});

	it('falls back to sk for an invalid value', () => {
		expect(parseLocale('de', LOCALES, DEFAULT_LOCALE)).toBe('sk');
		expect(parseLocale('EN', LOCALES, DEFAULT_LOCALE)).toBe('sk');
	});
});

describe('dictionaries', () => {
	it('provide every key in every locale', () => {
		const keys = Object.keys(getDictionary('sk')).sort();
		for (const locale of LOCALES) {
			expect(Object.keys(getDictionary(locale)).sort()).toEqual(keys);
		}
	});
});
