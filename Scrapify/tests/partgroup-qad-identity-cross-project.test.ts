import { beforeEach, describe, expect, it, vi } from 'vitest';

// Prisma and auth are fully mocked: these tests must never touch a real database.
const prismaMock = vi.hoisted(() => ({
	partGroup: { create: vi.fn(), update: vi.fn(), findUnique: vi.fn() },
	vParts: { findMany: vi.fn() },
	vScrapCodes: { findMany: vi.fn() },
	user: { findUnique: vi.fn() }
}));

vi.mock('@/server/prisma', () => ({ default: prismaMock }));
vi.mock('@/auth/auth', () => ({
	auth: { api: { getSession: vi.fn(async () => ({ user: { id: 'u1' }, session: { id: 's1' } })) } }
}));
vi.mock('$env/dynamic/private', () => ({ env: { PARTGROUP_PHOTO_DIR: '' } }));

import { actions } from '../src/routes/(Admin)/admin/partgroups/+page.server';

function groupEvent(
	partNumbers: string[],
	qadIdentity: string,
	extra: Record<string, string> = {}
) {
	const formData = new FormData();
	const values: Record<string, string> = {
		groupName: 'Clips',
		vProject: 'X540',
		interfaceName: 'Clips',
		isRebuild: 'false',
		qadIdentity,
		partNumbers: JSON.stringify(partNumbers),
		scrapCodes: JSON.stringify([{ code: 'SA100', isOtherComponent: false }]),
		...extra
	};
	for (const [key, value] of Object.entries(values)) formData.set(key, value);
	return {
		request: new Request('http://localhost/admin/partgroups', { method: 'POST', body: formData })
	} as never;
}

/** vParts rows the mocked view returns for the requested part numbers. */
const vPartsRows = [
	{ Material: 'OWN-1', Project: 'X540' },
	{ Material: 'CLIP-205', Project: '205' },
	{ Material: 'CLIP-214', Project: '214' },
	{ Material: 'NO-PROJECT', Project: null },
	{ Material: 'OWN-PADDED', Project: 'x540 ' }
];

beforeEach(() => {
	vi.clearAllMocks();
	prismaMock.user.findUnique.mockResolvedValue({ role: 'MODERATOR' });
	prismaMock.partGroup.create.mockResolvedValue({ id: 7, name: 'Clips' });
	prismaMock.partGroup.update.mockResolvedValue({ id: 7, name: 'Clips' });
	prismaMock.partGroup.findUnique.mockResolvedValue({
		vProject: 'X540',
		owners: [],
		isLocked: false
	});
	prismaMock.vScrapCodes.findMany.mockResolvedValue([]);
	prismaMock.vParts.findMany.mockImplementation(
		async (args: { where?: { Material?: { in?: string[] } } }) => {
			const wanted = args.where?.Material?.in ?? [];
			return vPartsRows.filter((row) => wanted.includes(row.Material));
		}
	);
});

const saveActions = [
	[
		'createPartGroup',
		(parts: string[], qad: string) => actions.createPartGroup(groupEvent(parts, qad))
	],
	[
		'editGroup',
		(parts: string[], qad: string) => actions.editGroup(groupEvent(parts, qad, { id: '7' }))
	]
] as const;

const writes = () => [
	...prismaMock.partGroup.create.mock.calls,
	...prismaMock.partGroup.update.mock.calls
];

describe('QAD identity excludes cross-project part numbers', () => {
	for (const [name, save] of saveActions) {
		it(`${name} refuses a QAD identity with part numbers of another project and writes nothing`, async () => {
			const result = await save(['OWN-1', 'CLIP-205', 'CLIP-214'], 'BOX');

			expect(result).toMatchObject({
				status: 400,
				data: {
					success: false,
					error: {
						qadIdentity: [expect.stringMatching(/CLIP-205 \(205\).*CLIP-214 \(214\)/)]
					}
				}
			});
			expect(result).toMatchObject({
				data: { error: { qadIdentity: [expect.not.stringContaining('OWN-1')] } }
			});
			expect(writes()).toHaveLength(0);
		});

		it(`${name} saves a cross-project part number without QAD identity`, async () => {
			const result = await save(['OWN-1', 'CLIP-205'], '');

			expect(result).toMatchObject({ success: true });
			expect(writes()).toHaveLength(1);
		});

		it(`${name} saves a QAD identity with a part number missing in vParts`, async () => {
			const result = await save(['OWN-1', 'GONE-1'], 'BOX');

			expect(result).toMatchObject({ success: true });
			expect(writes()).toHaveLength(1);
		});

		it(`${name} refuses a QAD identity with a part number that has no project in vParts`, async () => {
			const result = await save(['OWN-1', 'NO-PROJECT'], 'BOX');

			expect(result).toMatchObject({
				status: 400,
				data: { error: { qadIdentity: [expect.stringContaining('NO-PROJECT (no project)')] } }
			});
			expect(writes()).toHaveLength(0);
		});

		it(`${name} saves a part number without project when QAD identity is empty`, async () => {
			const result = await save(['OWN-1', 'NO-PROJECT'], '');

			expect(result).toMatchObject({ success: true });
			expect(writes()).toHaveLength(1);
		});

		it(`${name} treats a project that differs only in case or padding as its own`, async () => {
			const result = await save(['OWN-PADDED'], 'BOX');

			expect(result).toMatchObject({ success: true });
			expect(writes()).toHaveLength(1);
		});

		it(`${name} saves a QAD identity with part numbers of its own project`, async () => {
			const result = await save(['OWN-1'], 'BOX');

			expect(result).toMatchObject({ success: true });
			expect(writes()).toHaveLength(1);
		});
	}
});
