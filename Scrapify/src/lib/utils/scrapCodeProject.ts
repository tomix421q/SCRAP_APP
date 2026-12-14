/**
 * The `vScrapCodes` view keeps the project of a scrap code as free text: one project ("W206"),
 * several projects that share the codes ("W206/V295/W214/W520/") or a vehicle series
 * ("BR206 (W206/V297/V295)", "VOGEL/BR206/EVA2"). Part numbers and part groups use one project
 * ("W206"), so a scrap code belongs to a project when its text names the project or its series
 * as a whole word.
 */

/** Vehicle series that scrap code texts name instead of the projects, with the projects they cover. */
const PROJECT_SERIES: Readonly<Record<string, readonly string[]>> = {
	BR206: ['W206', 'V297', 'V295']
};

/** The names a scrap code text may use for the project: the project itself and its series. */
export function scrapCodeProjectNames(project: string): string[] {
	const series = Object.entries(PROJECT_SERIES)
		.filter(([, projects]) => projects.includes(project))
		.map(([name]) => name);
	return [project, ...series];
}

function escapeRegExp(text: string): string {
	return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Whether `text` contains `word` with no letter or digit right before or after it (case ignored). */
export function containsWord(text: string, word: string): boolean {
	if (!word) return false;
	return new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRegExp(word)}($|[^\\p{L}\\p{N}])`, 'iu').test(text);
}

/** Whether the scrap code project text (e.g. "BR206 (W206/V297/V295)") belongs to the project. */
export function isScrapCodeOfProject(reasonProject: string | null, project: string): boolean {
	if (!reasonProject) return false;
	return scrapCodeProjectNames(project).some((name) => containsWord(reasonProject, name));
}

/**
 * A `vScrapCodes` filter that the database can run: every row whose text contains the project or
 * its series. It also lets through longer names ("W2060" for "W206"), so filter its rows with
 * `isScrapCodeOfProject` afterwards.
 */
export function scrapCodeProjectWhere(project: string) {
	return {
		OR: scrapCodeProjectNames(project).map((name) => ({ Reason_Project: { contains: name } }))
	};
}
