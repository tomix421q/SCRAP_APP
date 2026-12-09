/** Minimal shape of a part record that carries the project it is filed under. */
export interface ProjectPart {
	Material: string;
	Project: string | null;
}

/** Compares like SQL Server's default collation: case-insensitive, surrounding spaces ignored. */
const normalizeProject = (project: string) => project.trim().toLowerCase();

/**
 * Parts filed under a project other than `project`.
 * A part without a project is not counted as cross-project.
 */
export function findCrossProjectParts<T extends ProjectPart>(
	parts: readonly T[],
	project: string
): T[] {
	const own = normalizeProject(project);
	return parts.filter((part) => {
		const partProject = normalizeProject(part.Project ?? '');
		return partProject !== '' && partProject !== own;
	});
}
