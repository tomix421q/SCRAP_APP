import { beforeEach, describe, expect, it, vi } from 'vitest';

// Prisma and auth are fully mocked: these tests must never touch a real database.
const prismaMock = vi.hoisted(() => ({
	$transaction: vi.fn(),
	partGroup: {
		findMany: vi.fn(),
		findUnique: vi.fn(),
		delete: vi.fn(),
		count: vi.fn(),
		groupBy: vi.fn(async () => [])
	},
	scrapRecord: { groupBy: vi.fn() },
	vParts: { findMany: vi.fn() },
	vScrapCodes: { findMany: vi.fn() },
	user: { findUnique: vi.fn(), findMany: vi.fn(async () => []) },
	activityLogs: { create: vi.fn() }
}));

vi.mock('@/server/prisma', () => ({ default: prismaMock }));
vi.mock('@/auth/auth', () => ({
	auth: { api: { getSession: vi.fn(async () => ({ user: { id: 'u1' }, session: { id: 's1' } })) } }
}));
vi.mock('$env/dynamic/private', () => ({ env: { PARTGROUP_PHOTO_DIR: '' } }));

import { actions, load } from '../src/routes/(Admin)/admin/partgroups/+page.server';

const deleteEvent = () => {
	const formData = new FormData();
	formData.set('deleteId', '7');
	return {
		request: new Request('http://localhost/admin/partgroups', { method: 'POST', body: formData })
	} as never;
};

beforeEach(() => {
	vi.clearAllMocks();
	prismaMock.user.findUnique.mockResolvedValue({ role: 'MODERATOR' });
	prismaMock.partGroup.delete.mockResolvedValue({ id: 7, name: 'Armrest' });
	prismaMock.activityLogs.create.mockResolvedValue({});
});

describe('deleteGroup', () => {
	it('refuses a part group that is still in a label and deletes nothing', async () => {
		prismaMock.partGroup.findUnique.mockResolvedValue({
			id: 7,
			labelGroups: [{ code: 'X540-{SIDE}-*', vProject: 'X540' }]
		});

		const result = await actions.deleteGroup(deleteEvent());

		expect(result).toMatchObject({ status: 409, data: { success: false } });
		expect(JSON.stringify(result)).toContain('X540-{SIDE}-* (X540)');
		expect(prismaMock.partGroup.delete).not.toHaveBeenCalled();
	});

	it('deletes a part group outside any label, scrap records included', async () => {
		prismaMock.partGroup.findUnique.mockResolvedValue({
			id: 7,
			labelGroups: [],
			owners: [],
			isLocked: false
		});

		const result = await actions.deleteGroup(deleteEvent());

		expect(result).toMatchObject({ success: true });
		expect(prismaMock.partGroup.delete).toHaveBeenCalledWith({
			where: expect.objectContaining({ id: 7 })
		});
	});
});

describe('load delete impact', () => {
	it('attaches labels, scrap record count and not-exported count to each group', async () => {
		const groups = [
			{ id: 7, name: 'Armrest', scrapCodes: [], materials: [] },
			{ id: 8, name: 'Beltline', scrapCodes: [], materials: [] }
		];
		prismaMock.$transaction.mockResolvedValue([groups, [], [], 2]);
		prismaMock.partGroup.findMany.mockResolvedValue([
			{
				id: 7,
				labelGroups: [{ id: 3, code: 'X540-{SIDE}-*', vProject: 'X540' }],
				_count: { scrapRecords: 12 }
			},
			{ id: 8, labelGroups: [], _count: { scrapRecords: 0 } }
		]);
		prismaMock.scrapRecord.groupBy.mockResolvedValue([{ partGroupId: 7, _count: { _all: 4 } }]);

		const result = await load({
			url: new URL('http://localhost/admin/partgroups'),
			request: new Request('http://localhost/admin/partgroups')
		} as never);

		const byId = new Map(
			(result as { data: { groups: { id: number; deleteImpact: unknown }[] } }).data.groups.map(
				(group) => [group.id, group.deleteImpact]
			)
		);
		expect(byId.get(7)).toEqual({
			labels: [{ id: 3, code: 'X540-{SIDE}-*', vProject: 'X540' }],
			scrapRecordCount: 12,
			unexportedCount: 4
		});
		expect(byId.get(8)).toEqual({ labels: [], scrapRecordCount: 0, unexportedCount: 0 });
		// Not exported means false or NULL, as in the scrap records filter.
		expect(prismaMock.scrapRecord.groupBy.mock.calls[0][0].where.OR).toEqual([
			{ QADExported: false },
			{ QADExported: null }
		]);
	});
});
