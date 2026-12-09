import { beforeEach, describe, expect, it, vi } from 'vitest';

// Prisma is fully mocked: these tests must never touch a real database.
const prismaMock = vi.hoisted(() => ({
	cunNokPart: { create: vi.fn() }
}));
const findCardHolderMock = vi.hoisted(() => vi.fn());

vi.mock('@/server/prisma', () => ({ default: prismaMock }));
vi.mock('@/server/cardHolder', () => ({ findCardHolder: findCardHolderMock }));

import { actions } from '../../src/routes/(Client)/cun/+page.server';
import type { Locale } from '$lib/i18n/locales';

const validFields = {
	scan: 'MY0617711-9L41',
	operator: '12345',
	cavity: '2',
	defects: JSON.stringify([
		{ section: 'L', defectKey: 'bubble.alongSeam' },
		{ section: 'M', defectKey: 'orangeSkin' }
	])
};

function save(fields: Record<string, string>, locale: Locale = 'en') {
	const body = new FormData();
	for (const [key, value] of Object.entries(fields)) body.set(key, value);
	const request = new Request('http://localhost/cun?/save', { method: 'POST', body });
	return actions.save({ request, locals: { locale } } as never) as Promise<{
		status?: number;
		data?: { success: boolean; message: string; error?: unknown };
		success?: boolean;
	}>;
}

beforeEach(() => {
	vi.resetAllMocks();
	vi.spyOn(console, 'error').mockImplementation(() => {});
	findCardHolderMock.mockResolvedValue({ fullName: 'Jan Novak' });
});

describe('CUN save action', () => {
	it('creates the part with its defects, project and material taken from the part number', async () => {
		prismaMock.cunNokPart.create.mockResolvedValue({ id: 1 });

		const result = await save({ ...validFields, scan: 'BL;my0617711-9l41;[S1]' });

		expect(result.success).toBe(true);
		expect(prismaMock.cunNokPart.create).toHaveBeenCalledOnce();
		expect(prismaMock.cunNokPart.create).toHaveBeenCalledWith({
			data: {
				scan: 'BL;my0617711-9l41;[S1]',
				partNumber: 'MY0617711-9L41',
				project: 'W520',
				material: 'SOFTORINO',
				cavity: 2,
				createdBy: '12345',
				defects: {
					create: [
						{ section: 'L', defectKey: 'bubble.alongSeam' },
						{ section: 'M', defectKey: 'orangeSkin' }
					]
				}
			}
		});
	});

	it.each([
		['unknown part number', { scan: 'MY0000000-0000' }],
		['cavity 3', { cavity: '3' }],
		['no defects', { defects: '[]' }],
		['malformed defects', { defects: 'not json' }],
		['invalid defect key', { defects: JSON.stringify([{ section: 'L', defectKey: 'nope' }]) }],
		['invalid section', { defects: JSON.stringify([{ section: 'X', defectKey: 'orangeSkin' }]) }],
		[
			'group with details but no detail',
			{
				defects: JSON.stringify([{ section: 'L', defectKey: 'bubble' }])
			}
		],
		[
			'duplicate section and key',
			{
				defects: JSON.stringify([
					{ section: 'L', defectKey: 'orangeSkin' },
					{ section: 'L', defectKey: 'orangeSkin' }
				])
			}
		],
		['non-numeric operator', { operator: 'abc' }],
		['empty scan', { scan: '  ' }]
	])('rejects %s with 400 and no write', async (_name, override) => {
		const result = await save({ ...validFields, ...override });

		expect(result.status).toBe(400);
		expect(result.data?.success).toBe(false);
		expect(prismaMock.cunNokPart.create).not.toHaveBeenCalled();
	});

	it('allows the same defect key in different sections', async () => {
		prismaMock.cunNokPart.create.mockResolvedValue({ id: 1 });

		const result = await save({
			...validFields,
			defects: JSON.stringify([
				{ section: 'L', defectKey: 'orangeSkin' },
				{ section: 'R', defectKey: 'orangeSkin' }
			])
		});

		expect(result.success).toBe(true);
	});

	it('translates the unknown label message', async () => {
		const sk = await save({ ...validFields, scan: 'XYZ' }, 'sk');
		const en = await save({ ...validFields, scan: 'XYZ' }, 'en');

		expect(sk.data?.message).toBe('Neznámy štítok');
		expect(en.data?.message).toBe('Unknown label');
	});

	it('translates field errors into the request language', async () => {
		const result = await save({ ...validFields, defects: '[]' }, 'sk');

		expect(result.data?.error).toEqual({ defects: ['Pridajte aspoň jednu chybu.'] });
	});

	it('rejects a card that is not in the register with 403 and no write', async () => {
		findCardHolderMock.mockResolvedValue(null);

		const result = await save(validFields, 'en');

		expect(findCardHolderMock).toHaveBeenCalledWith(12345);
		expect(result.status).toBe(403);
		expect(result.data?.success).toBe(false);
		expect(prismaMock.cunNokPart.create).not.toHaveBeenCalled();
	});

	it('returns 500 without a write when the card lookup fails', async () => {
		findCardHolderMock.mockRejectedValue(new Error('db down'));

		const result = await save(validFields, 'en');

		expect(result.status).toBe(500);
		expect(prismaMock.cunNokPart.create).not.toHaveBeenCalled();
	});

	it('returns 500 with a translated message when the database fails', async () => {
		prismaMock.cunNokPart.create.mockRejectedValue(new Error('db down'));

		const result = await save(validFields, 'en');

		expect(result.status).toBe(500);
		expect(result.data?.message).toBe('Failed to save the part to the database.');
	});
});
