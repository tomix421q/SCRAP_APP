/** A scrap code used by a part group (a `PartGroupScrapCodes` row with its part group name). */
export type ScrapCodeUsage = {
	code: string;
	partGroup: string;
	vProject?: string | null;
	/** Description stored on the part group's scrap code. */
	description?: string | null;
};

/** A `vScrapCodes` view row (only the columns the check needs). */
export type ScrapCodeViewRow = {
	Reason_Code: string;
	Reason_Description?: string | null;
	Reason_Description_SK?: string | null;
	Reason_Description_EN?: string | null;
	Reason_Process_EN?: string | null;
};

export type MissingProblem = 'not-in-view' | 'missing-sk' | 'missing-en' | 'missing-sk-en';

/** Languages whose descriptions live in the repo JSON (`scrapCodeDescriptions.json`), not in the view. */
export type RepoLanguage = 'ne' | 'uk';

export const REPO_LANGUAGES: readonly RepoLanguage[] = ['ne', 'uk'];

/** Repo-maintained descriptions: `Reason_Code` → text per language. */
export type RepoScrapCodeDescriptions = Record<string, Partial<Record<RepoLanguage, string>>>;

export type MissingScrapCodeTranslation = {
	code: string;
	/** SK/EN problem from the view; `null` when only the repo languages are missing. */
	problem: MissingProblem | null;
	/** Repo languages (NE/UK) without a description. Present only when `repoDescriptions` was checked. */
	missingRepoLanguages?: RepoLanguage[];
	/** Original `Reason_Description` from the view, or the description stored on the part group. */
	description: string;
	process: string;
	/** Part groups using the code, as `name (vProject)`, sorted and unique. */
	partGroups: string[];
};

const isBlank = (value: string | null | undefined) => !value || value.trim() === '';

/**
 * Compares scrap codes used by part groups with the `vScrapCodes` view rows and returns the codes
 * whose SK/EN description is blank or which are missing from the view. Pure: no DB access.
 * With `repoDescriptions` it also reports codes lacking an NE/UK description in that JSON.
 */
export function findMissingScrapCodeTranslations(
	usages: ScrapCodeUsage[],
	rows: ScrapCodeViewRow[],
	repoDescriptions?: RepoScrapCodeDescriptions
): MissingScrapCodeTranslation[] {
	const rowsByCode = new Map<string, ScrapCodeViewRow[]>();
	for (const row of rows)
		rowsByCode.set(row.Reason_Code, [...(rowsByCode.get(row.Reason_Code) ?? []), row]);

	const usagesByCode = new Map<string, ScrapCodeUsage[]>();
	for (const usage of usages)
		usagesByCode.set(usage.code, [...(usagesByCode.get(usage.code) ?? []), usage]);

	const result: MissingScrapCodeTranslation[] = [];
	for (const [code, codeUsages] of usagesByCode) {
		const codeRows = rowsByCode.get(code) ?? [];
		// A code counts as translated when any view row for it has the text (view codes should be unique).
		const hasSk = codeRows.some((row) => !isBlank(row.Reason_Description_SK));
		const hasEn = codeRows.some((row) => !isBlank(row.Reason_Description_EN));

		let problem: MissingProblem | null = null;
		if (codeRows.length === 0) problem = 'not-in-view';
		else if (!hasSk && !hasEn) problem = 'missing-sk-en';
		else if (!hasSk) problem = 'missing-sk';
		else if (!hasEn) problem = 'missing-en';
		const missingRepoLanguages = repoDescriptions
			? REPO_LANGUAGES.filter((lang) => isBlank(repoDescriptions[code]?.[lang]))
			: [];
		if (!problem && missingRepoLanguages.length === 0) continue;

		const description =
			codeRows.find((row) => !isBlank(row.Reason_Description))?.Reason_Description ??
			codeUsages.find((usage) => !isBlank(usage.description))?.description ??
			'';
		const partGroups = [
			...new Set(
				codeUsages.map((usage) =>
					usage.vProject ? `${usage.partGroup} (${usage.vProject})` : usage.partGroup
				)
			)
		].sort((a, b) => a.localeCompare(b));

		result.push({
			code,
			problem,
			...(missingRepoLanguages.length > 0 ? { missingRepoLanguages } : {}),
			description: description.trim(),
			process:
				codeRows.find((row) => !isBlank(row.Reason_Process_EN))?.Reason_Process_EN?.trim() ?? '',
			partGroups
		});
	}
	return result.sort((a, b) => a.code.localeCompare(b.code));
}

const PROBLEM_LABEL: Record<MissingProblem, string> = {
	'not-in-view': 'chýba vo view',
	'missing-sk': 'chýba SK popis',
	'missing-en': 'chýba EN popis',
	'missing-sk-en': 'chýba SK aj EN popis'
};

/** Plain-text report that can be pasted into an email to whoever maintains the view. */
export function formatMissingReport(
	missing: MissingScrapCodeTranslation[],
	checkedCodes: number
): string {
	if (missing.length === 0)
		return `Všetkých ${checkedCodes} použitých scrap codes má popis vo všetkých jazykoch. Nič nechýba.`;

	const lines = [
		`Scrap codes bez prekladu: ${missing.length} z ${checkedCodes} použitých v part groups.`,
		''
	];
	for (const item of missing) {
		const problems = [
			...(item.problem ? [PROBLEM_LABEL[item.problem]] : []),
			...(item.missingRepoLanguages ?? []).map((lang) => `chýba ${lang.toUpperCase()} popis`)
		];
		lines.push(`${item.code} – ${problems.join(', ')}`);
		lines.push(`  Popis: ${item.description || '(bez popisu)'}`);
		if (item.process) lines.push(`  Proces: ${item.process}`);
		lines.push(`  Part groups: ${item.partGroups.join(', ')}`);
		lines.push('');
	}
	return lines.join('\n').trimEnd();
}
