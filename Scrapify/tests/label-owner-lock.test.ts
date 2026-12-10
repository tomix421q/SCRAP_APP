import { beforeEach, describe, expect, it, vi } from 'vitest';

// Prisma and auth are fully mocked: these tests must never touch a real database.
const prismaMock = vi.hoisted(() => ({
	labelGroup: {
		create: vi.fn(),
		update: vi.fn(),
		findUnique: vi.fn(),
		findMany: vi.fn(),
		delete: vi.fn(),
		count: vi.fn(),
		groupBy: vi.fn(async () => [])
	},
	partGroup: { findMany: vi.fn() },
	user: { findUnique: vi.fn(), findMany: vi.fn(async () => []) },
	activityLogs: { create: vi.fn() }
}));

vi.mock('@/server/prisma', () => ({ default: prismaMock }));
vi.mock('@/auth/auth', () => ({
	auth: { api: { getSession: vi.fn(async () => ({ user: { id: 'me' }, session: { id: 's1' } })) } }
}));

import { auth } from '@/auth/auth';
import { ownershipGuard } from '$lib/server/itemOwnership';
import { actions, load } from '../src/routes/(Admin)/admin/label-part/+page.server';

function postEvent(values: Record<string, string>) {
	const formData = new FormData();
	for (const [key, value] of Object.entries(values)) formData.set(key, value);
	return {
		request: new Request('http://localhost/admin/label-part', { method: 'POST', body: formData })
	} as never;
}

const labelFields = {
	id: '7',
	labelNumber: 'ABC-*',
	vProject: 'X540',
	groups: JSON.stringify([3])
};

const setRole = (role: string) =>
	prismaMock.user.findUnique.mockResolvedValue({ id: 'me', name: 'Me', role });

const stored = (ownerIds: string[], isLocked: boolean) => ({
	id: 7,
	code: 'ABC-*',
	vProject: 'X540',
	owners: ownerIds.map((userId) => ({ userId })),
	isLocked
});

/** The `where` a write must carry for a label read with these owners and lock. */
const guarded = (ownerIds: string[], isLocked: boolean) => ({
	id: 7,
	...ownershipGuard({ owners: ownerIds.map((userId) => ({ userId })), isLocked })
});

/** A part group locked by someone else, as the label code would see it if it looked. */
const foreignLockedGroup = {
	id: 3,
	name: 'Armrest',
	vProject: 'X540',
	owners: [{ userId: 'other' }],
	isLocked: true
};

const loggedAction = () => prismaMock.activityLogs.create.mock.calls[0]?.[0].data.action;

beforeEach(() => {
	vi.clearAllMocks();
	setRole('ENGINEER');
	prismaMock.labelGroup.create.mockResolvedValue({ id: 7, code: 'ABC-*', vProject: 'X540' });
	prismaMock.labelGroup.update.mockResolvedValue({ id: 7, code: 'ABC-*', vProject: 'X540' });
	prismaMock.labelGroup.delete.mockResolvedValue({ id: 7, code: 'ABC-*', vProject: 'X540' });
	prismaMock.partGroup.findMany.mockResolvedValue([{ id: 3, name: 'Armrest', vProject: 'X540' }]);
	prismaMock.activityLogs.create.mockResolvedValue({});
});

describe('createLabel', () => {
	it('makes the signed-in user the only owner and ignores an owner from the form', async () => {
		const result = await actions.createLabel(
			postEvent({ ...labelFields, ownerId: 'someone', userId: 'someone' })
		);

		expect(result).toMatchObject({ success: true });
		expect(prismaMock.labelGroup.create.mock.calls[0][0].data.owners).toEqual({
			create: { userId: 'me' }
		});
	});
});

describe('claim', () => {
	it('gives a label without an owner to the signed-in user and logs OWNER_CHANGE', async () => {
		prismaMock.labelGroup.findUnique.mockResolvedValue(stored([], false));

		const result = await actions.claim(postEvent({ id: '7' }));

		expect(result).toMatchObject({ success: true });
		expect(prismaMock.labelGroup.update).toHaveBeenCalledWith(
			expect.objectContaining({
				where: guarded([], false),
				data: { isLocked: false, owners: { create: { userId: 'me' } } }
			})
		);
		expect(loggedAction()).toBe('OWNER_CHANGE');
	});

	it('refuses a label that already has an owner', async () => {
		prismaMock.labelGroup.findUnique.mockResolvedValue(stored(['other'], false));

		expect(await actions.claim(postEvent({ id: '7' }))).toMatchObject({ status: 403 });
		expect(prismaMock.labelGroup.update).not.toHaveBeenCalled();
	});

	it('refuses USER', async () => {
		setRole('USER');
		prismaMock.labelGroup.findUnique.mockResolvedValue(stored([], false));

		expect(await actions.claim(postEvent({ id: '7' }))).toMatchObject({ status: 403 });
		expect(prismaMock.labelGroup.update).not.toHaveBeenCalled();
	});

	it('answers 404 for a missing label', async () => {
		prismaMock.labelGroup.findUnique.mockResolvedValue(null);

		expect(await actions.claim(postEvent({ id: '7' }))).toMatchObject({ status: 404 });
	});
});

describe('lock', () => {
	it('lets an owner lock and logs LOCK', async () => {
		prismaMock.labelGroup.findUnique.mockResolvedValue(stored(['other', 'me'], false));

		const result = await actions.lock(postEvent({ id: '7' }));

		expect(result).toMatchObject({ success: true });
		expect(prismaMock.labelGroup.update).toHaveBeenCalledWith(
			expect.objectContaining({
				where: guarded(['other', 'me'], false),
				data: { isLocked: true }
			})
		);
		expect(loggedAction()).toBe('LOCK');
	});

	it('refuses a non-owner, even MODERATOR', async () => {
		setRole('MODERATOR');
		prismaMock.labelGroup.findUnique.mockResolvedValue(stored(['other'], false));

		expect(await actions.lock(postEvent({ id: '7' }))).toMatchObject({ status: 403 });
		expect(prismaMock.labelGroup.update).not.toHaveBeenCalled();
	});

	it('reads the owners from the database, not from the form', async () => {
		prismaMock.labelGroup.findUnique.mockResolvedValue(stored(['other'], false));

		expect(await actions.lock(postEvent({ id: '7', ownerId: 'me', userId: 'me' }))).toMatchObject({
			status: 403
		});
	});
});

describe('unlock', () => {
	it('lets an owner unlock and logs UNLOCK', async () => {
		prismaMock.labelGroup.findUnique.mockResolvedValue(stored(['me'], true));

		const result = await actions.unlock(postEvent({ id: '7' }));

		expect(result).toMatchObject({ success: true });
		expect(prismaMock.labelGroup.update).toHaveBeenCalledWith(
			expect.objectContaining({
				where: guarded(['me'], true),
				data: { isLocked: false }
			})
		);
		expect(loggedAction()).toBe('UNLOCK');
	});

	it('lets a co-owner unlock a lock set by another owner', async () => {
		prismaMock.labelGroup.findUnique.mockResolvedValue(stored(['other', 'me'], true));

		expect(await actions.unlock(postEvent({ id: '7' }))).toMatchObject({ success: true });
	});

	it('lets MODERATOR and ADMIN unlock a foreign label', async () => {
		for (const role of ['MODERATOR', 'ADMIN']) {
			setRole(role);
			prismaMock.labelGroup.findUnique.mockResolvedValue(stored(['other'], true));

			expect(await actions.unlock(postEvent({ id: '7' }))).toMatchObject({ success: true });
		}
	});

	it('refuses a foreign ENGINEER', async () => {
		prismaMock.labelGroup.findUnique.mockResolvedValue(stored(['other'], true));

		expect(await actions.unlock(postEvent({ id: '7' }))).toMatchObject({ status: 403 });
		expect(prismaMock.labelGroup.update).not.toHaveBeenCalled();
	});
});

describe('editLabel and deleteLabel on a locked label', () => {
	it('answers 403 to a foreign ENGINEER, including the part group links, and writes nothing', async () => {
		prismaMock.labelGroup.findUnique.mockResolvedValue(stored(['other', 'co'], true));

		const edit = await actions.editLabel(postEvent(labelFields));
		const remove = await actions.deleteLabel(postEvent({ deleteId: '7' }));

		expect(edit).toMatchObject({ status: 403 });
		expect(remove).toMatchObject({ status: 403 });
		expect(prismaMock.labelGroup.update).not.toHaveBeenCalled();
		expect(prismaMock.labelGroup.delete).not.toHaveBeenCalled();
	});

	it('lets any owner edit and delete', async () => {
		prismaMock.labelGroup.findUnique.mockResolvedValue(stored(['other', 'me'], true));

		expect(await actions.editLabel(postEvent(labelFields))).toMatchObject({ success: true });
		expect(await actions.deleteLabel(postEvent({ deleteId: '7' }))).toMatchObject({
			success: true
		});
	});

	it('lets MODERATOR edit and delete', async () => {
		setRole('MODERATOR');
		prismaMock.labelGroup.findUnique.mockResolvedValue(stored(['other'], true));

		expect(await actions.editLabel(postEvent(labelFields))).toMatchObject({ success: true });
		expect(await actions.deleteLabel(postEvent({ deleteId: '7' }))).toMatchObject({
			success: true
		});
	});

	it('lets a foreign ENGINEER edit an unlocked label and a locked one without owner', async () => {
		prismaMock.labelGroup.findUnique.mockResolvedValue(stored(['other'], false));
		expect(await actions.editLabel(postEvent(labelFields))).toMatchObject({ success: true });

		prismaMock.labelGroup.findUnique.mockResolvedValue(stored([], true));
		expect(await actions.editLabel(postEvent(labelFields))).toMatchObject({ success: true });
	});
});

describe('part group lock does not govern the label link', () => {
	it('adds a foreign locked part group to the own unlocked label', async () => {
		prismaMock.labelGroup.findUnique.mockResolvedValue(stored(['me'], false));
		prismaMock.partGroup.findMany.mockResolvedValue([foreignLockedGroup]);

		const result = await actions.editLabel(postEvent(labelFields));

		expect(result).toMatchObject({ success: true });
		expect(prismaMock.labelGroup.update.mock.calls[0][0].data.groups).toEqual({
			set: [{ id: 3 }]
		});
	});

	it('removes a foreign locked part group from the own unlocked label', async () => {
		prismaMock.labelGroup.findUnique.mockResolvedValue(stored(['me'], false));

		const result = await actions.editLabel(postEvent({ ...labelFields, groups: '[]' }));

		expect(result).toMatchObject({ success: true });
		expect(prismaMock.labelGroup.update.mock.calls[0][0].data.groups).toEqual({ set: [] });
	});

	it('creates a label with a foreign locked part group', async () => {
		prismaMock.partGroup.findMany.mockResolvedValue([foreignLockedGroup]);

		expect(await actions.createLabel(postEvent(labelFields))).toMatchObject({ success: true });
	});
});

describe('concurrent change', () => {
	const staleError = () => Object.assign(new Error('Record not found'), { code: 'P2025' });

	it('answers 409 when the label changed between the check and the write', async () => {
		prismaMock.labelGroup.findUnique.mockResolvedValue(stored([], false));
		prismaMock.labelGroup.update.mockRejectedValue(staleError());
		expect(await actions.claim(postEvent({ id: '7' }))).toMatchObject({ status: 409 });

		prismaMock.labelGroup.findUnique.mockResolvedValue(stored(['me'], false));
		expect(await actions.editLabel(postEvent(labelFields))).toMatchObject({ status: 409 });

		prismaMock.labelGroup.delete.mockRejectedValue(staleError());
		expect(await actions.deleteLabel(postEvent({ deleteId: '7' }))).toMatchObject({
			status: 409
		});
	});

	it('puts the checked owners and lock into edit and delete', async () => {
		prismaMock.labelGroup.findUnique.mockResolvedValue(stored(['me', 'co'], true));

		await actions.editLabel(postEvent(labelFields));
		await actions.deleteLabel(postEvent({ deleteId: '7' }));

		expect(prismaMock.labelGroup.update.mock.calls[0][0].where).toEqual(
			guarded(['me', 'co'], true)
		);
		expect(prismaMock.labelGroup.delete.mock.calls[0][0].where).toEqual(
			guarded(['me', 'co'], true)
		);
	});
});

describe('load', () => {
	const loadEvent = (query = '') =>
		({
			url: new URL(`http://localhost/admin/label-part${query}`),
			request: new Request('http://localhost/admin/label-part')
		}) as never;

	beforeEach(() => {
		prismaMock.partGroup.findMany.mockResolvedValue([]);
		prismaMock.labelGroup.findMany.mockResolvedValue([]);
		prismaMock.labelGroup.count.mockResolvedValue(0);
	});

	it('returns the signed-in user id', async () => {
		const result = (await load(loadEvent())) as { data: { userId: string } };

		expect(result.data.userId).toBe('me');
	});

	it('filters to labels I am one of the owners of when ?mine=1', async () => {
		await load(loadEvent('?mine=1'));

		const mine = { owners: { some: { userId: 'me' } } };
		expect(prismaMock.labelGroup.findMany.mock.calls[0][0].where).toMatchObject(mine);
		expect(prismaMock.labelGroup.count.mock.calls[0][0].where).toMatchObject(mine);
	});

	it('matches nothing for ?mine=1 without a session', async () => {
		vi.mocked(auth.api.getSession).mockResolvedValueOnce(null);

		await load(loadEvent('?mine=1'));

		expect(prismaMock.labelGroup.findMany.mock.calls[0][0].where).toMatchObject({
			owners: { some: { userId: '' } }
		});
	});

	it('lists every label without ?mine and loads the owner names, oldest first', async () => {
		await load(loadEvent());

		const args = prismaMock.labelGroup.findMany.mock.calls[0][0];
		expect(args.where).not.toHaveProperty('owners');
		expect(args.include.owners).toEqual({
			select: { userId: true, user: { select: { name: true } } },
			orderBy: { createdAt: 'asc' }
		});
	});
});
