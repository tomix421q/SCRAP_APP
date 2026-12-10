import { beforeEach, describe, expect, it, vi } from 'vitest';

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

/** vParts rows the mocked view returns for the requested part numbers. */
const vPartsRows = [
	{ Material: 'OWN-1', Description: 'Carrier', Side: 'FR', Project: 'X540' },
	{ Material: 'CLIP-205', Description: 'Clip', Side: null, Project: '205' },
	{ Material: 'NO-PROJECT', Description: 'Screw', Side: null, Project: null }
];

const group = (id: number, vProject: string, materials: string[]) => ({
	id,
	name: `Group ${id}`,
	vProject,
	scrapCodes: [],
	materials: materials.map((material) => ({ material }))
});

type LoadedGroup = { id: number; crossProjectParts: unknown[] };

async function loadGroups(groups: ReturnType<typeof group>[]) {
	prismaMock.$transaction.mockResolvedValue([groups, [], [], groups.length]);
	const result = (await load({
		url: new URL('http://localhost/admin/partgroups'),
		request: new Request('http://localhost/admin/partgroups')
	} as never)) as { data: { groups: LoadedGroup[] } };
	return new Map(result.data.groups.map((loaded) => [loaded.id, loaded.crossProjectParts]));
}

beforeEach(() => {
	vi.clearAllMocks();
	prismaMock.partGroup.findMany.mockResolvedValue([]);
	prismaMock.scrapRecord.groupBy.mockResolvedValue([]);
	prismaMock.vParts.findMany.mockImplementation(
		async (args?: { where?: { Material?: { in?: string[] } } }) => {
			const wanted = args?.where?.Material?.in ?? [];
			return vPartsRows.filter((row) => wanted.includes(row.Material));
		}
	);
});

describe('load cross-project part numbers', () => {
	it('returns description, side and project of cross-project part numbers of each group', async () => {
		const byId = await loadGroups([
			group(7, 'X540', ['OWN-1', 'CLIP-205', 'NO-PROJECT', 'GONE-1'])
		]);

		expect(byId.get(7)).toEqual([
			{ Material: 'CLIP-205', Description: 'Clip', Side: null, Project: '205' },
			{ Material: 'NO-PROJECT', Description: 'Screw', Side: null, Project: null }
		]);
	});

	it('judges each group by its own project', async () => {
		const byId = await loadGroups([group(7, 'X540', ['CLIP-205']), group(8, '205', ['CLIP-205'])]);

		expect(byId.get(7)).toEqual([expect.objectContaining({ Material: 'CLIP-205' })]);
		expect(byId.get(8)).toEqual([]);
	});

	it('returns an empty list for a group without cross-project part numbers', async () => {
		const byId = await loadGroups([group(7, 'X540', ['OWN-1']), group(8, 'X540', [])]);

		expect(byId.get(7)).toEqual([]);
		expect(byId.get(8)).toEqual([]);
	});
});
