import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeScrapCodesFindMany, SCRAP_CODE_ROWS } from './fakes/scrapCodesView';

// Prisma and auth are fully mocked: these tests must never touch a real database.
const prismaMock = vi.hoisted(() => ({
	$transaction: vi.fn(),
	partGroup: { findMany: vi.fn(), count: vi.fn(), groupBy: vi.fn(async () => []) },
	scrapRecord: { groupBy: vi.fn() },
	vParts: { findMany: vi.fn() },
	vScrapCodes: { findMany: vi.fn() },
	user: { findUnique: vi.fn(async () => ({ role: 'ENGINEER' })), findMany: vi.fn() }
}));

vi.mock('@/server/prisma', () => ({ default: prismaMock }));
vi.mock('@/auth/auth', () => ({
	auth: { api: { getSession: vi.fn(async () => ({ user: { id: 'u1' }, session: { id: 's1' } })) } }
}));
vi.mock('$env/dynamic/private', () => ({ env: { PARTGROUP_PHOTO_DIR: '' } }));

import { load } from '../src/routes/(Admin)/admin/partgroups/+page.server';

async function loadScrapCodes(project: string): Promise<string[]> {
	const url = new URL(`http://localhost/admin/partgroups?vProject=${encodeURIComponent(project)}`);
	const result = (await load({ url, request: new Request(url) } as never)) as {
		data: { scrapCodes: { Reason_Code: string }[] };
	};
	return result.data.scrapCodes.map((code) => code.Reason_Code).sort();
}

beforeEach(() => {
	vi.clearAllMocks();
	prismaMock.$transaction.mockImplementation((queries: Promise<unknown>[]) => Promise.all(queries));
	prismaMock.partGroup.findMany.mockResolvedValue([]);
	prismaMock.partGroup.count.mockResolvedValue(0);
	prismaMock.vParts.findMany.mockResolvedValue([]);
	prismaMock.vScrapCodes.findMany.mockImplementation(fakeScrapCodesFindMany(SCRAP_CODE_ROWS));
});

describe('part group form: scrap codes of the selected project', () => {
	it('offers codes whose project text names the project among others, e.g. "BR206 (W206/V297/V295)"', async () => {
		expect(await loadScrapCodes('W206')).toEqual(['SA01C', 'SA01H', 'SA01Q', 'SA01V', 'SA01Y']);
	});

	it('offers the BR206 series codes to every project of the series', async () => {
		expect(await loadScrapCodes('V297')).toEqual(['SA01C', 'SA01H', 'SA01Q']);
		expect(await loadScrapCodes('V295')).toEqual(['SA01C', 'SA01H', 'SA01Q', 'SA01V']);
	});

	it('does not offer codes of a project that only starts with the same characters', async () => {
		expect(await loadScrapCodes('W206')).not.toContain('ZZ01A');
		expect(await loadScrapCodes('X54')).toEqual([]);
	});

	it('offers X540 codes filed together with another project', async () => {
		expect(await loadScrapCodes('X540')).toEqual(['XA01A', 'XA01S']);
	});
});
