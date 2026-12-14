import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeScrapCodesFindMany } from './fakes/scrapCodesView';

// Prisma and auth are fully mocked: these tests must never touch a real database.
const prismaMock = vi.hoisted(() => ({
	scrapRecord: {
		findMany: vi.fn(),
		count: vi.fn(),
		aggregate: vi.fn()
	},
	user: { findUnique: vi.fn(), findMany: vi.fn() },
	operator: { findMany: vi.fn() },
	partGroup: { findMany: vi.fn() },
	vScrapCodes: { findMany: vi.fn() }
}));

vi.mock('@/server/prisma', () => ({ default: prismaMock }));
vi.mock('@/auth/auth', () => ({
	auth: { api: { getSession: vi.fn(async () => null) } }
}));

import { load } from '../src/routes/(Client)/scrapRecords/+page.server';

type Where = { AND: unknown[] };

async function runLoad(query: string) {
	const url = new URL(`http://localhost/scrapRecords?${query}`);
	const request = new Request(url);
	return load({ url, request } as never);
}

async function expectStatus(query: string, status: number) {
	await expect(runLoad(query)).rejects.toMatchObject({ status });
}

function findManyWhere(): Where {
	return prismaMock.scrapRecord.findMany.mock.calls[0][0].where;
}

/** `partGroup.findMany` calls that load part group name options (not the projects filter list). */
function partGroupOptionCalls(): { where: unknown }[] {
	return prismaMock.partGroup.findMany.mock.calls
		.map((call) => call[0])
		.filter((args) => args?.select?.name);
}

/** `where` of every `count` call: [current category, rebuild, scrap, quantity]. */
function countWheres(): Where[] {
	return prismaMock.scrapRecord.count.mock.calls.map((call) => call[0].where);
}

beforeEach(() => {
	vi.clearAllMocks();
	prismaMock.scrapRecord.findMany.mockResolvedValue([]);
	prismaMock.scrapRecord.count.mockResolvedValue(0);
	prismaMock.scrapRecord.aggregate.mockResolvedValue({ _sum: { quantity: null } });
	prismaMock.partGroup.findMany.mockResolvedValue([]);
	prismaMock.vScrapCodes.findMany.mockResolvedValue([]);
	prismaMock.user.findUnique.mockResolvedValue(null);
	prismaMock.operator.findMany.mockResolvedValue([]);
	prismaMock.user.findMany.mockResolvedValue([]);
});

describe('scrapRecords load: part group and scrap code options', () => {
	it('without a project loads no options, so the lists stay small', async () => {
		const data = await runLoad('');
		expect(partGroupOptionCalls()).toHaveLength(0);
		expect(prismaMock.vScrapCodes.findMany).not.toHaveBeenCalled();
		expect(data).toMatchObject({ partGroups: [], scrapCodeOptions: [] });
	});

	it('with a project loads only that project options', async () => {
		prismaMock.partGroup.findMany.mockResolvedValue([{ name: 'Bumper' }]);
		prismaMock.vScrapCodes.findMany.mockImplementation(
			fakeScrapCodesFindMany([
				{ Reason_Code: 'S1', Reason_Description: 'Crack', Reason_Project: 'X540' },
				{ Reason_Code: 'S2', Reason_Description: 'Seam', Reason_Project: 'X540/W520 MF' },
				{ Reason_Code: 'S3', Reason_Description: 'Bubble', Reason_Project: 'W206' }
			])
		);
		const data = await runLoad('project=X540');
		expect(partGroupOptionCalls()).toEqual([
			expect.objectContaining({ where: { vProject: 'X540' } })
		]);
		expect(data).toMatchObject({
			partGroups: ['Bumper'],
			scrapCodeOptions: [
				{ id: 'S1', code: 'S1', name: 'Crack' },
				{ id: 'S2', code: 'S2', name: 'Seam' }
			]
		});
	});

	it('a part group or scrap code filter without a project still filters records', async () => {
		await runLoad('partGroup=Bumper&scrapCode=S1');
		expect(findManyWhere().AND).toEqual([
			{ scrapCode: { contains: 'S1' } },
			{ partGroup: { is: { name: { contains: 'Bumper' } } } }
		]);
	});
});

describe('scrapRecords load: existing filters', () => {
	it('without filters queries all records, newest first, first page', async () => {
		const data = await runLoad('');
		expect(prismaMock.scrapRecord.findMany).toHaveBeenCalledWith({
			where: { AND: [] },
			include: { partGroup: true },
			orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
			skip: 0,
			take: 100
		});
		expect(data).toMatchObject({ category: 'all', totalRecords: 0, canDelete: false });
	});

	it('maps text filters, project and date range (exclusive upper bound +60 s)', async () => {
		await runLoad(
			'dmc=%20ABC%20&scrapCode=S1&partGroup=Bumper&project=PRJ1&createdBy=john' +
				'&dateFrom=2026-01-01T08:00&dateTo=2026-01-02T08:00&page=2'
		);
		const dateTo = new Date('2026-01-02T08:00');
		expect(findManyWhere().AND).toEqual([
			{ dmc: { contains: 'ABC' } },
			{ scrapCode: { contains: 'S1' } },
			{ partGroup: { is: { name: { contains: 'Bumper' } } } },
			{ partGroup: { is: { vProject: 'PRJ1' } } },
			{ createdBy: { contains: 'john' } },
			{
				createdAt: {
					gte: new Date('2026-01-01T08:00'),
					lt: new Date(dateTo.getTime() + 60_000)
				}
			}
		]);
		expect(prismaMock.scrapRecord.findMany.mock.calls[0][0]).toMatchObject({ skip: 100 });
	});

	it('maps otherComponent and exported filters', async () => {
		await runLoad('otherComponent=true&exported=false');
		expect(findManyWhere().AND).toEqual([
			{ isOtherComponent: true },
			{ OR: [{ QADExported: false }, { QADExported: null }] }
		]);
	});

	it('splits categories by quantity scrap label prefix and rebuild flag', async () => {
		await runLoad('category=rebuild&dmc=X');
		const [current, rebuild, scrap, quantity] = countWheres();
		const notQuantity = { NOT: { dmc: { startsWith: 'QNT-SCRAP-' } } };
		expect(rebuild.AND).toEqual([{ dmc: { contains: 'X' } }, notQuantity, { isRebuild: true }]);
		expect(scrap.AND).toEqual([{ dmc: { contains: 'X' } }, notQuantity, { isRebuild: false }]);
		expect(quantity.AND).toEqual([
			{ dmc: { contains: 'X' } },
			{ dmc: { startsWith: 'QNT-SCRAP-' } }
		]);
		expect(current).toEqual(rebuild);
		expect(findManyWhere()).toEqual(rebuild);
	});

	it('maps otherComponent=false and exported=true', async () => {
		await runLoad('otherComponent=false&exported=true');
		expect(findManyWhere().AND).toEqual([{ isOtherComponent: false }, { QADExported: true }]);
	});

	it('quantity category queries only quantity scrap labels, sums use the same where', async () => {
		await runLoad('category=quantity');
		const quantityWhere = { AND: [{ dmc: { startsWith: 'QNT-SCRAP-' } }] };
		expect(findManyWhere()).toEqual(quantityWhere);
		const aggregateWheres = prismaMock.scrapRecord.aggregate.mock.calls.map(
			(call) => call[0].where
		);
		// [current category, rebuild, scrap, quantity]
		expect(aggregateWheres[0]).toEqual(quantityWhere);
		expect(aggregateWheres[3]).toEqual(quantityWhere);
		expect(aggregateWheres).toEqual(countWheres());
	});

	it.each([
		['invalid date', 'dateFrom=not-a-date'],
		['start after end', 'dateFrom=2026-02-01T00:00&dateTo=2026-01-01T00:00'],
		['invalid boolean', 'otherComponent=maybe'],
		['invalid exported', 'exported=1'],
		['invalid category', 'category=other']
	])('rejects %s with 400', async (_name, query) => {
		await expectStatus(query, 400);
	});
});

describe('scrapRecords load: other variant and replacement part filters', () => {
	it('otherVariant=true keeps scrap and rebuild records with a replacement part', async () => {
		await runLoad('otherVariant=true');
		expect(findManyWhere().AND).toEqual([
			{ NOT: { dmc: { startsWith: 'QNT-SCRAP-' } } },
			{ replacementPartMaterial: { not: null } },
			{ NOT: { replacementPartMaterial: '' } }
		]);
	});

	it('otherVariant=false keeps records without a replacement part and every quantity scrap', async () => {
		await runLoad('otherVariant=false');
		expect(findManyWhere().AND).toEqual([
			{
				OR: [
					{ dmc: { startsWith: 'QNT-SCRAP-' } },
					{ replacementPartMaterial: null },
					{ replacementPartMaterial: '' }
				]
			}
		]);
	});

	it('rejects an invalid otherVariant value with 400', async () => {
		await expectStatus('otherVariant=yes', 400);
	});

	it('replacementPart searches the trimmed part number', async () => {
		await runLoad('replacementPart=%20%2012345%20');
		expect(findManyWhere().AND).toEqual([{ replacementPartMaterial: { contains: '12345' } }]);
	});

	it('payloadRecId finds the records of one save by the exact trimmed ID', async () => {
		await runLoad('payloadRecId=%20cbef8b86-347b-4a86-8f55-f48ed5fe7bb5%20');
		expect(findManyWhere().AND).toEqual([{ payloadRecId: 'cbef8b86-347b-4a86-8f55-f48ed5fe7bb5' }]);
	});

	it.each(['CBEF8B86', 'not-a-uuid', 'cbef8b86-347b-4a86-8f55-f48ed5fe7bb5x'])(
		'rejects an incomplete or invalid payloadRecId %s with 400',
		async (value) => {
			await expectStatus(`payloadRecId=${value}`, 400);
		}
	);

	it('new filters also narrow every category summary', async () => {
		await runLoad('otherVariant=false&replacementPart=777');
		const expected = [
			{
				OR: [
					{ dmc: { startsWith: 'QNT-SCRAP-' } },
					{ replacementPartMaterial: null },
					{ replacementPartMaterial: '' }
				]
			},
			{ replacementPartMaterial: { contains: '777' } }
		];
		for (const where of countWheres()) {
			expect(where.AND.slice(0, 2)).toEqual(expected);
		}
		expect(countWheres()).toHaveLength(4);
	});
});

describe('scrapRecords load: operator names', () => {
	it('maps createdBy card ids of the listed records to operator names', async () => {
		prismaMock.scrapRecord.findMany.mockResolvedValue([
			{ id: 1, createdBy: '106605' },
			{ id: 2, createdBy: '106605' },
			{ id: 3, createdBy: 'admin@firm' }
		]);
		prismaMock.operator.findMany.mockResolvedValue([{ cardId: 106605, fullName: 'Jan Novak' }]);

		const data = await runLoad('');

		expect(prismaMock.operator.findMany).toHaveBeenCalledWith({
			where: { cardId: { in: [106605] } },
			select: { cardId: true, fullName: true }
		});
		expect(data).toMatchObject({ operatorNames: { '106605': 'Jan Novak' } });
	});

	it('also resolves card ids of registered users; operator name wins on a shared card', async () => {
		prismaMock.scrapRecord.findMany.mockResolvedValue([
			{ id: 1, createdBy: '106605' },
			{ id: 2, createdBy: '200001' }
		]);
		prismaMock.operator.findMany.mockResolvedValue([{ cardId: 106605, fullName: 'Jan Novak' }]);
		prismaMock.user.findMany.mockResolvedValue([
			{ cardId: 106605, name: 'Jan N. (user)' },
			{ cardId: 200001, name: 'Eva Engineer' }
		]);

		const data = await runLoad('');

		expect(prismaMock.user.findMany).toHaveBeenCalledWith({
			where: { cardId: { in: [106605, 200001] } },
			select: { cardId: true, name: true }
		});
		expect(data).toMatchObject({
			operatorNames: { '106605': 'Jan Novak', '200001': 'Eva Engineer' }
		});
	});

	it('skips the operator lookup when no record has a card id', async () => {
		const data = await runLoad('');
		expect(prismaMock.operator.findMany).not.toHaveBeenCalled();
		expect(prismaMock.user.findMany).not.toHaveBeenCalled();
		expect(data).toMatchObject({ operatorNames: {} });
	});
});
