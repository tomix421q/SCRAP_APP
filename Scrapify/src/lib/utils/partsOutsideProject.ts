/** Minimal shape of a part record that carries the project it is filed under. */
export interface ProjectPart {
	Material: string;
	Project: string | null;
}

/** Compares like SQL Server's default collation: case-insensitive, surrounding spaces ignored. */
const normalizeProject = (project: string) => project.trim().toLowerCase();

/** Parts not filed under `project`: those of another project and those without any project. */
export function findPartsOutsideProject<T extends ProjectPart>(
	parts: readonly T[],
	project: string
): T[] {
	const own = normalizeProject(project);
	return parts.filter((part) => normalizeProject(part.Project ?? '') !== own);
}
