import { beforeEach, describe, expect, it, vi } from 'vitest';

// Prisma and auth are fully mocked: these tests must never touch a real database.
const prismaMock = vi.hoisted(() => ({
	vParts: { findMany: vi.fn() },
	user: { findUnique: vi.fn() }
}));

vi.mock('@/server/prisma', () => ({ default: prismaMock }));
vi.mock('@/auth/auth', () => ({
	auth: { api: { getSession: vi.fn(async () => ({ user: { id: 'u1' }, session: { id: 's1' } })) } }
}));
vi.mock('$env/dynamic/private', () => ({ env: { PARTGROUP_PHOTO_DIR: '' } }));

import { actions } from '../src/routes/(Admin)/admin/partgroups/+page.server';

function searchEvent(query: string, vProject = 'X540') {
	const formData = new FormData();
	formData.set('query', query);
	formData.set('vProject', vProject);
	return {
		request: new Request('http://localhost/admin/partgroups', { method: 'POST', body: formData })
	} as never;
}

type SearchResult = { success: boolean; parts: Record<string, unknown>[] };

/** vParts rows of other projects; the fake honours `take` like the database does. */
const otherProjectRows = Array.from({ length: 60 }, (_, i) => ({
	Material: `CLIP-${String(i).padStart(2, '0')}`,
	Description: 'Clip',
	Side: 'FR',
	Project: '205'
}));

beforeEach(() => {
	vi.clearAllMocks();
	prismaMock.user.findUnique.mockResolvedValue({ role: 'MODERATOR' });
	prismaMock.vParts.findMany.mockImplementation(async (args?: { take?: number }) =>
		otherProjectRows.slice(0, args?.take)
	);
});

describe('searchParts', () => {
	it('returns nothing and skips the query for less than 3 characters, spaces trimmed', async () => {
		const result = (await actions.searchParts(searchEvent('  cl  '))) as SearchResult;

		expect(result).toMatchObject({ success: true, parts: [] });
		expect(prismaMock.vParts.findMany).not.toHaveBeenCalled();
	});

	it('returns the source project and a name with the project in brackets', async () => {
		prismaMock.vParts.findMany.mockResolvedValue([
			{ Material: 'CLIP-1', Description: 'Clip', Side: 'FR', Project: '205' },
			{ Material: 'SCREW-1', Description: null, Side: null, Project: null }
		]);

		const result = (await actions.searchParts(searchEvent('clip'))) as SearchResult;

		expect(result.parts).toEqual([
			{
				id: 'CLIP-1',
				Material: 'CLIP-1',
				Description: 'Clip',
				Side: 'FR',
				Project: '205',
				name: 'CLIP-1 - Clip - FR [205]'
			},
			{
				id: 'SCREW-1',
				Material: 'SCREW-1',
				Description: null,
				Side: null,
				Project: null,
				name: 'SCREW-1 [No project]'
			}
		]);
	});

	it('returns at most 50 rows', async () => {
		const result = (await actions.searchParts(searchEvent('clip'))) as SearchResult;

		expect(result.parts).toHaveLength(50);
	});

	it('is forbidden without a role that manages part groups', async () => {
		prismaMock.user.findUnique.mockResolvedValue({ role: 'USER' });

		const result = await actions.searchParts(searchEvent('clip'));

		expect(result).toMatchObject({ status: 403 });
		expect(prismaMock.vParts.findMany).not.toHaveBeenCalled();
	});
});
