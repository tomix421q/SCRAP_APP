import { error } from '@sveltejs/kit';
import z from 'zod';
import type { RequestHandler } from './$types';
import prismaClient from '@/server/prisma';
import { findCardHolder } from '@/server/cardHolder';
import { writeToLogger } from '@/utils/serverHelp';
import { buildXlsxSheets, xlsxResponse, type XlsxSheet } from '@/utils/xlsx.server';
import {
	CUN_REPORT_SHIFTS,
	buildDefectPareto,
	buildReportRows,
	reportRange,
	type CunParetoRow,
	type CunReportRow
} from '@/cun/report';

const querySchema = z.object({
	date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be YYYY-MM-DD'),
	shift: z.enum(CUN_REPORT_SHIFTS)
});

/** Card ID as a number, or `null` when it is not a plain positive integer. */
function toCardNumber(cardId: string): number | null {
	const cardNumber = Number(cardId);
	return /^\d+$/.test(cardId) && Number.isSafeInteger(cardNumber) ? cardNumber : null;
}

const dataSheet: XlsxSheet<CunReportRow> = {
	name: 'Data',
	rows: [],
	columns: [
		{ header: 'Date', value: (row) => row.date },
		{ header: 'Shift', value: (row) => row.shift },
		{ header: 'Time', value: (row) => row.time },
		{ header: 'Operator', value: (row) => row.operator },
		// A number cell, so Excel filters and sorts it without a "number stored as text" warning.
		{ header: 'Card ID', value: (row) => toCardNumber(row.cardId) ?? row.cardId },
		{ header: 'Part number', value: (row) => row.partNumber },
		{ header: 'Project', value: (row) => row.project },
		{ header: 'Material', value: (row) => row.material },
		{ header: 'Cavity', value: (row) => row.cavity },
		{ header: 'Section', value: (row) => row.section },
		{ header: 'Group', value: (row) => row.group },
		{ header: 'Detail', value: (row) => row.detail }
	]
};

const paretoSheet: XlsxSheet<CunParetoRow> = {
	name: 'Pareto',
	rows: [],
	columns: [
		{ header: 'Defect', value: (row) => row.defect },
		{ header: 'Count', value: (row) => row.count },
		{ header: '%', value: (row) => Math.round(row.percent * 100) / 100 },
		{ header: 'Cumulative %', value: (row) => Math.round(row.cumulativePercent * 100) / 100 }
	]
};

/** Operator names by card ID, looked up once per unique card; unknown cards are left out. */
async function loadOperatorNames(cardIds: readonly string[]): Promise<Map<string, string>> {
	const names = new Map<string, string>();
	await Promise.all(
		[...new Set(cardIds)].map(async (cardId) => {
			const cardNumber = toCardNumber(cardId);
			if (cardNumber === null) return;
			try {
				const holder = await findCardHolder(cardNumber);
				if (holder) names.set(cardId, holder.fullName);
			} catch (err) {
				// A failed name lookup leaves the name empty (the Card ID column stays), it must not break the export.
				console.error('Failed to resolve card holder for CUN NOK export:', err);
			}
		})
	);
	return names;
}

/** Exports the CUN NOK defects of one shift (or the whole day) to .xlsx: sheets Data and Pareto. */
export const GET: RequestHandler = async (event) => {
	const parsed = querySchema.safeParse({
		date: event.url.searchParams.get('date'),
		shift: event.url.searchParams.get('shift')
	});
	if (!parsed.success) {
		throw error(400, { message: 'Invalid date or shift.' });
	}
	const { date, shift } = parsed.data;

	let range: { from: Date; to: Date };
	try {
		range = reportRange(date, shift);
	} catch {
		throw error(400, { message: 'Invalid date or shift.' });
	}

	let parts;
	try {
		parts = await prismaClient.cunNokPart.findMany({
			where: { createdAt: { gte: range.from, lt: range.to } },
			include: { defects: { orderBy: { id: 'asc' } } },
			orderBy: [{ createdAt: 'asc' }, { id: 'asc' }]
		});
	} catch (err) {
		console.error('Failed to load CUN NOK parts for export:', err);
		throw error(500, { message: 'Export failed. Please try again later.' });
	}

	const operatorNames = await loadOperatorNames(parts.map((part) => part.createdBy));
	const buffer = buildXlsxSheets([
		{ ...dataSheet, rows: buildReportRows(parts, operatorNames) },
		{ ...paretoSheet, rows: buildDefectPareto(parts) }
	]);

	// Logging must never block the download (writeToLogger can also throw on the session lookup).
	try {
		const logResult = await writeToLogger({
			request: event.request,
			action: 'EXPORT',
			entityType: 'CunNokPart'
		});
		if (logResult && !logResult.success) {
			console.error('Failed to log CUN NOK export:', logResult.error);
		}
	} catch (err) {
		console.error('Failed to log CUN NOK export:', err);
	}

	return xlsxResponse(buffer, `cun-nok_${date}_${shift}.xlsx`);
};
