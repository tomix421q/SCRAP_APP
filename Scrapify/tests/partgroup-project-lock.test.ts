import { beforeEach, describe, expect, it, vi } from 'vitest';

// Prisma and auth are fully mocked: these tests must never touch a real database.
const prismaMock = vi.hoisted(() => ({
	partGroup: { create: vi.fn(), update: vi.fn(), findUnique: vi.fn(), findMany: vi.fn() },
	labelGroup: { create: vi.fn(), update: vi.fn(), findUnique: vi.fn() },
	vScrapCodes: { findMany: vi.fn() },
	user: { findUnique: vi.fn() }
}));

vi.mock('@/server/prisma', () => ({ default: prismaMock }));
vi.mock('@/auth/auth', () => ({
	auth: { api: { getSession: vi.fn(async () => ({ user: { id: 'u1' }, session: { id: 's1' } })) } }
}));
vi.mock('$env/dynamic/private', () => ({ env: { PARTGROUP_PHOTO_DIR: '' } }));

import { actions as partGroupActions } from '../src/routes/(Admin)/admin/partgroups/+page.server';
import { actions as labelActions } from '../src/routes/(Admin)/admin/label-part/+page.server';

function eventWith(url: string, values: Record<string, string>) {
	const formData = new FormData();
	for (const [key, value] of Object.entries(values)) formData.set(key, value);
	return { request: new Request(url, { method: 'POST', body: formData }) } as never;
}

const editGroupEvent = (vProject: string) =>
	eventWith('http://localhost/admin/partgroups', {
		id: '7',
		groupName: 'Armrest',
		vProject,
		interfaceName: 'Armrest',
		isRebuild: 'false',
		partNumbers: JSON.stringify(['MAT-1']),
		scrapCodes: JSON.stringify([{ code: 'SA100', isOtherComponent: false }])
	});

const labelEvent = (groups: number[], extra: Record<string, string> = {}) =>
	eventWith('http://localhost/admin/label-part', {
		vProject: 'X540',
		labelNumber: 'X540-{SIDE}-*',
		groups: JSON.stringify(groups),
		...extra
	});

beforeEach(() => {
	vi.clearAllMocks();
	prismaMock.user.findUnique.mockResolvedValue({ role: 'MODERATOR' });
	prismaMock.partGroup.update.mockResolvedValue({ id: 7, name: 'Armrest' });
	prismaMock.partGroup.findUnique.mockResolvedValue({
		vProject: 'X540',
		owners: [],
		isLocked: false
	});
	prismaMock.vScrapCodes.findMany.mockResolvedValue([]);
	prismaMock.labelGroup.create.mockResolvedValue({ id: 3, code: 'X540-{SIDE}-*' });
	prismaMock.labelGroup.update.mockResolvedValue({ id: 3, code: 'X540-{SIDE}-*' });
	prismaMock.labelGroup.findUnique.mockResolvedValue({ id: 3, owners: [], isLocked: false });
});

describe('editGroup project lock', () => {
	it('refuses another project and writes nothing', async () => {
		const result = await partGroupActions.editGroup(editGroupEvent('X520'));

		expect(result).toMatchObject({ status: 400, data: { success: false } });
		expect(JSON.stringify(result)).toContain('X540');
		expect(prismaMock.partGroup.update).not.toHaveBeenCalled();
		expect(prismaMock.vScrapCodes.findMany).not.toHaveBeenCalled();
	});

	it('saves the group when the project stays the same', async () => {
		const result = await partGroupActions.editGroup(editGroupEvent('X540'));

		expect(result).toMatchObject({ success: true });
		expect(prismaMock.partGroup.update.mock.calls[0][0].data.vProject).toBe('X540');
	});

	it('lets a legacy group without a project get one', async () => {
		prismaMock.partGroup.findUnique.mockResolvedValue({
			vProject: null,
			owners: [],
			isLocked: false
		});

		const result = await partGroupActions.editGroup(editGroupEvent('X520'));

		expect(result).toMatchObject({ success: true });
	});

	it('answers 404 for a group that no longer exists', async () => {
		prismaMock.partGroup.findUnique.mockResolvedValue(null);

		const result = await partGroupActions.editGroup(editGroupEvent('X540'));

		expect(result).toMatchObject({ status: 404 });
		expect(prismaMock.partGroup.update).not.toHaveBeenCalled();
	});
});

describe('label part groups must share the label project', () => {
	for (const [name, run] of [
		['createLabel', (groups: number[]) => labelActions.createLabel(labelEvent(groups))],
		['editLabel', (groups: number[]) => labelActions.editLabel(labelEvent(groups, { id: '3' }))]
	] as const) {
		it(`${name} refuses a part group of another project and writes nothing`, async () => {
			prismaMock.partGroup.findMany.mockResolvedValue([
				{ id: 1, name: 'Armrest', vProject: 'X540' },
				{ id: 2, name: 'Beltline', vProject: 'X520' }
			]);

			const result = await run([1, 2]);

			expect(result).toMatchObject({ status: 400, data: { success: false } });
			expect(JSON.stringify(result)).toContain('Beltline belongs to project X520');
			expect(prismaMock.labelGroup.create).not.toHaveBeenCalled();
			expect(prismaMock.labelGroup.update).not.toHaveBeenCalled();
		});

		it(`${name} refuses a part group id that does not exist`, async () => {
			prismaMock.partGroup.findMany.mockResolvedValue([
				{ id: 1, name: 'Armrest', vProject: 'X540' }
			]);

			const result = await run([1, 99]);

			expect(result).toMatchObject({ status: 400 });
			expect(JSON.stringify(result)).toContain('99');
		});

		it(`${name} saves part groups of the label project`, async () => {
			prismaMock.partGroup.findMany.mockResolvedValue([
				{ id: 1, name: 'Armrest', vProject: 'X540' }
			]);

			const result = await run([1]);

			expect(result).toMatchObject({ success: true });
		});
	}
});
