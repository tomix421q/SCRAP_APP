import { beforeEach, describe, expect, it, vi } from 'vitest';

// Prisma is fully mocked: these tests must never touch a real database.
const prismaMock = vi.hoisted(() => ({
	labelGroup: { findUnique: vi.fn() },
	operator: { findUnique: vi.fn() },
	user: { findUnique: vi.fn() },
	scrapRecord: { createMany: vi.fn() }
}));

vi.mock('@/server/prisma', () => ({ default: prismaMock }));

import { actions } from '../src/routes/(Client)/scandmclabel/+page.server';

const quantityLabel = {
	id: 2,
	code: 'QNT-SCRAP-L1',
	vProject: null,
	groups: [
		{
			id: 20,
			isRebuild: false,
			materials: [{ material: 'PN-20' }],
			scrapCodes: [{ code: 'Q1', description: 'Scratched surface' }]
		},
		{
			id: 21,
			isRebuild: false,
			materials: [{ material: 'PN-21' }],
			scrapCodes: [{ code: 'Q2', description: null }]
		}
	]
};

type Row = {
	groupId: number;
	selectedScrapCode?: string;
	selectedScrapDescription?: string;
	replacementPartMaterial?: string;
	quantity?: number;
};

function saveQuantityScrap(rows: Row[]) {
	const body = new FormData();
	body.set('dmc', 'QNT-SCRAP-L1');
	body.set('labelGroupId', '2');
	body.set('operator', '4321');
	body.set(
		'scrapPayload',
		JSON.stringify(rows.map((row) => ({ groupName: `Group ${row.groupId}`, ...row })))
	);
	return actions.saveQuantityScrap({
		request: new Request('http://localhost/scandmclabel?/saveQuantityScrap', {
			method: 'POST',
			body
		}),
		locals: { locale: 'en' }
	} as never) as Promise<{ status?: number; data?: { success: boolean } }>;
}

const validRow: Row = {
	groupId: 20,
	selectedScrapCode: 'Q1',
	replacementPartMaterial: 'PN-20',
	quantity: 3
};

/** Records written by the only `createMany` call. */
function savedRecords(): Record<string, unknown>[] {
	return prismaMock.scrapRecord.createMany.mock.calls[0][0].data;
}

beforeEach(() => {
	vi.clearAllMocks();
	prismaMock.labelGroup.findUnique.mockResolvedValue(quantityLabel);
	prismaMock.operator.findUnique.mockResolvedValue({ fullName: 'Test Operator' });
	prismaMock.user.findUnique.mockResolvedValue(null);
	prismaMock.scrapRecord.createMany.mockResolvedValue({ count: 1 });
});

describe('saveQuantityScrap checks the part number and scrap code against the part group', () => {
	it.each([
		['a part number of another part group', { replacementPartMaterial: 'PN-21' }],
		['an unknown part number', { replacementPartMaterial: 'PN-404' }],
		['no part number', { replacementPartMaterial: undefined }],
		['a scrap code of another part group', { selectedScrapCode: 'Q2' }],
		['an unknown scrap code', { selectedScrapCode: 'X9' }]
	])('rejects %s and saves nothing', async (_case, change) => {
		const result = await saveQuantityScrap([{ ...validRow, ...change }]);

		expect(result.status).toBe(400);
		expect(result.data?.success).toBe(false);
		expect(prismaMock.scrapRecord.createMany).not.toHaveBeenCalled();
	});

	it('saves nothing when only one of several rows is invalid', async () => {
		const result = await saveQuantityScrap([
			validRow,
			{ groupId: 21, selectedScrapCode: 'Q1', replacementPartMaterial: 'PN-21', quantity: 1 }
		]);

		expect(result.status).toBe(400);
		expect(prismaMock.scrapRecord.createMany).not.toHaveBeenCalled();
	});

	it('saves a valid quantity scrap with the scrap code description from the DB', async () => {
		const result = await saveQuantityScrap([
			{ ...validRow, selectedScrapDescription: 'Typed in the browser' },
			{ groupId: 21, selectedScrapCode: 'Q2', replacementPartMaterial: 'PN-21', quantity: 5 }
		]);

		expect(result).toMatchObject({ success: true });
		expect(savedRecords()).toMatchObject([
			{
				partGroupId: 20,
				scrapCode: 'Q1',
				scrapCodeDescription: 'Scratched surface',
				replacementPartMaterial: 'PN-20',
				quantity: 3
			},
			{
				partGroupId: 21,
				scrapCode: 'Q2',
				scrapCodeDescription: null,
				replacementPartMaterial: 'PN-21',
				quantity: 5
			}
		]);
	});
});
