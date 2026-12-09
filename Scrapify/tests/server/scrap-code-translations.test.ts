import { beforeEach, describe, expect, it, vi } from 'vitest';

// Prisma is fully mocked: these tests must never touch a real database.
const prismaMock = vi.hoisted(() => ({
	vScrapCodes: { findMany: vi.fn() }
}));

vi.mock('@/server/prisma', () => ({ default: prismaMock }));

// Fixed NE/UK repo descriptions, so the tests do not depend on the real translation data.
vi.mock('$lib/i18n/scrapCodeDescriptions.json', () => ({
	default: {
		A1: { ne: 'खरोच', uk: 'Подряпини' },
		J5: { ne: 'छाप', uk: 'Відбиток' }
	}
}));

import {
	loadScrapCodeTranslations,
	withScrapCodeTranslations
} from '$lib/server/scrapCodeTranslations';

type Row = {
	Reason_Code: string;
	Reason_Description_SK: string | null;
	Reason_Description_EN: string | null;
};

function mockRows(rows: Row[]) {
	prismaMock.vScrapCodes.findMany.mockResolvedValue(rows);
}

beforeEach(() => {
	vi.clearAllMocks();
	mockRows([]);
});

describe('loadScrapCodeTranslations', () => {
	it('does not query the DB for empty input', async () => {
		const result = await loadScrapCodeTranslations([]);
		expect(result.size).toBe(0);
		expect(prismaMock.vScrapCodes.findMany).not.toHaveBeenCalled();
	});

	it('does not query the DB when only null/undefined/empty codes are given', async () => {
		const result = await loadScrapCodeTranslations([null, undefined, '']);
		expect(result.size).toBe(0);
		expect(prismaMock.vScrapCodes.findMany).not.toHaveBeenCalled();
	});

	it('queries once with unique non-null codes and selects only three columns', async () => {
		await loadScrapCodeTranslations(['A1', null, 'B2', 'A1', undefined, 'B2']);
		expect(prismaMock.vScrapCodes.findMany).toHaveBeenCalledTimes(1);
		expect(prismaMock.vScrapCodes.findMany).toHaveBeenCalledWith({
			where: { Reason_Code: { in: ['A1', 'B2'] } },
			select: { Reason_Code: true, Reason_Description_SK: true, Reason_Description_EN: true }
		});
	});

	it('maps rows and leaves out empty/null columns', async () => {
		mockRows([
			{ Reason_Code: 'A1', Reason_Description_SK: 'Škrabanec', Reason_Description_EN: 'Scratch' },
			{ Reason_Code: 'B2', Reason_Description_SK: 'Prasklina', Reason_Description_EN: null },
			{ Reason_Code: 'C3', Reason_Description_SK: '', Reason_Description_EN: 'Dent' },
			{ Reason_Code: 'D4', Reason_Description_SK: null, Reason_Description_EN: '' }
		]);
		const result = await loadScrapCodeTranslations(['A1', 'B2', 'C3', 'D4']);
		expect(result.get('A1')).toEqual({
			sk: 'Škrabanec',
			en: 'Scratch',
			ne: 'खरोच',
			uk: 'Подряпини'
		});
		expect(result.get('B2')).toEqual({ sk: 'Prasklina' });
		expect(result.get('B2')).not.toHaveProperty('en');
		expect(result.get('C3')).toEqual({ en: 'Dent' });
		expect(result.get('C3')).not.toHaveProperty('sk');
		expect(result.get('D4')).toEqual({});
	});

	it('merges several view rows of one code, keeping the first non-blank text per language', async () => {
		mockRows([
			{ Reason_Code: 'B2', Reason_Description_SK: 'Prasklina', Reason_Description_EN: null },
			{ Reason_Code: 'B2', Reason_Description_SK: null, Reason_Description_EN: '  ' },
			{ Reason_Code: 'B2', Reason_Description_SK: 'Iná', Reason_Description_EN: 'Crack' }
		]);
		const result = await loadScrapCodeTranslations(['B2']);
		expect(result.get('B2')).toEqual({ sk: 'Prasklina', en: 'Crack' });
	});

	it('adds NE/UK from the repo JSON, also for codes missing in the view', async () => {
		const result = await loadScrapCodeTranslations(['J5', 'X9']);
		expect(result.get('J5')).toEqual({ ne: 'छाप', uk: 'Відбиток' });
		expect(result.has('X9')).toBe(false);
	});

	it('keeps working with NE/UK only when the view query fails', async () => {
		const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
		prismaMock.vScrapCodes.findMany.mockRejectedValue(new Error('Invalid column name'));
		const result = await loadScrapCodeTranslations(['A1', 'B2']);
		expect(result.get('A1')).toEqual({ ne: 'खरोच', uk: 'Подряпини' });
		expect(result.has('B2')).toBe(false);
		expect(consoleError).toHaveBeenCalledOnce();
		consoleError.mockRestore();
	});
});

describe('withScrapCodeTranslations', () => {
	type ScanLabelGroups = Parameters<typeof withScrapCodeTranslations>[0];
	// Fixtures carry only the fields the function reads; the rest of the Prisma payload is irrelevant here.
	const asLabelGroups = (value: unknown) => value as ScanLabelGroups;

	const labelGroups = asLabelGroups([
		{
			id: 1,
			name: 'Label 1',
			groups: [
				{
					id: 10,
					title: 'G10',
					scrapCodes: [
						{ code: 'A1', description: 'a' },
						{ code: 'B2', description: 'b' }
					]
				},
				{ id: 11, title: 'G11', scrapCodes: [{ code: 'X9', description: 'x' }] }
			]
		},
		{
			id: 2,
			name: 'Label 2',
			groups: [{ id: 20, title: 'G20', scrapCodes: [{ code: 'A1', description: 'a2' }] }]
		}
	]);

	it('runs a single query for all labels and groups', async () => {
		await withScrapCodeTranslations(labelGroups);
		expect(prismaMock.vScrapCodes.findMany).toHaveBeenCalledTimes(1);
		expect(prismaMock.vScrapCodes.findMany.mock.calls[0][0].where).toEqual({
			Reason_Code: { in: ['A1', 'B2', 'X9'] }
		});
	});

	it('attaches translations to every scrap code, {} for codes missing in the view', async () => {
		mockRows([
			{ Reason_Code: 'A1', Reason_Description_SK: 'Škrabanec', Reason_Description_EN: 'Scratch' },
			{ Reason_Code: 'B2', Reason_Description_SK: 'Prasklina', Reason_Description_EN: null }
		]);
		const result = await withScrapCodeTranslations(labelGroups);
		expect(result).toEqual([
			{
				id: 1,
				name: 'Label 1',
				groups: [
					{
						id: 10,
						title: 'G10',
						scrapCodes: [
							{
								code: 'A1',
								description: 'a',
								translations: { sk: 'Škrabanec', en: 'Scratch', ne: 'खरोच', uk: 'Подряпини' }
							},
							{ code: 'B2', description: 'b', translations: { sk: 'Prasklina' } }
						]
					},
					{ id: 11, title: 'G11', scrapCodes: [{ code: 'X9', description: 'x', translations: {} }] }
				]
			},
			{
				id: 2,
				name: 'Label 2',
				groups: [
					{
						id: 20,
						title: 'G20',
						scrapCodes: [
							{
								code: 'A1',
								description: 'a2',
								translations: { sk: 'Škrabanec', en: 'Scratch', ne: 'खरोच', uk: 'Подряпини' }
							}
						]
					}
				]
			}
		]);
	});

	it('does not query the DB when there are no scrap codes', async () => {
		const result = await withScrapCodeTranslations(
			asLabelGroups([{ id: 3, groups: [{ id: 30, scrapCodes: [] }] }])
		);
		expect(prismaMock.vScrapCodes.findMany).not.toHaveBeenCalled();
		expect(result).toEqual([{ id: 3, groups: [{ id: 30, scrapCodes: [] }] }]);
	});
});
