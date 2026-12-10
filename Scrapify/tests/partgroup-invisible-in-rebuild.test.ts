import { beforeEach, describe, expect, it, vi } from 'vitest';
import { partGroupSchema } from '@/utils/zod';

// Prisma and auth are fully mocked: these tests must never touch a real database.
const prismaMock = vi.hoisted(() => ({
	partGroup: { create: vi.fn(), update: vi.fn(), findUnique: vi.fn() },
	vScrapCodes: { findMany: vi.fn() },
	user: { findUnique: vi.fn() }
}));

vi.mock('@/server/prisma', () => ({ default: prismaMock }));
vi.mock('@/auth/auth', () => ({
	auth: { api: { getSession: vi.fn(async () => ({ user: { id: 'u1' }, session: { id: 's1' } })) } }
}));
vi.mock('$env/dynamic/private', () => ({ env: { PARTGROUP_PHOTO_DIR: '' } }));

import { actions } from '../src/routes/(Admin)/admin/partgroups/+page.server';

/** Form values of a group without an Other component scrap code. */
function formValues(extra: Record<string, string> = {}): Record<string, string> {
	return {
		groupName: 'Main carrier',
		vProject: 'PRJ1',
		interfaceName: 'Carrier',
		isRebuild: 'false',
		partNumbers: '[]',
		scrapCodes: JSON.stringify([{ code: 'SA100', isOtherComponent: false }]),
		...extra
	};
}

function eventWith(extra: Record<string, string> = {}) {
	const formData = new FormData();
	for (const [key, value] of Object.entries(formValues(extra))) formData.set(key, value);
	return {
		request: new Request('http://localhost/admin/partgroups', { method: 'POST', body: formData })
	} as never;
}

describe('partGroupSchema invisibleInRebuild transform', () => {
	it('defaults to false when not sent', () => {
		const result = partGroupSchema.parse(formValues());
		expect(result.invisibleInRebuild).toBe(false);
	});

	it('is forced to false without isRebuild and leaves the other flags alone', () => {
		const result = partGroupSchema.parse(formValues({ invisibleInRebuild: 'true' }));
		expect(result.invisibleInRebuild).toBe(false);
		expect(result.cannotBeMainReason).toBe(false);
		expect(result.hiddenInScrap).toBe(false);
	});

	it('forces cannotBeMainReason and hiddenInScrap on a rebuild group', () => {
		const result = partGroupSchema.parse(
			formValues({
				isRebuild: 'true',
				invisibleInRebuild: 'true',
				cannotBeMainReason: 'false',
				hiddenInScrap: 'false'
			})
		);
		expect(result.invisibleInRebuild).toBe(true);
		expect(result.cannotBeMainReason).toBe(true);
		expect(result.hiddenInScrap).toBe(true);
	});

	it('does not need an Other component scrap code', () => {
		const result = partGroupSchema.safeParse(
			formValues({ isRebuild: 'true', invisibleInRebuild: 'true' })
		);
		expect(result.success).toBe(true);
	});

	it('still requires an Other component scrap code for a visible rebuild group', () => {
		const result = partGroupSchema.safeParse(formValues({ isRebuild: 'true' }));
		expect(result.success).toBe(false);
	});

	it('keeps both flags checked after invisible is turned off', () => {
		const result = partGroupSchema.parse(
			formValues({
				isRebuild: 'true',
				invisibleInRebuild: 'false',
				cannotBeMainReason: 'true',
				hiddenInScrap: 'true'
			})
		);
		expect(result.invisibleInRebuild).toBe(false);
		expect(result.cannotBeMainReason).toBe(true);
		expect(result.hiddenInScrap).toBe(true);
	});
});

describe('invisibleInRebuild in part group actions', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		prismaMock.user.findUnique.mockResolvedValue({ role: 'MODERATOR' });
		prismaMock.partGroup.create.mockResolvedValue({ id: 7, name: 'Main carrier' });
		prismaMock.partGroup.update.mockResolvedValue({ id: 7, name: 'Main carrier' });
		prismaMock.partGroup.findUnique.mockResolvedValue({
			vProject: 'PRJ1',
			owners: [],
			isLocked: false
		});
		prismaMock.vScrapCodes.findMany.mockResolvedValue([
			{ Reason_Code: 'SA100', Reason_Description: 'Scratch' }
		]);
	});

	it('stores false on create when the group is not a rebuild group', async () => {
		await actions.createPartGroup(eventWith({ invisibleInRebuild: 'true' }));
		expect(prismaMock.partGroup.create.mock.calls[0][0].data.invisibleInRebuild).toBe(false);
	});

	it('stores the forced flags on create', async () => {
		await actions.createPartGroup(eventWith({ isRebuild: 'true', invisibleInRebuild: 'true' }));
		const data = prismaMock.partGroup.create.mock.calls[0][0].data;
		expect(data.invisibleInRebuild).toBe(true);
		expect(data.cannotBeMainReason).toBe(true);
		expect(data.hiddenInScrap).toBe(true);
	});

	it('stores the forced flags on update', async () => {
		await actions.editGroup(eventWith({ id: '7', isRebuild: 'true', invisibleInRebuild: 'true' }));
		const data = prismaMock.partGroup.update.mock.calls[0][0].data;
		expect(data.invisibleInRebuild).toBe(true);
		expect(data.cannotBeMainReason).toBe(true);
		expect(data.hiddenInScrap).toBe(true);
	});
});
