import { beforeEach, describe, expect, it, vi } from 'vitest';

// Prisma and auth are fully mocked: these tests must never touch a real database.
const prismaMock = vi.hoisted(() => ({
	partGroup: { findUnique: vi.fn(), update: vi.fn(), findMany: vi.fn(), count: vi.fn() },
	labelGroup: {
		findUnique: vi.fn(),
		update: vi.fn(),
		findMany: vi.fn(),
		count: vi.fn(),
		groupBy: vi.fn(async () => [])
	},
	user: { findUnique: vi.fn(), findMany: vi.fn() },
	activityLogs: { create: vi.fn() },
	$transaction: vi.fn()
}));

vi.mock('@/server/prisma', () => ({ default: prismaMock }));
vi.mock('@/auth/auth', () => ({
	auth: { api: { getSession: vi.fn(async () => ({ user: { id: 'me' }, session: { id: 's1' } })) } }
}));
vi.mock('$env/dynamic/private', () => ({ env: { PARTGROUP_PHOTO_DIR: '' } }));

import { canChangeOwner } from '$lib/utils/adminAccess';
import { actions as partGroupActions } from '../src/routes/(Admin)/admin/partgroups/+page.server';
import {
	actions as labelActions,
	load as labelLoad
} from '../src/routes/(Admin)/admin/label-part/+page.server';

describe('canChangeOwner', () => {
	it.each([
		['MODERATOR', 'ENGINEER', true],
		['MODERATOR', 'MODERATOR', true],
		['ADMIN', 'ADMIN', true],
		['MODERATOR', 'USER', false],
		['ADMIN', 'USER', false],
		['ENGINEER', 'ENGINEER', false],
		['USER', 'ADMIN', false]
	] as const)('actor %s, new owner %s -> %s', (actor, newOwner, expected) => {
		expect(canChangeOwner(actor, newOwner)).toBe(expected);
	});
});

function postEvent(values: Record<string, string>) {
	const formData = new FormData();
	for (const [key, value] of Object.entries(values)) formData.set(key, value);
	return {
		request: new Request('http://localhost/admin', { method: 'POST', body: formData })
	} as never;
}

const setActorRole = (role: string) =>
	prismaMock.user.findUnique.mockImplementation(async ({ where }: { where: { id: string } }) =>
		where.id === 'me'
			? { id: 'me', name: 'Me', role }
			: where.id === 'new-owner'
				? { id: 'new-owner', name: 'Jana Nova', role: newOwnerRole }
				: null
	);

let newOwnerRole = 'ENGINEER';

const cases = [
	{
		title: 'part group',
		change: partGroupActions.changeOwner,
		delegate: prismaMock.partGroup,
		entityType: 'PartGroup',
		stored: { id: 7, name: 'Armrest', vProject: 'X540', ownerId: 'old', isLocked: true },
		description: 'Armrest (X540) → Jana Nova'
	},
	{
		title: 'label',
		change: labelActions.changeOwner,
		delegate: prismaMock.labelGroup,
		entityType: 'LabelGroup',
		stored: { id: 7, code: 'ABC-*', vProject: 'X540', ownerId: 'old', isLocked: true },
		description: 'ABC-* (X540) → Jana Nova'
	}
];

describe.each(cases)(
	'changeOwner on a $title',
	({ change, delegate, entityType, stored, description }) => {
		const run = (fields: Record<string, string> = {}) =>
			change(postEvent({ id: '7', ownerId: 'new-owner', ...fields }));

		beforeEach(() => {
			vi.clearAllMocks();
			newOwnerRole = 'ENGINEER';
			setActorRole('MODERATOR');
			delegate.findUnique.mockResolvedValue(stored);
			delegate.update.mockResolvedValue(stored);
		});

		it.each(['MODERATOR', 'ADMIN'])(
			'lets %s hand the item over and keeps the lock',
			async (role) => {
				setActorRole(role);

				expect(await run()).toMatchObject({ success: true });

				const args = delegate.update.mock.calls[0][0];
				expect(args.data).toEqual({ ownerId: 'new-owner' });
				expect(args.data).not.toHaveProperty('isLocked');
				// The owner and lock read from the DB are part of the write.
				expect(args.where).toEqual({ id: 7, ownerId: 'old', isLocked: true });
			}
		);

		it.each(['ENGINEER', 'USER'])('refuses %s with 403 and writes nothing', async (role) => {
			setActorRole(role);

			expect(await run()).toMatchObject({ status: 403 });
			expect(delegate.update).not.toHaveBeenCalled();
		});

		it('refuses a new owner with the USER role with 400', async () => {
			newOwnerRole = 'USER';

			expect(await run()).toMatchObject({ status: 400 });
			expect(delegate.update).not.toHaveBeenCalled();
		});

		it.each(['MODERATOR', 'ADMIN'])('accepts a %s as the new owner', async (role) => {
			newOwnerRole = role;

			expect(await run()).toMatchObject({ success: true });
		});

		it('refuses the current owner as new owner with 400, no write and no log', async () => {
			delegate.findUnique.mockResolvedValue({ ...stored, ownerId: 'new-owner' });

			expect(await run()).toMatchObject({
				status: 400,
				data: { error: 'This user already owns it.' }
			});
			expect(delegate.update).not.toHaveBeenCalled();
			expect(prismaMock.activityLogs.create).not.toHaveBeenCalled();
		});

		it('returns 404 for an unknown new owner', async () => {
			expect(await run({ ownerId: 'nobody' })).toMatchObject({ status: 404 });
			expect(delegate.update).not.toHaveBeenCalled();
		});

		it('returns 404 for an unknown item', async () => {
			delegate.findUnique.mockResolvedValue(null);

			expect(await run()).toMatchObject({ status: 404 });
		});

		it('returns 409 when the owner or lock changed meanwhile', async () => {
			delegate.update.mockRejectedValue({ code: 'P2025' });

			expect(await run()).toMatchObject({ status: 409 });
			expect(prismaMock.activityLogs.create).not.toHaveBeenCalled();
		});

		it('logs OWNER_CHANGE with the item and the new owner', async () => {
			await run();

			expect(prismaMock.activityLogs.create.mock.calls[0][0].data).toMatchObject({
				action: 'OWNER_CHANGE',
				entityType,
				entityId: 7,
				description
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
		prismaMock.partGroup.findMany.mockResolvedValue([]);
		prismaMock.labelGroup.findMany.mockResolvedValue([]);
		prismaMock.labelGroup.count.mockResolvedValue(0);
		prismaMock.user.findMany.mockResolvedValue(candidates);
	});

	it.each(['USER', 'ENGINEER'])('gives %s no candidates and does not query users', async (role) => {
		setActorRole(role);

		expect(await candidatesOf()).toEqual([]);
		expect(prismaMock.user.findMany).not.toHaveBeenCalled();
	});

	it.each(['MODERATOR', 'ADMIN'])(
		'gives %s the ENGINEER, MODERATOR and ADMIN users',
		async (role) => {
			setActorRole(role);

			expect(await candidatesOf()).toEqual(candidates);
			expect(prismaMock.user.findMany.mock.calls[0][0].where).toEqual({
				role: { in: ['ENGINEER', 'MODERATOR', 'ADMIN'] }
			});
		}
	);
});
