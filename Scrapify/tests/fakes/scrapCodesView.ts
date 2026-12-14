/** A `vScrapCodes` row with the columns the tests care about. */
export type ScrapCodeRow = {
	Reason_Code: string;
	Reason_Description: string | null;
	Reason_Project: string | null;
};

type StringFilter = string | { contains?: string; in?: string[] };
type ScrapCodeWhere = {
	Reason_Code?: StringFilter;
	Reason_Project?: StringFilter;
	OR?: ScrapCodeWhere[];
	AND?: ScrapCodeWhere[];
};

/** SQL Server compares with a case-insensitive collation, so the fake does too. */
function matchesString(value: string | null, filter: StringFilter): boolean {
	if (typeof filter === 'string') return value?.toLowerCase() === filter.toLowerCase();
	if (value === null) return false;
	if (filter.in && !filter.in.includes(value)) return false;
	if (filter.contains && !value.toLowerCase().includes(filter.contains.toLowerCase())) return false;
	return true;
}

function matchesWhere(row: ScrapCodeRow, where: ScrapCodeWhere): boolean {
	if (where.Reason_Code !== undefined && !matchesString(row.Reason_Code, where.Reason_Code))
		return false;
	if (
		where.Reason_Project !== undefined &&
		!matchesString(row.Reason_Project, where.Reason_Project)
	)
		return false;
	if (where.OR && !where.OR.some((part) => matchesWhere(row, part))) return false;
	if (where.AND && !where.AND.every((part) => matchesWhere(row, part))) return false;
	return true;
}

/**
 * A stand-in for `prismaClient.vScrapCodes.findMany` that applies the `where` filters the app uses
 * (equals, `contains`, `in`, `OR`, `AND`) to the given rows, so tests check real filtering.
 */
export function fakeScrapCodesFindMany(rows: readonly ScrapCodeRow[]) {
	return async (args?: { where?: ScrapCodeWhere }) =>
		rows.filter((row) => matchesWhere(row, args?.where ?? {}));
}

/** Real project texts from the `vScrapCodes` view, plus one that must not match W206. */
export const SCRAP_CODE_ROWS: ScrapCodeRow[] = [
	{ Reason_Code: 'SA01H', Reason_Description: 'Bubble', Reason_Project: 'BR206 (W206/V297/V295)' },
	{ Reason_Code: 'SA01V', Reason_Description: 'Bubble', Reason_Project: 'W206/V295/W214/W520/ ' },
	{ Reason_Code: 'SA01Y', Reason_Description: 'Bubble', Reason_Project: 'W206' },
	{ Reason_Code: 'SA01Q', Reason_Description: 'Bubble', Reason_Project: 'W206/V297/V295/W214' },
	{ Reason_Code: 'SA01C', Reason_Description: 'Cut', Reason_Project: 'VOGEL/BR206/EVA2' },
	{ Reason_Code: 'XA01A', Reason_Description: 'Crack', Reason_Project: 'X540' },
	{ Reason_Code: 'XA01S', Reason_Description: 'Seam', Reason_Project: 'X540/W520 MF' },
	{ Reason_Code: 'ZZ01A', Reason_Description: 'Other', Reason_Project: 'W2060' }
];
