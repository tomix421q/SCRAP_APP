import { beforeEach, describe, expect, it, vi } from 'vitest';

// Prisma and auth are fully mocked: these tests must never touch a real database.
const prismaMock = vi.hoisted(() => ({
	partGroup: { create: vi.fn(), update: vi.fn(), findUnique: vi.fn(), delete: vi.fn() },
	labelGroup: { create: vi.fn(), update: vi.fn(), findUnique: vi.fn(), delete: vi.fn() },
	operator: { create: vi.fn(), update: vi.fn(), findFirst: vi.fn(), delete: vi.fn() },
	vScrapCodes: { findMany: vi.fn() },
	user: { findUnique: vi.fn() },
	activityLogs: { create: vi.fn() }
}));

vi.mock('@/server/prisma', () => ({ default: prismaMock }));
vi.mock('$env/dynamic/private', () => ({ env: { PARTGROUP_PHOTO_DIR: '' } }));
vi.mock('@/auth/auth', () => ({
	auth: {
		api: {
			getSession: vi.fn(async () => ({
				user: { id: 'u1', email: 'eng@yanfeng.com', name: 'Eng' },
				session: { id: 's1' }
			}))
		}
	}
}));

import { actions as partGroupActions } from '../src/routes/(Admin)/admin/partgroups/+page.server';
import { actions as labelActions } from '../src/routes/(Admin)/admin/label-part/+page.server';
import { actions as operatorActions } from '../src/routes/(Admin)/admin/operatorregister/+page.server';
import { writeToLogger } from '$lib/utils/serverHelp';

function postEvent(fields: Record<string, string>) {
	const formData = new FormData();
	for (const [key, value] of Object.entries(fields)) formData.set(key, value);
	return {
		request: new Request('http://localhost/admin', { method: 'POST', body: formData })
	} as never;
}

const partGroupFields = {
	groupName: 'middfield',
	vProject: 'X540',
	interfaceName: 'IFACE',
	isRebuild: 'false',
	partNumbers: '[]',
	scrapCodes: '[]'
};
const labelFields = { vProject: 'X540', labelNumber: 'LBL-100', groups: '[]' };

function loggedData() {
	return prismaMock.activityLogs.create.mock.calls[0][0].data;
}

beforeEach(() => {
	vi.clearAllMocks();
	prismaMock.user.findUnique.mockResolvedValue({
		id: 'u1',
		email: 'eng@yanfeng.com',
		name: 'Eng',
		role: 'ENGINEER'
	});
	prismaMock.activityLogs.create.mockResolvedValue({});
	prismaMock.vScrapCodes.findMany.mockResolvedValue([]);
});

describe('part group log description', () => {
	it('writes "name (project)" on create', async () => {
		prismaMock.partGroup.create.mockResolvedValue({ id: 7, name: 'middfield', vProject: 'X540' });
		const result = await partGroupActions.createPartGroup(postEvent(partGroupFields));

		expect(result).toMatchObject({ success: true });
		expect(loggedData()).toEqual({
			userId: 'u1',
			action: 'CREATE',
			entityType: 'PartGroup',
			entityId: 7,
			description: 'middfield (X540)'
		});
	});

	it('writes the description on edit', async () => {
		prismaMock.partGroup.findUnique.mockResolvedValue({
			vProject: 'X540',
			owners: [],
			isLocked: false
		});
		prismaMock.partGroup.update.mockResolvedValue({ id: 7, name: 'middfield', vProject: 'X540' });
		const result = await partGroupActions.editGroup(postEvent({ ...partGroupFields, id: '7' }));

		expect(result).toMatchObject({ success: true });
		expect(loggedData()).toMatchObject({
			action: 'EDIT',
			entityType: 'PartGroup',
			entityId: 7,
			description: 'middfield (X540)'
		});
	});

	it('omits the project when it is null on delete', async () => {
		prismaMock.partGroup.findUnique.mockResolvedValue({
			id: 7,
			labelGroups: [],
			owners: [],
			isLocked: false
		});
		prismaMock.partGroup.delete.mockResolvedValue({ id: 7, name: 'old group', vProject: null });
		await partGroupActions.deleteGroup(postEvent({ deleteId: '7' }));

		expect(loggedData()).toMatchObject({ action: 'DELETE', description: 'old group' });
	});

	it('does not log when the write fails', async () => {
		prismaMock.partGroup.create.mockRejectedValue(new Error('boom'));
		const result = await partGroupActions.createPartGroup(postEvent(partGroupFields));

		expect(result).toMatchObject({ status: 500 });
		expect(prismaMock.activityLogs.create).not.toHaveBeenCalled();
	});

	it('still succeeds when the log write fails', async () => {
		prismaMock.partGroup.create.mockResolvedValue({ id: 7, name: 'middfield', vProject: 'X540' });
		prismaMock.activityLogs.create.mockRejectedValue(new Error('log down'));
		const result = await partGroupActions.createPartGroup(postEvent(partGroupFields));

		expect(result).toMatchObject({ success: true });
	});
});

describe('label log description', () => {
	it('writes "code (project)" on create and edit', async () => {
		prismaMock.labelGroup.create.mockResolvedValue({ id: 3, code: 'LBL-100', vProject: 'X540' });
		prismaMock.labelGroup.update.mockResolvedValue({ id: 3, code: 'LBL-100', vProject: 'X540' });
		prismaMock.labelGroup.findUnique.mockResolvedValue({ id: 3, owners: [], isLocked: false });

		await labelActions.createLabel(postEvent(labelFields));
		await labelActions.editLabel(postEvent({ ...labelFields, id: '3' }));

		const calls = prismaMock.activityLogs.create.mock.calls.map((call) => call[0].data);
		expect(calls).toEqual([
			expect.objectContaining({
				action: 'CREATE',
				entityType: 'LabelGroup',
				entityId: 3,
				description: 'LBL-100 (X540)'
			}),
			expect.objectContaining({
				action: 'EDIT',
				entityType: 'LabelGroup',
				description: 'LBL-100 (X540)'
			})
		]);
	});

	it('writes the description on delete', async () => {
		prismaMock.labelGroup.findUnique.mockResolvedValue({ id: 3, owners: [], isLocked: false });
		prismaMock.labelGroup.delete.mockResolvedValue({ id: 3, code: 'LBL-100', vProject: 'X540' });
		await labelActions.deleteLabel(postEvent({ deleteId: '3' }));

		expect(loggedData()).toMatchObject({ action: 'DELETE', description: 'LBL-100 (X540)' });
	});
});

describe('operator log description', () => {
	it('writes "fullName (cardId)" on create and edit', async () => {
		prismaMock.operator.create.mockResolvedValue({ id: 5, fullName: 'John Smith', cardId: 123456 });
		prismaMock.operator.update.mockResolvedValue({ id: 5, fullName: 'John Smith', cardId: 123456 });

		await operatorActions.createOperator(postEvent({ fullName: 'John Smith', cardId: '123456' }));
		await operatorActions.updateOperator(
			postEvent({ id: '5', fullName: 'John Smith', cardId: '123456', hasLabelRestriction: 'false' })
		);

		const calls = prismaMock.activityLogs.create.mock.calls.map((call) => call[0].data);
		expect(calls).toEqual([
			expect.objectContaining({ action: 'CREATE', description: 'John Smith (123456)' }),
			expect.objectContaining({ action: 'EDIT', description: 'John Smith (123456)' })
		]);
	});

	it('writes the description on delete', async () => {
		prismaMock.operator.findFirst.mockResolvedValue({
			id: 5,
			fullName: 'John Smith',
			cardId: 123456
		});
		prismaMock.operator.delete.mockResolvedValue({ id: 5 });
		await operatorActions.deleteOperator(postEvent({ deleteId: '5' }));

		expect(loggedData()).toMatchObject({ action: 'DELETE', description: 'John Smith (123456)' });
	});
});

describe('writeToLogger description', () => {
	const request = new Request('http://localhost/admin');

	it('truncates to 200 characters', async () => {
		await writeToLogger({
			request,
			action: 'LOCK',
			entityType: 'PartGroup',
			description: 'x'.repeat(500)
		});

		expect(loggedData().description).toHaveLength(200);
	});

	it('does not split an emoji at the cut', async () => {
		await writeToLogger({
			request,
			action: 'LOCK',
			entityType: 'PartGroup',
			description: 'x'.repeat(199) + '😀'
		});

		expect(loggedData().description).toBe('x'.repeat(199));
	});

	it('leaves the description out when none is given', async () => {
		await writeToLogger({ request, action: 'UNLOCK', entityType: 'PartGroup' });

		expect(loggedData()).not.toHaveProperty('description');
	});
});
