import { beforeEach, describe, expect, it, vi } from 'vitest';

// Prisma is fully mocked: these tests must never touch a real database.
const prismaMock = vi.hoisted(() => ({
	user: { count: vi.fn(), groupBy: vi.fn() },
	vScrapCodes: { count: vi.fn() },
	vParts: { count: vi.fn() },
	operator: { count: vi.fn() },
	partGroup: { count: vi.fn() },
	labelGroup: { count: vi.fn() },
	activityLogs: { count: vi.fn(), findMany: vi.fn() }
}));

vi.mock('@/server/prisma', () => ({ default: prismaMock }));
vi.mock('@/server/scrapCodeTranslations', () => ({
	checkMissingScrapCodeTranslations: vi.fn()
}));
vi.mock('@/auth/auth', () => ({ auth: { api: { getSession: vi.fn(async () => null) } } }));

import { load } from '../src/routes/(Admin)/admin/+page.server';

async function runLoad(query = '') {
	const url = new URL(`http://localhost/admin?${query}`);
	return load({ url, request: new Request(url) } as never) as unknown as Promise<{
		totalLogs: number;
		matchingLogs: number;
		totalPagesLogs: number;
	}>;
}

const findManyArgs = () => prismaMock.activityLogs.findMany.mock.calls[0][0];

beforeEach(() => {
	vi.clearAllMocks();
	prismaMock.user.count.mockResolvedValue(1);
	prismaMock.user.groupBy.mockResolvedValue([{ role: 'ADMIN', _count: { _all: 1 } }]);
	prismaMock.vScrapCodes.count.mockResolvedValue(1);
	prismaMock.vParts.count.mockResolvedValue(1);
	prismaMock.operator.count.mockResolvedValue(1);
	prismaMock.partGroup.count.mockResolvedValue(1);
	prismaMock.labelGroup.count.mockResolvedValue(1);
	prismaMock.activityLogs.count.mockResolvedValue(1000);
	prismaMock.activityLogs.findMany.mockResolvedValue([]);
});

describe('activity log search', () => {
	it('searches names and description by text, without card id', async () => {
		await runLoad('logq=middfield');

		expect(findManyArgs().where).toEqual({
			OR: [
				{ user: { name: { contains: 'middfield' } } },
				{ operator: { fullName: { contains: 'middfield' } } },
				{ description: { contains: 'middfield' } }
			]
		});
	});

	it('also compares card ids when the term is a whole number', async () => {
		await runLoad('logq=123456');

		expect(findManyArgs().where.OR).toEqual(
			expect.arrayContaining([
				{ description: { contains: '123456' } },
				{ user: { cardId: 123456 } },
				{ operator: { cardId: 123456 } }
			])
		);
	});

	it('does not compare card ids for a number beyond the int range', async () => {
		await runLoad('logq=99999999999');

		expect(JSON.stringify(findManyArgs().where)).not.toContain('cardId');
	});

	it('applies no filter for an empty or blank term', async () => {
		await runLoad('logq=%20%20');

		expect(findManyArgs().where).toEqual({});
		expect(prismaMock.activityLogs.count).toHaveBeenCalledTimes(1);
	});

	it('counts pages and total from the filtered result', async () => {
		prismaMock.activityLogs.count.mockImplementation(async (args) => (args?.where ? 250 : 1000));
		const result = await runLoad('logq=abc');

		expect(result.totalLogs).toBe(1000);
		expect(result.matchingLogs).toBe(250);
		expect(result.totalPagesLogs).toBe(3);
	});

	it('counts pages from all logs without a search and skips by page', async () => {
		const result = await runLoad('page=3');

		expect(result.matchingLogs).toBe(1000);
		expect(result.totalPagesLogs).toBe(10);
		expect(findManyArgs()).toMatchObject({ skip: 200, take: 100 });
	});
});
