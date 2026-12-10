import { beforeEach, describe, expect, it, vi } from 'vitest';

// Prisma and auth are fully mocked: these tests must never touch a real database.
const state = vi.hoisted(() => ({ actor: 'MODERATOR', target: 'USER' as string | null }));

const prismaMock = vi.hoisted(() => ({
	user: { findUnique: vi.fn(), findFirst: vi.fn(), update: vi.fn(), delete: vi.fn() },
	partGroup: { updateMany: vi.fn() },
	labelGroup: { updateMany: vi.fn() },
	// Array form: every operation was already started by the caller, the mock just resolves them.
	$transaction: vi.fn((operations: Promise<unknown>[]) => Promise.all(operations)),
	activityLogs: { create: vi.fn() }
}));

vi.mock('@/server/prisma', () => ({ default: prismaMock }));
vi.mock('@/auth/auth', () => ({
	auth: {
		api: {
			getSession: vi.fn(async () => ({
				user: { id: 'actor', email: 'a@yanfeng.com', name: 'A' },
				session: { id: 's1' }
			}))
		}
	}
}));

import { actions } from '../src/routes/(Admin)/admin/users/+page.server';

function postEvent(fields: Record<string, string>) {
	const formData = new FormData();
	for (const [key, value] of Object.entries(fields)) formData.set(key, value);
	return {
		request: new Request('http://localhost/admin/users', { method: 'POST', body: formData })
	} as never;
}

const changeRole = (userRole: string) =>
	actions.changeUserRole(postEvent({ userId: 'target', userRole }));
const deleteUser = () => actions.deleteUser(postEvent({ deleteId: 'target' }));

beforeEach(() => {
	vi.clearAllMocks();
	state.actor = 'MODERATOR';
	state.target = 'USER';
	prismaMock.user.findUnique.mockImplementation(async () => ({
		id: 'actor',
		email: 'a@yanfeng.com',
		name: 'A',
		role: state.actor
	}));
	prismaMock.user.findFirst.mockImplementation(async () =>
		state.target ? { id: 'target', name: 'T', role: state.target } : null
	);
	prismaMock.user.update.mockResolvedValue({ id: 'target', name: 'T' });
	prismaMock.user.delete.mockResolvedValue({ cardId: 7 });
	prismaMock.activityLogs.create.mockResolvedValue({});
});

describe('changeUserRole', () => {
	it.each([
		['MODERATOR', 'USER', 'ENGINEER'],
		['MODERATOR', 'ENGINEER', 'USER'],
		['ADMIN', 'USER', 'MODERATOR'],
		['ADMIN', 'MODERATOR', 'ENGINEER']
	])('%s may change %s to %s', async (actor, target, newRole) => {
		state.actor = actor;
		state.target = target;
		expect(await changeRole(newRole)).toMatchObject({ success: true });
		expect(prismaMock.user.update).toHaveBeenCalledWith(
			expect.objectContaining({ data: { role: newRole } })
		);
	});

	it('writes only if the target still has the checked role, else returns 409', async () => {
		state.actor = 'MODERATOR';
		state.target = 'USER';
		prismaMock.user.update.mockRejectedValueOnce(
			Object.assign(new Error('Record not found'), { code: 'P2025' })
		);
		const result = await changeRole('ENGINEER');
		expect(prismaMock.user.update).toHaveBeenCalledWith(
			expect.objectContaining({ where: expect.objectContaining({ role: 'USER' }) })
		);
		expect(result).toMatchObject({ status: 409 });
	});

	it.each([
		['MODERATOR', 'USER', 'MODERATOR'],
		['MODERATOR', 'USER', 'ADMIN'],
		['MODERATOR', 'MODERATOR', 'USER'],
		['MODERATOR', 'ADMIN', 'USER'],
		['ADMIN', 'ADMIN', 'USER'],
		['ADMIN', 'USER', 'ADMIN'],
		['ENGINEER', 'USER', 'ENGINEER']
	])('%s gets 403 changing %s to %s', async (actor, target, newRole) => {
		state.actor = actor;
		state.target = target;
		expect(await changeRole(newRole)).toMatchObject({ status: 403 });
		expect(prismaMock.user.update).not.toHaveBeenCalled();
	});

	it('returns 400 for an unknown role value', async () => {
		expect(await changeRole('SUPERUSER')).toMatchObject({ status: 400 });
		expect(prismaMock.user.update).not.toHaveBeenCalled();
	});

	it('returns 404 for an unknown user', async () => {
		state.target = null;
		expect(await changeRole('ENGINEER')).toMatchObject({ status: 404 });
	});
});

describe('deleteUser', () => {
	it.each([
		['MODERATOR', 'USER'],
		['MODERATOR', 'ENGINEER'],
		['ADMIN', 'USER'],
		['ADMIN', 'MODERATOR']
	])('%s may delete %s', async (actor, target) => {
		state.actor = actor;
		state.target = target;
		expect(await deleteUser()).toMatchObject({ success: true });
		// The checked role is part of the where, so a concurrent role change makes the delete fail.
		expect(prismaMock.user.delete).toHaveBeenCalledWith({ where: { id: 'target', role: target } });
	});

	it('unlocks the items the user owns alone in the same transaction, before deleting', async () => {
		const order: string[] = [];
		prismaMock.partGroup.updateMany.mockImplementation(async () => order.push('partGroups'));
		prismaMock.labelGroup.updateMany.mockImplementation(async () => order.push('labels'));
		prismaMock.user.delete.mockImplementation(async () => {
			order.push('user');
			return { cardId: 7 };
		});

		expect(await deleteUser()).toMatchObject({ success: true });

		// Items with other owners left keep their lock; the owner rows go with the user (cascade).
		const released = {
			where: { owners: { some: { userId: 'target' }, every: { userId: 'target' } } },
			data: { isLocked: false }
		};
		expect(prismaMock.partGroup.updateMany).toHaveBeenCalledWith(released);
		expect(prismaMock.labelGroup.updateMany).toHaveBeenCalledWith(released);
		expect(order).toEqual(['partGroups', 'labels', 'user']);
		expect(prismaMock.$transaction).toHaveBeenCalledTimes(1);
	});

	it('returns 409 when the role changed meanwhile', async () => {
		prismaMock.$transaction.mockRejectedValueOnce(
			Object.assign(new Error('gone'), { code: 'P2025' })
		);
		expect(await deleteUser()).toMatchObject({ status: 409 });
	});

	it('releases nothing when the actor is not allowed to delete', async () => {
		state.target = 'ADMIN';
		await deleteUser();
		expect(prismaMock.partGroup.updateMany).not.toHaveBeenCalled();
	});

	it.each([
		['MODERATOR', 'MODERATOR'],
		['MODERATOR', 'ADMIN'],
		['ADMIN', 'ADMIN']
	])('%s gets 403 deleting %s', async (actor, target) => {
		state.actor = actor;
		state.target = target;
		expect(await deleteUser()).toMatchObject({ status: 403 });
		expect(prismaMock.user.delete).not.toHaveBeenCalled();
	});
});
