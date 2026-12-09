import { describe, expect, it } from 'vitest';
import { pickScrapCodeDescription, scrapCodeSearchText } from '$lib/i18n/scrapCodeDescription';

describe('pickScrapCodeDescription', () => {
	const translations = { sk: 'Škrabanec', en: 'Scratch' };

	it('returns the Slovak translation for sk', () => {
		expect(pickScrapCodeDescription(translations, 'Stored', 'sk')).toBe('Škrabanec');
	});

	it('returns the English translation for en', () => {
		expect(pickScrapCodeDescription(translations, 'Stored', 'en')).toBe('Scratch');
	});

	it('falls back to Slovak when English is missing', () => {
		expect(pickScrapCodeDescription({ sk: 'Škrabanec' }, 'Stored', 'en')).toBe('Škrabanec');
	});

	it('falls back from NE/UK to English first, then Slovak', () => {
		expect(
			pickScrapCodeDescription({ sk: 'Škrabanec', en: 'Scratch', uk: 'Подряпини' }, 'Stored', 'uk')
		).toBe('Подряпини');
		expect(pickScrapCodeDescription({ sk: 'Škrabanec', en: 'Scratch' }, 'Stored', 'ne')).toBe(
			'Scratch'
		);
		expect(pickScrapCodeDescription({ sk: 'Škrabanec', en: ' ' }, 'Stored', 'uk')).toBe(
			'Škrabanec'
		);
		expect(pickScrapCodeDescription({}, 'Stored', 'ne')).toBe('Stored');
	});

	it('falls back to the stored description without translations', () => {
		expect(pickScrapCodeDescription({}, 'Stored', 'en')).toBe('Stored');
		expect(pickScrapCodeDescription({}, 'Stored', 'sk')).toBe('Stored');
	});

	it('treats empty and whitespace-only translations as missing', () => {
		expect(pickScrapCodeDescription({ sk: 'Škrabanec', en: '   ' }, 'Stored', 'en')).toBe(
			'Škrabanec'
		);
		expect(pickScrapCodeDescription({ sk: '', en: '' }, 'Stored', 'en')).toBe('Stored');
		expect(pickScrapCodeDescription({ sk: ' \t ' }, 'Stored', 'sk')).toBe('Stored');
	});

	it('returns an empty string when nothing is available', () => {
		expect(pickScrapCodeDescription({}, null, 'en')).toBe('');
		expect(pickScrapCodeDescription({}, '  ', 'sk')).toBe('');
		expect(pickScrapCodeDescription(undefined, undefined, 'sk')).toBe('');
	});

	it('accepts undefined and null translations', () => {
		expect(pickScrapCodeDescription(undefined, 'Stored', 'en')).toBe('Stored');
		expect(pickScrapCodeDescription(null, 'Stored', 'sk')).toBe('Stored');
	});
});

describe('scrapCodeSearchText', () => {
	it('contains the code, the English and the Slovak text in en mode', () => {
		const text = scrapCodeSearchText('S01', { sk: 'Škrabanec', en: 'Scratch' }, 'Stored', 'en');
		expect(text).toContain('S01');
		expect(text).toContain('Scratch');
		expect(text).toContain('Škrabanec');
	});

	it('has no duplicates in sk mode and keeps the stored description searchable', () => {
		expect(scrapCodeSearchText('S01', { sk: 'Škrabanec', en: 'Scratch' }, 'Stored', 'sk')).toBe(
			'S01 Škrabanec Stored'
		);
		expect(scrapCodeSearchText('S01', { sk: 'Škrabanec' }, 'Škrabanec', 'sk')).toBe(
			'S01 Škrabanec'
		);
	});

	it('falls back to the stored description without duplicates', () => {
		expect(scrapCodeSearchText('S01', null, 'Stored', 'en')).toBe('S01 Stored');
	});

	it('returns only the code when no description exists', () => {
		expect(scrapCodeSearchText('S01', undefined, null, 'en')).toBe('S01');
	});
});
