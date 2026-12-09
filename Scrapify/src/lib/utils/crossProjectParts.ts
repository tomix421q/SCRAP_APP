/** Minimal shape of a part record that carries the project it is filed under. */
export interface ProjectPart {
	Material: string;
	Project: string | null;
}

/** Compares like SQL Server's default collation: case-insensitive, surrounding spaces ignored. */
const normalizeProject = (project: string) => project.trim().toLowerCase();

/**
 * Parts not filed under `project`. A part without any project counts as cross-project too,
 * since it is not a part of `project`.
 */
export function findCrossProjectParts<T extends ProjectPart>(
	parts: readonly T[],
	project: string
): T[] {
	const own = normalizeProject(project);
	return parts.filter((part) => normalizeProject(part.Project ?? '') !== own);
}
