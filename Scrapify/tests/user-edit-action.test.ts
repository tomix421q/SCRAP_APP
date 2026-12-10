import { beforeEach, describe, expect, it, vi } from 'vitest';

// Prisma and auth are fully mocked: these tests must never touch a real database.
const state = vi.hoisted(() => ({
	actor: 'MODERATOR',
	target: 'USER' as string | null,
	cardIdTaken: false
}));

const prismaMock = vi.hoisted(() => ({
	user: { findUnique: vi.fn(), findFirst: vi.fn(), update: vi.fn() },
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

const editUser = (fields: Record<string, string> = {}) =>
	actions.editUser(postEvent({ userId: 'target', name: 'New Name', cardId: '1234', ...fields }));

beforeEach(() => {
	vi.clearAllMocks();
	state.actor = 'MODERATOR';
	state.target = 'USER';
	state.cardIdTaken = false;
	prismaMock.user.findUnique.mockImplementation(async () => ({
		id: 'actor',
		email: 'a@yanfeng.com',
		name: 'A',
		role: state.actor
	}));
	prismaMock.user.findFirst.mockImplementation(async (args: { where: Record<string, unknown> }) => {
		// Duplicate card ID lookup (targets another user), otherwise the target lookup.
		if ('cardId' in args.where) return state.cardIdTaken ? { id: 'other' } : null;
		return state.target ? { id: 'target', name: 'T', cardId: 1, role: state.target } : null;
	});
	prismaMock.user.update.mockResolvedValue({ id: 'target', name: 'New Name', cardId: 1234 });
	prismaMock.activityLogs.create.mockResolvedValue({});
});

describe('editUser', () => {
	it.each([
		['MODERATOR', 'USER'],
		['MODERATOR', 'ENGINEER'],
		['ADMIN', 'USER'],
		['ADMIN', 'MODERATOR']
	])('%s may edit %s', async (actor, target) => {
		state.actor = actor;
		state.target = target;
		expect(await editUser({ name: '  New Name  ' })).toMatchObject({ success: true });
		// Trimmed name, numeric card ID, and the checked role in where.
		expect(prismaMock.user.update).toHaveBeenCalledWith({
			where: { id: 'target', role: target },
			data: { name: 'New Name', cardId: 1234 }
		});
	});

	it.each([
		['MODERATOR', 'MODERATOR'],
		['MODERATOR', 'ADMIN'],
		['ADMIN', 'ADMIN'],
		['ENGINEER', 'USER']
	])('%s gets 403 editing %s', async (actor, target) => {
		state.actor = actor;
		state.target = target;
		expect(await editUser()).toMatchObject({ status: 403 });
		expect(prismaMock.user.update).not.toHaveBeenCalled();
	});

	it('returns 404 for an unknown user', async () => {
		state.target = null;
		expect(await editUser()).toMatchObject({ status: 404 });
		expect(prismaMock.user.update).not.toHaveBeenCalled();
	});

	it.each([
		['empty name', { name: '   ' }],
		['missing name', { name: '' }],
		['zero card ID', { cardId: '0' }],
		['card ID above the SQL Int range', { cardId: '2147483648' }],
		['negative card ID', { cardId: '-5' }],
		['decimal card ID', { cardId: '12.5' }],
		['text card ID', { cardId: 'abc' }],
		['empty card ID', { cardId: '' }],
		['missing user id', { userId: '' }]
	])('returns 400 for %s', async (_label, fields) => {
		expect(await editUser(fields)).toMatchObject({ status: 400 });
		expect(prismaMock.user.update).not.toHaveBeenCalled();
	});

	it('returns 409 when another user already has the card ID', async () => {
		state.cardIdTaken = true;
		const result = await editUser();
		expect(result).toMatchObject({
			status: 409,
			data: { error: 'This card ID already belongs to another user' }
		});
		expect(prismaMock.user.findFirst).toHaveBeenCalledWith({
			where: { cardId: 1234, id: { not: 'target' } }
		});
		expect(prismaMock.user.update).not.toHaveBeenCalled();
	});

	it('returns 409 when the unique constraint on card ID fires during the write', async () => {
		prismaMock.user.update.mockRejectedValueOnce(
			Object.assign(new Error('Unique constraint'), { code: 'P2002' })
		);
		expect(await editUser()).toMatchObject({
			status: 409,
			data: { error: 'This card ID already belongs to another user' }
		});
	});

	it('returns 409 when the target role changed since the check', async () => {
		prismaMock.user.update.mockRejectedValueOnce(
			Object.assign(new Error('Record not found'), { code: 'P2025' })
		);
		expect(await editUser()).toMatchObject({ status: 409 });
	});

	it('logs EDIT User with "name (cardId)" after a successful write', async () => {
		await editUser();
		expect(prismaMock.activityLogs.create).toHaveBeenCalledTimes(1);
		expect(prismaMock.activityLogs.create).toHaveBeenCalledWith({
			data: expect.objectContaining({
				action: 'EDIT',
				entityType: 'User',
				entityId: 1234,
				description: 'New Name (1234)'
			})
		});
	});

	it('does not log when the write is refused', async () => {
		state.actor = 'MODERATOR';
		state.target = 'ADMIN';
		await editUser();
		expect(prismaMock.activityLogs.create).not.toHaveBeenCalled();
	});
});
