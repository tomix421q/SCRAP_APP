/**
 * Pure building blocks of the CUN NOK shift report: the DB range of a shift (or the whole day),
 * the Data rows (one per defect) and the Pareto ranking. English names: the report is for management.
 * No Prisma or SvelteKit imports.
 */
import {
	CUN_SHIFTS,
	defectLabel,
	parseDefectKey,
	shiftOf,
	shiftRange,
	type CunShift
} from './catalog';
import type { CunSection } from './catalog';

/** A shift, or `all` for the whole day (all three shifts of the date). */
export type CunReportShift = CunShift | 'all';

export const CUN_REPORT_SHIFTS = [...CUN_SHIFTS.map(({ key }) => key), 'all'] as const;

/**
 * DB-time range of the report (`to` exclusive). The whole day is all three shifts of the date,
 * so D 06:00 until D+1 06:00, consistent with a night shift belonging to the date it starts on.
 * Throws a `RangeError` for an invalid `YYYY-MM-DD` date.
 */
export function reportRange(date: string, shift: CunReportShift): { from: Date; to: Date } {
	if (shift !== 'all') return shiftRange(date, shift);
	return { from: shiftRange(date, 'morning').from, to: shiftRange(date, 'night').to };
}

/** A saved part as the report needs it (a subset of `CunNokPart` with its defects). */
export interface CunReportPart {
	id: number;
	partNumber: string;
	project: string;
	material: string;
	cavity: number;
	/** Operator card ID. */
	createdBy: string;
	/** Local wall-clock time in the UTC fields. */
	createdAt: Date;
	defects: readonly { section: string; defectKey: string }[];
}

export interface CunReportRow {
	date: string;
	shift: string;
	time: string;
	/** Operator name; empty when the card is not found. */
	operator: string;
	cardId: string;
	partNumber: string;
	project: string;
	material: string;
	cavity: number;
	section: CunSection | string;
	group: string;
	detail: string;
}

const SHIFT_NAMES: Record<CunShift, string> = {
	morning: 'Morning',
	afternoon: 'Afternoon',
	night: 'Night'
};

/** `HH:MM` from the UTC fields. */
function timeOf(date: Date): string {
	return date.toISOString().slice(11, 16);
}

/** English group and detail names of a defect key; an unknown key is shown as is. */
function defectNames(defectKey: string): { group: string; detail: string } {
	if (!parseDefectKey(defectKey)) return { group: defectKey, detail: '' };
	const [group, detail = ''] = defectLabel(defectKey, 'en').split(' – ');
	return { group, detail };
}

/**
 * One row per defect (a part with 3 defects gives 3 rows with the same part data), in the order
 * of the parts. `operatorNames` maps a card ID to a name; an unknown card leaves the name empty.
 */
export function buildReportRows(
	parts: readonly CunReportPart[],
	operatorNames: ReadonlyMap<string, string>
): CunReportRow[] {
	return parts.flatMap((part) => {
		const { shift, shiftDate } = shiftOf(part.createdAt);
		return part.defects.map((defect) => ({
			date: shiftDate,
			shift: SHIFT_NAMES[shift],
			time: timeOf(part.createdAt),
			operator: operatorNames.get(part.createdBy) ?? '',
			cardId: part.createdBy,
			partNumber: part.partNumber,
			project: part.project,
			material: part.material,
			cavity: part.cavity,
			section: defect.section,
			...defectNames(defect.defectKey)
		}));
	});
}

export interface CunParetoRow {
	defect: string;
	count: number;
	percent: number;
	cumulativePercent: number;
}

/**
 * Defect ranking, most frequent first (ties by name), with share and cumulative share in %.
 * Every defect is listed; the cumulative share ends at 100.
 */
export function buildDefectPareto(parts: readonly CunReportPart[]): CunParetoRow[] {
	const counts = new Map<string, number>();
	for (const part of parts) {
		for (const { defectKey } of part.defects) {
			const label = defectLabel(defectKey, 'en');
			counts.set(label, (counts.get(label) ?? 0) + 1);
		}
	}
	const total = [...counts.values()].reduce((sum, count) => sum + count, 0);
	let cumulative = 0;
	return [...counts]
		.sort(([nameA, a], [nameB, b]) => b - a || nameA.localeCompare(nameB))
		.map(([defect, count]) => {
			cumulative += count;
			return {
				defect,
				count,
				percent: (count / total) * 100,
				cumulativePercent: Math.min(100, (cumulative / total) * 100)
			};
		});
}
