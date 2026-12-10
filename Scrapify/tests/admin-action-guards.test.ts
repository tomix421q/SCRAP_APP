import { beforeEach, describe, expect, it, vi } from 'vitest';

// Prisma and auth are fully mocked: these tests must never touch a real database.
const state = vi.hoisted(() => ({ role: 'ENGINEER' as string | null }));

const prismaMock = vi.hoisted(() => ({
	user: { findUnique: vi.fn(), update: vi.fn(), delete: vi.fn(), findFirst: vi.fn() },
	partGroup: { findUnique: vi.fn(), delete: vi.fn() },
	labelGroup: { findUnique: vi.fn(), delete: vi.fn() },
	activityLogs: { create: vi.fn() }
}));

vi.mock('@/server/prisma', () => ({ default: prismaMock }));
vi.mock('@/server/scrapCodeTranslations', () => ({
	checkMissingScrapCodeTranslations: vi.fn(async () => ({ missing: [] }))
}));
vi.mock('$env/dynamic/private', () => ({ env: { PARTGROUP_PHOTO_DIR: '' } }));
vi.mock('@/auth/auth', () => ({
	auth: {
		api: {
			getSession: vi.fn(async () =>
				state.role
					? { user: { id: 'u1', email: 'u@yanfeng.com', name: 'U' }, session: { id: 's1' } }
					: null
			)
		}
	}
}));

import { actions as adminActions } from '../src/routes/(Admin)/admin/+page.server';
import { actions as partGroupActions } from '../src/routes/(Admin)/admin/partgroups/+page.server';
import { actions as labelActions } from '../src/routes/(Admin)/admin/label-part/+page.server';
import { actions as userActions } from '../src/routes/(Admin)/admin/users/+page.server';

function postEvent(fields: Record<string, string> = {}) {
	const formData = new FormData();
	for (const [key, value] of Object.entries(fields)) formData.set(key, value);
	return {
		request: new Request('http://localhost/admin', { method: 'POST', body: formData })
	} as never;
}

beforeEach(() => {
	vi.clearAllMocks();
	state.role = 'ENGINEER';
	prismaMock.user.findUnique.mockImplementation(async () =>
		state.role ? { id: 'u1', email: 'u@yanfeng.com', name: 'U', role: state.role } : null
	);
	prismaMock.partGroup.delete.mockResolvedValue({ id: 1 });
	prismaMock.labelGroup.delete.mockResolvedValue({ id: 1 });
	prismaMock.labelGroup.findUnique.mockResolvedValue(null);
	prismaMock.partGroup.findUnique.mockResolvedValue(null);
	prismaMock.user.findFirst.mockResolvedValue(null);
	prismaMock.user.delete.mockResolvedValue({ cardId: 1 });
	prismaMock.activityLogs.create.mockResolvedValue({});
});

type Guarded = {
	name: string;
	run: () => unknown;
	/** Lowest role that must pass the guard. */
	allowed: string;
	/** A role below `allowed`, which must get 403. */
	denied: string | null;
};

const guarded: Guarded[] = [
	{
		name: 'admin/checkScrapCodeTranslations',
		run: () => adminActions.checkScrapCodeTranslations(postEvent()),
		allowed: 'USER',
		denied: null
	},
	{
		name: 'partgroups/deleteGroup',
		run: () => partGroupActions.deleteGroup(postEvent({ deleteId: '1' })),
		allowed: 'ENGINEER',
		denied: 'USER'
	},
	{
		name: 'partgroups/createPartGroup',
		run: () => partGroupActions.createPartGroup(postEvent()),
		allowed: 'ENGINEER',
		denied: 'USER'
	},
	{
		name: 'label-part/deleteLabel',
		run: () => labelActions.deleteLabel(postEvent({ deleteId: '1' })),
		allowed: 'ENGINEER',
		denied: 'USER'
	},
	{
		name: 'label-part/createLabel',
		run: () => labelActions.createLabel(postEvent()),
		allowed: 'ENGINEER',
		denied: 'USER'
	},
	{
		name: 'users/deleteUser',
		run: () => userActions.deleteUser(postEvent({ deleteId: 'u2' })),
		allowed: 'MODERATOR',
		denied: 'ENGINEER'
	},
	{
		name: 'users/changeUserRole',
		run: () => userActions.changeUserRole(postEvent({ userId: 'u2', userRole: 'USER' })),
		allowed: 'MODERATOR',
		denied: 'ENGINEER'
	}
];

describe.each(guarded)('$name', ({ run, allowed, denied }) => {
	it('returns 401 without a session and touches nothing', async () => {
		state.role = null;
		expect(await run()).toMatchObject({ status: 401 });
		expect(prismaMock.partGroup.delete).not.toHaveBeenCalled();
		expect(prismaMock.labelGroup.delete).not.toHaveBeenCalled();
		expect(prismaMock.user.delete).not.toHaveBeenCalled();
		expect(prismaMock.user.update).not.toHaveBeenCalled();
	});

	if (denied) {
		it(`returns 403 for ${denied}`, async () => {
			state.role = denied;
			expect(await run()).toMatchObject({ status: 403 });
			expect(prismaMock.partGroup.delete).not.toHaveBeenCalled();
			expect(prismaMock.labelGroup.delete).not.toHaveBeenCalled();
			expect(prismaMock.user.delete).not.toHaveBeenCalled();
			expect(prismaMock.user.update).not.toHaveBeenCalled();
		});
	}

	it(`lets ${allowed} through the guard`, async () => {
		state.role = allowed;
		const result = (await run()) as { status?: number } | undefined;
		expect([401, 403]).not.toContain(result?.status);
	});
});
