import { beforeEach, describe, expect, it, vi } from 'vitest';

// Prisma and auth are fully mocked: these tests must never touch a real database.
const prismaMock = vi.hoisted(() => ({
	partGroup: {
		findUnique: vi.fn(),
		update: vi.fn(),
		updateMany: vi.fn(),
		findMany: vi.fn(),
		count: vi.fn()
	},
	labelGroup: {
		findUnique: vi.fn(),
		update: vi.fn(),
		updateMany: vi.fn(),
		findMany: vi.fn(),
		count: vi.fn(),
		groupBy: vi.fn(async () => [])
	},
	partGroupOwner: { create: vi.fn(), deleteMany: vi.fn() },
	labelGroupOwner: { create: vi.fn(), deleteMany: vi.fn() },
	user: { findUnique: vi.fn(), findMany: vi.fn() },
	activityLogs: { create: vi.fn() },
	$transaction: vi.fn()
}));

vi.mock('@/server/prisma', () => ({ default: prismaMock }));
vi.mock('@/auth/auth', () => ({
	auth: { api: { getSession: vi.fn(async () => ({ user: { id: 'me' }, session: { id: 's1' } })) } }
}));
vi.mock('$env/dynamic/private', () => ({ env: { PARTGROUP_PHOTO_DIR: '' } }));

import { ownershipGuard } from '$lib/server/itemOwnership';
import { actions as partGroupActions } from '../src/routes/(Admin)/admin/partgroups/+page.server';
import {
	actions as labelActions,
	load as labelLoad
} from '../src/routes/(Admin)/admin/label-part/+page.server';

describe('ownershipGuard', () => {
	it('matches exactly the owners and lock that were read', () => {
		expect(ownershipGuard({ owners: [{ userId: 'a' }, { userId: 'b' }], isLocked: true })).toEqual({
			isLocked: true,
			owners: { every: { userId: { in: ['a', 'b'] } } },
			AND: [{ owners: { some: { userId: 'a' } } }, { owners: { some: { userId: 'b' } } }]
		});
	});

	it('matches only an item without owners when none were read', () => {
		expect(ownershipGuard({ owners: [], isLocked: false })).toEqual({
			isLocked: false,
			owners: { every: { userId: { in: [] } } },
			AND: []
		});
	});
});

function postEvent(values: Record<string, string>) {
	const formData = new FormData();
	for (const [key, value] of Object.entries(values)) formData.set(key, value);
	return {
		request: new Request('http://localhost/admin', { method: 'POST', body: formData })
	} as never;
}

let actorRole = 'ENGINEER';
let targetRole = 'ENGINEER';

const users: Record<string, () => { id: string; name: string; role: string }> = {
	me: () => ({ id: 'me', name: 'Me', role: actorRole }),
	'new-owner': () => ({ id: 'new-owner', name: 'Jana Nova', role: targetRole }),
	co: () => ({ id: 'co', name: 'Karol Co', role: 'ENGINEER' })
};

const mockUsers = () =>
	prismaMock.user.findUnique.mockImplementation(
		async ({ where }: { where: { id: string } }) => users[where.id]?.() ?? null
	);

const cases = [
	{
		title: 'part group',
		actions: partGroupActions,
		delegate: prismaMock.partGroup,
		ownerDelegate: prismaMock.partGroupOwner,
		itemKey: 'partGroupId',
		entityType: 'PartGroup',
		stored: { id: 7, name: 'Armrest', vProject: 'X540' },
		item: 'Armrest (X540)'
	},
	{
		title: 'label',
		actions: labelActions,
		delegate: prismaMock.labelGroup,
		ownerDelegate: prismaMock.labelGroupOwner,
		itemKey: 'labelGroupId',
		entityType: 'LabelGroup',
		stored: { id: 7, code: 'ABC-*', vProject: 'X540' },
		item: 'ABC-* (X540)'
	}
];

describe.each(cases)(
	'owners of a $title',
	({ actions, delegate, ownerDelegate, itemKey, entityType, stored, item }) => {
		const store = (ownerIds: string[], isLocked = true) =>
			delegate.findUnique.mockResolvedValue({
				...stored,
				owners: ownerIds.map((userId) => ({ userId })),
				isLocked
			});
		const add = (userId = 'new-owner') => actions.addOwner(postEvent({ id: '7', userId }));
		const remove = (userId = 'co') => actions.removeOwner(postEvent({ id: '7', userId }));

		beforeEach(() => {
			vi.clearAllMocks();
			actorRole = 'ENGINEER';
			targetRole = 'ENGINEER';
			mockUsers();
			store(['me', 'co']);
			// The array form of $transaction: resolves the queued operations in order.
			prismaMock.$transaction.mockImplementation((ops: Promise<unknown>[]) => Promise.all(ops));
			ownerDelegate.create.mockResolvedValue({});
			ownerDelegate.deleteMany.mockResolvedValue({ count: 1 });
			delegate.updateMany.mockResolvedValue({ count: 0 });
		});

		const unlocksIfOwnerless = () =>
			expect(delegate.updateMany).toHaveBeenCalledWith({
				where: { id: 7, owners: { none: {} } },
				data: { isLocked: false }
			});

		describe('addOwner', () => {
			it('lets an owner add a colleague and logs it', async () => {
				expect(await add()).toMatchObject({ success: true });

				expect(ownerDelegate.create).toHaveBeenCalledWith({
					data: { [itemKey]: 7, userId: 'new-owner' }
				});
				expect(prismaMock.activityLogs.create.mock.calls[0][0].data).toMatchObject({
					action: 'OWNER_CHANGE',
					entityType,
					entityId: 7,
					description: `${item}: added owner Jana Nova`
				});
			});

			it('clears a stale lock of an ownerless item in the same transaction', async () => {
				actorRole = 'MODERATOR';
				store([], true);

				expect(await add()).toMatchObject({ success: true });
				unlocksIfOwnerless();
				expect(prismaMock.$transaction).toHaveBeenCalledTimes(1);
			});

			it.each(['MODERATOR', 'ADMIN'])('lets %s add an owner to any item', async (role) => {
				actorRole = role;
				store(['co']);

				expect(await add()).toMatchObject({ success: true });
				expect(ownerDelegate.create).toHaveBeenCalled();
			});

			it('refuses an ENGINEER who is not an owner with 403, also for themselves', async () => {
				store(['co']);

				expect(await add()).toMatchObject({ status: 403 });
				expect(await add('me')).toMatchObject({ status: 403 });
				expect(ownerDelegate.create).not.toHaveBeenCalled();
			});

			it('refuses a USER as new owner with 400', async () => {
				targetRole = 'USER';

				expect(await add()).toMatchObject({ status: 400 });
				expect(ownerDelegate.create).not.toHaveBeenCalled();
			});

			it('treats adding an existing owner as done, without write or log', async () => {
				expect(await add('co')).toMatchObject({ success: true });
				expect(ownerDelegate.create).not.toHaveBeenCalled();
				expect(prismaMock.activityLogs.create).not.toHaveBeenCalled();
			});

			it('treats an owner added meanwhile (P2002) as done, without log', async () => {
				ownerDelegate.create.mockRejectedValueOnce({ code: 'P2002' });

				expect(await add()).toMatchObject({ success: true });
				expect(prismaMock.activityLogs.create).not.toHaveBeenCalled();
			});

			it('returns 404 for an unknown user or item', async () => {
				expect(await add('nobody')).toMatchObject({ status: 404 });
				delegate.findUnique.mockResolvedValue(null);
				expect(await add()).toMatchObject({ status: 404 });
				expect(ownerDelegate.create).not.toHaveBeenCalled();
			});
		});

		describe('removeOwner', () => {
			it('lets an owner remove another owner, unlocks only an ownerless item, and logs it', async () => {
				expect(await remove()).toMatchObject({ success: true });

				expect(ownerDelegate.deleteMany).toHaveBeenCalledWith({
					where: { [itemKey]: 7, userId: 'co' }
				});
				unlocksIfOwnerless();
				expect(prismaMock.$transaction).toHaveBeenCalledTimes(1);
				expect(prismaMock.activityLogs.create.mock.calls[0][0].data).toMatchObject({
					action: 'OWNER_CHANGE',
					description: `${item}: removed owner Karol Co`
				});
			});

			it('lets the last owner remove themselves', async () => {
				store(['me']);

				expect(await remove('me')).toMatchObject({ success: true });
				expect(ownerDelegate.deleteMany).toHaveBeenCalledWith({
					where: { [itemKey]: 7, userId: 'me' }
				});
			});

			it('refuses an ENGINEER who is not an owner with 403', async () => {
				store(['co']);

				expect(await remove()).toMatchObject({ status: 403 });
				expect(prismaMock.$transaction).not.toHaveBeenCalled();
			});

			it('does not log when someone else removed the owner meanwhile', async () => {
				ownerDelegate.deleteMany.mockResolvedValue({ count: 0 });

				expect(await remove()).toMatchObject({ success: true });
				expect(prismaMock.activityLogs.create).not.toHaveBeenCalled();
			});

			it('treats removing a user who is not an owner as done, without write or log', async () => {
				expect(await remove('new-owner')).toMatchObject({ success: true });
				expect(prismaMock.$transaction).not.toHaveBeenCalled();
				expect(prismaMock.activityLogs.create).not.toHaveBeenCalled();
			});
		});
	}
);

describe('owner candidates in the label-part load', () => {
	const candidates = [{ id: 'a', name: 'Anna', role: 'ENGINEER' }];
	const loadEvent = () =>
		({
			url: new URL('http://localhost/admin/label-part'),
			request: new Request('http://localhost/admin/label-part')
		}) as never;
	const candidatesOf = async () =>
		((await labelLoad(loadEvent())) as { data: { ownerCandidates: unknown[] } }).data
			.ownerCandidates;

	beforeEach(() => {
		vi.clearAllMocks();
		mockUsers();
		prismaMock.partGroup.findMany.mockResolvedValue([]);
		prismaMock.labelGroup.findMany.mockResolvedValue([]);
		prismaMock.labelGroup.count.mockResolvedValue(0);
		prismaMock.user.findMany.mockResolvedValue(candidates);
	});

	it('gives USER no candidates and does not query users', async () => {
		actorRole = 'USER';

		expect(await candidatesOf()).toEqual([]);
		expect(prismaMock.user.findMany).not.toHaveBeenCalled();
	});

	it.each(['ENGINEER', 'MODERATOR', 'ADMIN'])(
		'gives %s the ENGINEER, MODERATOR and ADMIN users',
		async (role) => {
			actorRole = role;

			expect(await candidatesOf()).toEqual(candidates);
			expect(prismaMock.user.findMany.mock.calls[0][0].where).toEqual({
				role: { in: ['ENGINEER', 'MODERATOR', 'ADMIN'] }
			});
		}
	);
});
