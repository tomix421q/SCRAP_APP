import { beforeEach, describe, expect, it, vi } from 'vitest';

// Prisma and auth are fully mocked: these tests must never touch a real database.
const prismaMock = vi.hoisted(() => ({
	$transaction: vi.fn(),
	partGroup: {
		create: vi.fn(),
		update: vi.fn(),
		findUnique: vi.fn(),
		findMany: vi.fn(),
		delete: vi.fn(),
		count: vi.fn(),
		groupBy: vi.fn(async () => [])
	},
	scrapRecord: { groupBy: vi.fn() },
	vParts: { findMany: vi.fn() },
	vScrapCodes: { findMany: vi.fn() },
	user: { findUnique: vi.fn() },
	activityLogs: { create: vi.fn() }
}));

vi.mock('@/server/prisma', () => ({ default: prismaMock }));
vi.mock('@/auth/auth', () => ({
	auth: { api: { getSession: vi.fn(async () => ({ user: { id: 'me' }, session: { id: 's1' } })) } }
}));
vi.mock('$env/dynamic/private', () => ({ env: { PARTGROUP_PHOTO_DIR: '' } }));

import { auth } from '@/auth/auth';
import { actions, load } from '../src/routes/(Admin)/admin/partgroups/+page.server';

function postEvent(values: Record<string, string>) {
	const formData = new FormData();
	for (const [key, value] of Object.entries(values)) formData.set(key, value);
	return {
		request: new Request('http://localhost/admin/partgroups', { method: 'POST', body: formData })
	} as never;
}

const groupFields = {
	id: '7',
	groupName: 'Armrest',
	vProject: 'X540',
	interfaceName: 'Armrest',
	isRebuild: 'false',
	partNumbers: JSON.stringify(['MAT-1']),
	scrapCodes: JSON.stringify([{ code: 'SA100', isOtherComponent: false }])
};

const setRole = (role: string) =>
	prismaMock.user.findUnique.mockResolvedValue({ id: 'me', name: 'Me', role });

const stored = (ownerId: string | null, isLocked: boolean) => ({
	id: 7,
	name: 'Armrest',
	vProject: 'X540',
	ownerId,
	isLocked,
	labelGroups: []
});

const loggedAction = () => prismaMock.activityLogs.create.mock.calls[0]?.[0].data.action;

beforeEach(() => {
	vi.clearAllMocks();
	setRole('ENGINEER');
	prismaMock.partGroup.create.mockResolvedValue({ id: 7, name: 'Armrest', vProject: 'X540' });
	prismaMock.partGroup.update.mockResolvedValue({ id: 7, name: 'Armrest', vProject: 'X540' });
	prismaMock.partGroup.delete.mockResolvedValue({ id: 7, name: 'Armrest', vProject: 'X540' });
	prismaMock.vScrapCodes.findMany.mockResolvedValue([]);
	prismaMock.activityLogs.create.mockResolvedValue({});
});

describe('createPartGroup', () => {
	it('makes the signed-in user the owner', async () => {
		const result = await actions.createPartGroup(postEvent(groupFields));

		expect(result).toMatchObject({ success: true });
		expect(prismaMock.partGroup.create.mock.calls[0][0].data.ownerId).toBe('me');
	});

	it('ignores an ownerId sent in the form', async () => {
		await actions.createPartGroup(postEvent({ ...groupFields, ownerId: 'someone-else' }));

		expect(prismaMock.partGroup.create.mock.calls[0][0].data.ownerId).toBe('me');
	});
});

describe('claim', () => {
	it('gives a group without an owner to the signed-in user and logs OWNER_CHANGE', async () => {
		prismaMock.partGroup.findUnique.mockResolvedValue(stored(null, false));

		const result = await actions.claim(postEvent({ id: '7' }));

		expect(result).toMatchObject({ success: true });
		expect(prismaMock.partGroup.update).toHaveBeenCalledWith(
			expect.objectContaining({
				where: { id: 7, ownerId: null, isLocked: false },
				data: { ownerId: 'me', isLocked: false }
			})
		);
		expect(loggedAction()).toBe('OWNER_CHANGE');
	});

	it('refuses a group that already has an owner', async () => {
		prismaMock.partGroup.findUnique.mockResolvedValue(stored('other', false));

		const result = await actions.claim(postEvent({ id: '7' }));

		expect(result).toMatchObject({ status: 403 });
		expect(prismaMock.partGroup.update).not.toHaveBeenCalled();
	});

	it('refuses USER', async () => {
		setRole('USER');
		prismaMock.partGroup.findUnique.mockResolvedValue(stored(null, false));

		const result = await actions.claim(postEvent({ id: '7' }));

		expect(result).toMatchObject({ status: 403 });
		expect(prismaMock.partGroup.update).not.toHaveBeenCalled();
	});

	it('answers 404 for a missing group', async () => {
		prismaMock.partGroup.findUnique.mockResolvedValue(null);

		expect(await actions.claim(postEvent({ id: '7' }))).toMatchObject({ status: 404 });
	});
});

describe('lock', () => {
	it('lets the owner lock and logs LOCK', async () => {
		prismaMock.partGroup.findUnique.mockResolvedValue(stored('me', false));

		const result = await actions.lock(postEvent({ id: '7' }));

		expect(result).toMatchObject({ success: true });
		expect(prismaMock.partGroup.update).toHaveBeenCalledWith(
			expect.objectContaining({
				where: { id: 7, ownerId: 'me', isLocked: false },
				data: { isLocked: true }
			})
		);
		expect(loggedAction()).toBe('LOCK');
	});

	it('refuses a foreign owner, even MODERATOR', async () => {
		setRole('MODERATOR');
		prismaMock.partGroup.findUnique.mockResolvedValue(stored('other', false));

		const result = await actions.lock(postEvent({ id: '7' }));

		expect(result).toMatchObject({ status: 403 });
		expect(prismaMock.partGroup.update).not.toHaveBeenCalled();
	});

	it('reads the owner from the database, not from the form', async () => {
		prismaMock.partGroup.findUnique.mockResolvedValue(stored('other', false));

		const result = await actions.lock(postEvent({ id: '7', ownerId: 'me' }));

		expect(result).toMatchObject({ status: 403 });
	});
});

describe('unlock', () => {
	it('lets the owner unlock and logs UNLOCK', async () => {
		prismaMock.partGroup.findUnique.mockResolvedValue(stored('me', true));

		const result = await actions.unlock(postEvent({ id: '7' }));

		expect(result).toMatchObject({ success: true });
		expect(prismaMock.partGroup.update).toHaveBeenCalledWith(
			expect.objectContaining({
				where: { id: 7, ownerId: 'me', isLocked: true },
				data: { isLocked: false }
			})
		);
		expect(loggedAction()).toBe('UNLOCK');
	});

	it('lets MODERATOR and ADMIN unlock a foreign group', async () => {
		for (const role of ['MODERATOR', 'ADMIN']) {
			setRole(role);
			prismaMock.partGroup.findUnique.mockResolvedValue(stored('other', true));

			expect(await actions.unlock(postEvent({ id: '7' }))).toMatchObject({ success: true });
		}
	});

	it('refuses a foreign ENGINEER', async () => {
		prismaMock.partGroup.findUnique.mockResolvedValue(stored('other', true));

		const result = await actions.unlock(postEvent({ id: '7' }));

		expect(result).toMatchObject({ status: 403 });
		expect(prismaMock.partGroup.update).not.toHaveBeenCalled();
	});
});

describe('editGroup and deleteGroup on a locked group', () => {
	it('answers 403 to a foreign ENGINEER and writes nothing', async () => {
		prismaMock.partGroup.findUnique.mockResolvedValue(stored('other', true));

		const edit = await actions.editGroup(postEvent(groupFields));
		const remove = await actions.deleteGroup(postEvent({ deleteId: '7' }));

		expect(edit).toMatchObject({ status: 403 });
		expect(remove).toMatchObject({ status: 403 });
		expect(prismaMock.partGroup.update).not.toHaveBeenCalled();
		expect(prismaMock.partGroup.delete).not.toHaveBeenCalled();
	});

	it('lets the owner edit and delete', async () => {
		prismaMock.partGroup.findUnique.mockResolvedValue(stored('me', true));

		expect(await actions.editGroup(postEvent(groupFields))).toMatchObject({ success: true });
		expect(await actions.deleteGroup(postEvent({ deleteId: '7' }))).toMatchObject({
			success: true
		});
	});

	it('lets MODERATOR edit and delete', async () => {
		setRole('MODERATOR');
		prismaMock.partGroup.findUnique.mockResolvedValue(stored('other', true));

		expect(await actions.editGroup(postEvent(groupFields))).toMatchObject({ success: true });
		expect(await actions.deleteGroup(postEvent({ deleteId: '7' }))).toMatchObject({
			success: true
		});
	});

	it('lets a foreign ENGINEER edit an unlocked group and a locked one without owner', async () => {
		prismaMock.partGroup.findUnique.mockResolvedValue(stored('other', false));
		expect(await actions.editGroup(postEvent(groupFields))).toMatchObject({ success: true });

		prismaMock.partGroup.findUnique.mockResolvedValue(stored(null, true));
		expect(await actions.editGroup(postEvent(groupFields))).toMatchObject({ success: true });
	});
});

describe('concurrent change', () => {
	const staleError = () => Object.assign(new Error('Record not found'), { code: 'P2025' });

	it('answers 409 when the group changed between the check and the write', async () => {
		prismaMock.partGroup.findUnique.mockResolvedValue(stored(null, false));
		prismaMock.partGroup.update.mockRejectedValue(staleError());
		expect(await actions.claim(postEvent({ id: '7' }))).toMatchObject({ status: 409 });

		prismaMock.partGroup.findUnique.mockResolvedValue(stored('me', false));
		expect(await actions.editGroup(postEvent(groupFields))).toMatchObject({ status: 409 });

		prismaMock.partGroup.delete.mockRejectedValue(staleError());
		expect(await actions.deleteGroup(postEvent({ deleteId: '7' }))).toMatchObject({
			status: 409
		});
	});

	it('puts the checked owner and lock into the write', async () => {
		prismaMock.partGroup.findUnique.mockResolvedValue(stored('me', true));

		await actions.unlock(postEvent({ id: '7' }));

		expect(prismaMock.partGroup.update.mock.calls[0][0].where).toEqual({
			id: 7,
			ownerId: 'me',
			isLocked: true
		});
	});
});

describe('load', () => {
	const loadEvent = (query = '') =>
		({
			url: new URL(`http://localhost/admin/partgroups${query}`),
			request: new Request('http://localhost/admin/partgroups')
		}) as never;

	beforeEach(() => {
		prismaMock.$transaction.mockResolvedValue([[], [], [], 0]);
	});

	it('returns the signed-in user id', async () => {
		const result = (await load(loadEvent())) as { data: { userId: string } };

		expect(result.data.userId).toBe('me');
	});

	it('filters by ownerId on the server when ?mine=1', async () => {
		await load(loadEvent('?mine=1'));

		expect(prismaMock.partGroup.findMany.mock.calls[0][0].where).toMatchObject({ ownerId: 'me' });
		expect(prismaMock.partGroup.count.mock.calls[0][0].where).toMatchObject({ ownerId: 'me' });
	});

	it('matches nothing for ?mine=1 without a session', async () => {
		vi.mocked(auth.api.getSession).mockResolvedValueOnce(null);

		await load(loadEvent('?mine=1'));

		expect(prismaMock.partGroup.findMany.mock.calls[0][0].where).toMatchObject({ ownerId: '' });
	});

	it('lists every group without ?mine and loads the owner name', async () => {
		await load(loadEvent());

		const args = prismaMock.partGroup.findMany.mock.calls[0][0];
		expect(args.where).not.toHaveProperty('ownerId');
		expect(args.include.owner).toEqual({ select: { name: true } });
	});
});
