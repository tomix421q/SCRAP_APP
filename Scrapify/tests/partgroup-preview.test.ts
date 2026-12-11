import { beforeEach, describe, expect, it, vi } from 'vitest';

// Prisma and auth are fully mocked: these tests must never touch a real database.
const prismaMock = vi.hoisted(() => ({
	partGroup: { findUnique: vi.fn() },
	vParts: { findMany: vi.fn() }
}));

vi.mock('@/server/prisma', () => ({ default: prismaMock }));
vi.mock('@/auth/auth', () => ({
	auth: { api: { getSession: vi.fn(async () => null) } }
}));

import { readPartGroupPreview } from '@/server/partGroupPreview';
import { GET } from '../src/routes/api/partgroup-preview/[id]/+server';

const UPDATED_AT = new Date('2026-03-04T10:00:00.000Z');

/** A part group row as Prisma returns it with the includes of the preview. */
const storedGroup = (overrides: Record<string, unknown> = {}) => ({
	id: 7,
	name: 'Door carrier',
	interfaceName: 'Carrier',
	vProject: 'X540',
	qadIdentity: '#__206/295/297-TWEETER GRILL',
	isRebuild: true,
	cannotBeMainReason: true,
	invisibleInRebuild: false,
	hiddenInScrap: true,
	hiddenInRebuildFR: true,
	hiddenInRebuildFL: false,
	hiddenInRebuildRR: null,
	hiddenInRebuildRL: true,
	isLocked: true,
	photoFile: null,
	updatedAt: UPDATED_AT,
	owners: [
		{ userId: 'u1', user: { name: 'Anna' } },
		{ userId: 'u2', user: { name: 'Gabriel' } }
	],
	materials: [],
	scrapCodes: [],
	labelGroups: [],
	...overrides
});

const vPartsRows = [
	{ Material: 'OWN-1', Description: 'Carrier', Side: 'FR', Project: 'X540' },
	{ Material: 'CLIP-205', Description: 'Clip', Side: null, Project: '205' },
	{ Material: 'NO-DESC', Description: null, Side: null, Project: 'X540' }
];

beforeEach(() => {
	vi.clearAllMocks();
	prismaMock.partGroup.findUnique.mockResolvedValue(storedGroup());
	prismaMock.vParts.findMany.mockImplementation(
		async (args?: { where?: { Material?: { in?: string[] } } }) => {
			const wanted = args?.where?.Material?.in ?? [];
			return vPartsRows.filter((row) => wanted.includes(row.Material));
		}
	);
});

describe('readPartGroupPreview', () => {
	it('returns null for a part group that does not exist', async () => {
		prismaMock.partGroup.findUnique.mockResolvedValue(null);

		expect(await readPartGroupPreview(99)).toBeNull();
	});

	it('returns the identity, flags, owners and lock of the group', async () => {
		const preview = await readPartGroupPreview(7);

		expect(preview).toMatchObject({
			id: 7,
			vProject: 'X540',
			name: 'Door carrier',
			interfaceName: 'Carrier',
			qadIdentity: '#__206/295/297-TWEETER GRILL',
			isRebuild: true,
			cannotBeMainReason: true,
			invisibleInRebuild: false,
			hiddenInScrap: true,
			// A missing side flag (null in the database) counts as not hidden.
			hiddenInRebuild: { FR: true, FL: false, RR: false, RL: true },
			isLocked: true,
			owners: [
				{ userId: 'u1', user: { name: 'Anna' } },
				{ userId: 'u2', user: { name: 'Gabriel' } }
			]
		});
	});

	it('adds the description and side from vParts to each part number, in the stored order', async () => {
		prismaMock.partGroup.findUnique.mockResolvedValue(
			storedGroup({ materials: [{ material: 'OWN-1' }, { material: 'NO-DESC' }] })
		);

		const preview = await readPartGroupPreview(7);

		expect(preview?.parts).toEqual([
			{
				material: 'OWN-1',
				description: 'Carrier',
				side: 'FR',
				project: 'X540',
				isOtherProject: false
			},
			{ material: 'NO-DESC', description: null, side: null, project: 'X540', isOtherProject: false }
		]);
	});

	it('keeps a part number that vParts does not know, without details and not as another project', async () => {
		prismaMock.partGroup.findUnique.mockResolvedValue(
			storedGroup({ materials: [{ material: 'GONE-1' }] })
		);

		const preview = await readPartGroupPreview(7);

		expect(preview?.parts).toEqual([
			{ material: 'GONE-1', description: null, side: null, project: null, isOtherProject: false }
		]);
	});

	it('flags a part number filed under another project', async () => {
		prismaMock.partGroup.findUnique.mockResolvedValue(
			storedGroup({ materials: [{ material: 'OWN-1' }, { material: 'CLIP-205' }] })
		);

		const preview = await readPartGroupPreview(7);

		expect(
			preview?.parts.map((part) => [part.material, part.isOtherProject, part.project])
		).toEqual([
			['OWN-1', false, 'X540'],
			['CLIP-205', true, '205']
		]);
	});

	it('does not ask vParts anything for a group without part numbers', async () => {
		const preview = await readPartGroupPreview(7);

		expect(preview?.parts).toEqual([]);
		expect(prismaMock.vParts.findMany).not.toHaveBeenCalled();
	});

	it('returns scrap codes with their description and the other component flag', async () => {
		prismaMock.partGroup.findUnique.mockResolvedValue(
			storedGroup({
				scrapCodes: [
					{ id: 1, code: '101', description: 'Crack', isOtherComponent: false },
					{ id: 2, code: '900', description: null, isOtherComponent: true }
				]
			})
		);

		const preview = await readPartGroupPreview(7);

		expect(preview?.scrapCodes).toEqual([
			{ code: '101', description: 'Crack', isOtherComponent: false },
			{ code: '900', description: null, isOtherComponent: true }
		]);
	});

	it('sorts the labels by code', async () => {
		prismaMock.partGroup.findUnique.mockResolvedValue(
			storedGroup({
				labelGroups: [
					{ id: 3, code: 'L-30', vProject: 'X540' },
					{ id: 1, code: 'A-10', vProject: 'X540' },
					{ id: 2, code: 'L-20', vProject: null }
				]
			})
		);

		const preview = await readPartGroupPreview(7);

		expect(preview?.labels).toEqual([
			{ id: 1, code: 'A-10', vProject: 'X540' },
			{ id: 2, code: 'L-20', vProject: null },
			{ id: 3, code: 'L-30', vProject: 'X540' }
		]);
	});

	it('has no photo version for a group without a photo', async () => {
		expect((await readPartGroupPreview(7))?.photoVersion).toBeNull();
	});

	it('takes the update time as the photo version for a group with a photo', async () => {
		prismaMock.partGroup.findUnique.mockResolvedValue(storedGroup({ photoFile: '7.jpg' }));

		expect((await readPartGroupPreview(7))?.photoVersion).toBe(
			Date.parse('2026-03-04T10:00:00.000Z')
		);
	});
});

describe('GET /api/partgroup-preview/[id]', () => {
	const request = (id: string) => GET({ params: { id } } as never);

	it('returns the preview as JSON, without a session', async () => {
		const response = await request('7');

		expect(response.status).toBe(200);
		expect(await response.json()).toMatchObject({
			id: 7,
			name: 'Door carrier',
			photoVersion: null
		});
	});

	it('answers 404 for an id that does not exist', async () => {
		prismaMock.partGroup.findUnique.mockResolvedValue(null);

		await expect(request('99')).rejects.toMatchObject({ status: 404 });
	});

	it.each(['abc', '0', '-3', '1.5', ''])('answers 404 for the invalid id "%s"', async (id) => {
		await expect(request(id)).rejects.toMatchObject({ status: 404 });
		expect(prismaMock.partGroup.findUnique).not.toHaveBeenCalled();
	});
});
