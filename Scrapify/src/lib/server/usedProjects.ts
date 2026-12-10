import prismaClient from '@/server/prisma';

type ProjectRow = { vProject: string | null };

/** The distinct, non-empty projects of the rows. */
function toProjects(rows: readonly ProjectRow[]): string[] {
	return rows.flatMap((row) => (row.vProject ? [row.vProject] : []));
}

/** Projects that at least one part group uses, for the list's project filter. */
export async function listPartGroupProjects(): Promise<string[]> {
	const rows = await prismaClient.partGroup.groupBy({ by: ['vProject'] });
	return toProjects(rows);
}

/** Projects that at least one label uses, for the list's project filter. */
export async function listLabelProjects(): Promise<string[]> {
	const rows = await prismaClient.labelGroup.groupBy({ by: ['vProject'] });
	return toProjects(rows);
}
