import { describe, expect, it } from 'vitest';
import { GUIDE_LOCALES, guideLocale } from '$lib/i18n/guide/guideLocale';
import { GUIDE_SECTIONS } from '$lib/i18n/guide';

describe('guideLocale', () => {
	it('returns en for lang=en', () => {
		expect(guideLocale('en')).toBe('en');
	});

	it('returns sk for lang=sk', () => {
		expect(guideLocale('sk')).toBe('sk');
	});

	it('falls back to sk when lang is missing', () => {
		expect(guideLocale(null)).toBe('sk');
		expect(guideLocale(undefined)).toBe('sk');
		expect(guideLocale('')).toBe('sk');
	});

	it('falls back to sk for an invalid lang', () => {
		expect(guideLocale('de')).toBe('sk');
		expect(guideLocale('EN')).toBe('sk');
		expect(guideLocale('ne')).toBe('sk');
	});
});

describe('guide dictionaries', () => {
	it.each(Object.entries(GUIDE_SECTIONS))('%s has the same keys in every locale', (_, section) => {
		const keys = Object.keys(section.sk).sort();
		for (const locale of GUIDE_LOCALES) {
			expect(Object.keys(section[locale]).sort()).toEqual(keys);
		}
	});

	it.each(Object.entries(GUIDE_SECTIONS))('%s has no empty text', (_, section) => {
		for (const locale of GUIDE_LOCALES) {
			for (const [key, text] of Object.entries(section[locale])) {
				expect(text.trim(), `${locale}.${key}`).not.toBe('');
			}
		}
	});
});
