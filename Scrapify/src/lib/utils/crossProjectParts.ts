/** Minimal shape of a part record that carries the project it is filed under. */
export interface ProjectPart {
	Material: string;
	Project: string | null;
}

/**
 * Parts filed under a project other than `project`.
 * A part without a project is not counted as cross-project.
 */
export function findCrossProjectParts<T extends ProjectPart>(
	parts: readonly T[],
	project: string
): T[] {
	return parts.filter((part) => Boolean(part.Project) && part.Project !== project);
}
