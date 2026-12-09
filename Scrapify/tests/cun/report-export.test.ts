import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as XLSX from 'xlsx';

// Prisma and auth are fully mocked: these tests must never touch a real database.
const prismaMock = vi.hoisted(() => ({
	cunNokPart: { findMany: vi.fn() },
	operator: { findUnique: vi.fn() },
	user: { findUnique: vi.fn() },
	activityLogs: { create: vi.fn() }
}));

vi.mock('@/server/prisma', () => ({ default: prismaMock }));
vi.mock('@/auth/auth', () => ({
	auth: { api: { getSession: vi.fn(async () => ({ user: { id: 'u1' }, session: { id: 's1' } })) } }
}));

import { GET } from '../../src/routes/(Client)/cun/report/export/+server';
import { reportRange } from '@/cun/report';

/** DB time: local wall-clock time in the UTC fields. */
const at = (day: number, hour: number, minute = 0) =>
	new Date(Date.UTC(2026, 11, day, hour, minute));

function part(id: number, createdAt: Date, defectKeys: string[], createdBy = '1001') {
	return {
		id,
		scan: `SCAN-${id}`,
		partNumber: 'MY0575474-9L41',
		project: 'X540',
		material: 'SOFTORINO',
		cavity: 2,
		createdBy,
		createdAt,
		defects: defectKeys.map((defectKey, i) => ({
			id: id * 10 + i,
			partId: id,
			section: 'M',
			defectKey
		}))
	};
}

async function runExport(query: string) {
	const url = new URL(`http://localhost/cun/report/export?${query}`);
	return GET({ url, request: new Request(url) } as never);
}

async function readWorkbook(response: Response) {
	const workbook = XLSX.read(Buffer.from(await response.arrayBuffer()), { type: 'buffer' });
	const rows = (name: string) =>
		XLSX.utils.sheet_to_json<unknown[]>(workbook.Sheets[name], { header: 1, defval: null });
	return { names: workbook.SheetNames, data: rows('Data'), pareto: rows('Pareto') };
}

async function statusOf(query: string) {
	try {
		await runExport(query);
	} catch (err) {
		return (err as { status: number }).status;
	}
	return 200;
}

beforeEach(() => {
	vi.clearAllMocks();
	prismaMock.cunNokPart.findMany.mockResolvedValue([]);
	prismaMock.operator.findUnique.mockResolvedValue(null);
	prismaMock.user.findUnique.mockResolvedValue(null);
});

describe('reportRange', () => {
	it('night shift of D runs from D 22:00 to D+1 06:00', () => {
		const { from, to } = reportRange('2026-12-09', 'night');
		expect(from).toEqual(at(9, 22));
		expect(to).toEqual(at(10, 6));
	});

	it('whole day is all three shifts: D 06:00 to D+1 06:00', () => {
		const { from, to } = reportRange('2026-12-09', 'all');
		expect(from).toEqual(at(9, 6));
		expect(to).toEqual(at(10, 6));
	});
});

describe('GET /cun/report/export', () => {
	it('queries the night shift of D from D 22:00 up to (excluding) D+1 06:00', async () => {
		await runExport('date=2026-12-09&shift=night');

		const { where } = prismaMock.cunNokPart.findMany.mock.calls[0][0];
		expect(where.createdAt).toEqual({ gte: at(9, 22), lt: at(10, 6) });
	});

	it('writes one Data row per defect and resolves the operator name once per card', async () => {
		prismaMock.cunNokPart.findMany.mockResolvedValue([
			part(1, at(9, 7, 15), ['bubble.alongSeam', 'orangeSkin', 'bubble.edge']),
			part(2, at(9, 8, 0), ['bubble.edge'])
		]);
		prismaMock.operator.findUnique.mockResolvedValue({ fullName: 'Jan Novak' });

		const response = await runExport('date=2026-12-09&shift=morning');
		const { names, data } = await readWorkbook(response);

		expect(names).toEqual(['Data', 'Pareto']);
		expect(response.headers.get('Content-Disposition')).toContain(
			'cun-nok_2026-12-09_morning.xlsx'
		);
		expect(data[0]).toEqual([
			'Date',
			'Shift',
			'Time',
			'Operator',
			'Card ID',
			'Part number',
			'Project',
			'Material',
			'Cavity',
			'Section',
			'Group',
			'Detail'
		]);
		expect(data).toHaveLength(5);
		expect(data.slice(1, 4).map((row) => row.slice(0, 10))).toEqual(
			Array(3).fill([
				'2026-12-09',
				'Morning',
				'07:15',
				'Jan Novak',
				1001,
				'MY0575474-9L41',
				'X540',
				'SOFTORINO',
				2,
				'M'
			])
		);
		expect(data.slice(1, 4).map((row) => row[10])).toEqual(['Bubble', 'Orange skin', 'Bubble']);
		expect(data[1][11]).toBe('Along the seam');
		expect(data[2][11]).toBe('');
		// Both parts share card 1001: one lookup.
		expect(prismaMock.operator.findUnique).toHaveBeenCalledTimes(1);
	});

	it('leaves the name empty but keeps the card ID when the card is unknown', async () => {
		prismaMock.cunNokPart.findMany.mockResolvedValue([part(1, at(9, 7), ['orangeSkin'], '555')]);

		const { data } = await readWorkbook(await runExport('date=2026-12-09&shift=morning'));

		expect(data[1][3] ?? '').toBe('');
		expect(data[1][4]).toBe(555);
	});

	it('writes a Pareto sorted descending with the cumulative share ending at 100', async () => {
		prismaMock.cunNokPart.findMany.mockResolvedValue([
			part(1, at(9, 7), ['orangeSkin', 'bubble.edge']),
			part(2, at(9, 8), ['bubble.edge']),
			part(3, at(9, 9), ['bubble.edge', 'bubble.alongSeam'])
		]);

		const { pareto } = await readWorkbook(await runExport('date=2026-12-09&shift=all'));

		expect(pareto[0]).toEqual(['Defect', 'Count', '%', 'Cumulative %']);
		const counts = pareto.slice(1).map((row) => row[1]);
		expect(counts).toEqual([3, 1, 1]);
		expect(pareto[1][0]).toBe('Bubble – On the edge');
		expect(pareto[1][2]).toBe(60);
		expect(pareto.at(-1)![3]).toBe(100);
	});

	it('returns a file with headers only for an empty shift', async () => {
		const response = await runExport('date=2026-12-09&shift=afternoon');
		const { data, pareto } = await readWorkbook(response);

		expect(response.status).toBe(200);
		expect(data).toHaveLength(1);
		expect(pareto).toEqual([['Defect', 'Count', '%', 'Cumulative %']]);
	});

	it.each([
		'',
		'date=2026-12-09',
		'shift=night',
		'date=2026-13-40&shift=night',
		'date=09.12.2026&shift=night',
		'date=2026-12-09&shift=evening'
	])('rejects invalid parameters (%s) with 400', async (query) => {
		expect(await statusOf(query)).toBe(400);
		expect(prismaMock.cunNokPart.findMany).not.toHaveBeenCalled();
	});

	it('still downloads when logging fails', async () => {
		prismaMock.activityLogs.create.mockRejectedValue(new Error('log down'));

		const response = await runExport('date=2026-12-09&shift=night');

		expect(response.status).toBe(200);
	});
});
