import { beforeEach, describe, expect, it, vi } from 'vitest';
import { usedValueItems } from '$lib/utils/usedValueItems';

const prismaMock = {
	partGroup: { groupBy: vi.fn() },
	labelGroup: { groupBy: vi.fn() }
};
vi.mock('@/server/prisma', () => ({ default: prismaMock }));

const { listPartGroupProjects, listLabelProjects } = await import('$lib/server/usedProjects');

describe('usedValueItems', () => {
	it('lists only the used values, sorted', () => {
		expect(usedValueItems(['X590', 'X540'])).toEqual([
			{ id: 'X540', name: 'X540' },
			{ id: 'X590', name: 'X590' }
		]);
	});

	it('keeps the selected value even when nothing uses it yet', () => {
		expect(usedValueItems(['X540'], 'H02').map((item) => item.id)).toEqual(['H02', 'X540']);
	});

	it('does not repeat a selected value that is already used, and ignores an empty one', () => {
		expect(usedValueItems(['X540'], 'X540').map((item) => item.id)).toEqual(['X540']);
		expect(usedValueItems([], '')).toEqual([]);
	});
});

describe('used projects', () => {
	beforeEach(() => vi.clearAllMocks());

	it('returns the projects part groups use, without the empty one', async () => {
		prismaMock.partGroup.groupBy.mockResolvedValue([
			{ vProject: 'X540' },
			{ vProject: null },
			{ vProject: 'X590' }
		]);
		await expect(listPartGroupProjects()).resolves.toEqual(['X540', 'X590']);
		expect(prismaMock.partGroup.groupBy).toHaveBeenCalledWith({ by: ['vProject'] });
	});

	it('returns the projects labels use', async () => {
		prismaMock.labelGroup.groupBy.mockResolvedValue([{ vProject: 'P1' }]);
		await expect(listLabelProjects()).resolves.toEqual(['P1']);
	});
});
