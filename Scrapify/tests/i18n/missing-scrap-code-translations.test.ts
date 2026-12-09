import { describe, expect, it } from 'vitest';
import {
	findMissingScrapCodeTranslations,
	formatMissingReport,
	type ScrapCodeViewRow
} from '$lib/i18n/missingScrapCodeTranslations';

const row = (code: string, extra: Partial<ScrapCodeViewRow> = {}): ScrapCodeViewRow => ({
	Reason_Code: code,
	Reason_Description: 'Original',
	Reason_Description_SK: 'Popis',
	Reason_Description_EN: 'Description',
	Reason_Process_EN: 'Painting',
	...extra
});

describe('findMissingScrapCodeTranslations', () => {
	it('reports nothing when every used code has SK and EN', () => {
		const result = findMissingScrapCodeTranslations(
			[
				{ code: 'A1', partGroup: 'PG1' },
				{ code: 'A2', partGroup: 'PG1' }
			],
			[row('A1'), row('A2'), row('UNUSED', { Reason_Description_SK: null })]
		);
		expect(result).toEqual([]);
	});

	it('ignores view rows that no part group uses', () => {
		expect(
			findMissingScrapCodeTranslations([], [row('A1', { Reason_Description_EN: null })])
		).toEqual([]);
	});

	it('detects each kind of problem, treating blank strings as missing', () => {
		const result = findMissingScrapCodeTranslations(
			[
				{ code: 'NOSK', partGroup: 'PG' },
				{ code: 'NOEN', partGroup: 'PG' },
				{ code: 'NONE', partGroup: 'PG' },
				{ code: 'GONE', partGroup: 'PG', description: 'Stored text' }
			],
			[
				row('NOSK', { Reason_Description_SK: '  ' }),
				row('NOEN', { Reason_Description_EN: null }),
				row('NONE', { Reason_Description_SK: '', Reason_Description_EN: null })
			]
		);
		expect(result.map((item) => [item.code, item.problem])).toEqual([
			['GONE', 'not-in-view'],
			['NOEN', 'missing-en'],
			['NONE', 'missing-sk-en'],
			['NOSK', 'missing-sk']
		]);
		expect(result[0].description).toBe('Stored text');
		expect(result[1].process).toBe('Painting');
	});

	it('lists each part group once, with its project, sorted', () => {
		const [item] = findMissingScrapCodeTranslations(
			[
				{ code: 'X', partGroup: 'B', vProject: 'P1' },
				{ code: 'X', partGroup: 'A' },
				{ code: 'X', partGroup: 'B', vProject: 'P1' }
			],
			[]
		);
		expect(item.partGroups).toEqual(['A', 'B (P1)']);
	});
});

describe('formatMissingReport', () => {
	it('reports zero missing codes', () => {
		expect(formatMissingReport([], 12)).toContain('Nič nechýba');
	});

	it('lists code, problem, description, process and part groups', () => {
		const missing = findMissingScrapCodeTranslations(
			[{ code: 'A1', partGroup: 'PG1', vProject: 'P1' }],
			[row('A1', { Reason_Description_EN: null })]
		);
		const report = formatMissingReport(missing, 5);
		expect(report).toContain('1 z 5');
		expect(report).toContain('A1 – chýba EN popis');
		expect(report).toContain('Popis: Original');
		expect(report).toContain('Proces: Painting');
		expect(report).toContain('Part groups: PG1 (P1)');
	});
});

describe('NE/UK descriptions from the repo JSON', () => {
	const usages = [{ code: 'A1', partGroup: 'PG1' }];

	it('is not checked when no repo descriptions are passed', () => {
		expect(findMissingScrapCodeTranslations(usages, [row('A1')])).toEqual([]);
	});

	it('reports a code that has no NE/UK description even though SK/EN exist', () => {
		const [item] = findMissingScrapCodeTranslations(usages, [row('A1')], {});
		expect(item.problem).toBeNull();
		expect(item.missingRepoLanguages).toEqual(['ne', 'uk']);
		expect(formatMissingReport([item], 1)).toContain('A1 – chýba NE popis, chýba UK popis');
	});

	it('reports only the language that is still missing', () => {
		const [item] = findMissingScrapCodeTranslations(usages, [row('A1')], {
			A1: { ne: 'x', uk: ' ' }
		});
		expect(item.missingRepoLanguages).toEqual(['uk']);
	});

	it('reports nothing when SK, EN, NE and UK are all present', () => {
		expect(
			findMissingScrapCodeTranslations(usages, [row('A1')], { A1: { ne: 'x', uk: 'y' } })
		).toEqual([]);
	});
});
