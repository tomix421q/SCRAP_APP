const SCAN_SEPARATOR = ';';

/**
 * Extracts the part number from a scanned code like `BL;MY0649539-9K21;[S22165786]`.
 * Takes the segment between the 1st and 2nd separator; without a 2nd separator everything
 * after the 1st; without any separator the whole text (manually typed part number).
 * The result is trimmed.
 */
export function extractPartNumber(scan: string): string {
	const segments = scan.split(SCAN_SEPARATOR);
	const partNumber = segments.length === 1 ? segments[0] : segments[1];
	return partNumber.trim();
}

/** Minimal shape of a part group the lookup reads. */
export interface WithMaterials {
	materials: readonly { material: string }[];
}

/**
 * Returns the groups whose materials contain an exact, case-insensitive match of the part number.
 * An empty (or whitespace-only) part number matches nothing.
 */
export function findGroupsByPartNumber<T extends WithMaterials>(
	groups: readonly T[],
	partNumber: string
): T[] {
	const needle = partNumber.trim().toLowerCase();
	if (!needle) return [];
	return groups.filter((group) =>
		group.materials.some((m) => m.material.trim().toLowerCase() === needle)
	);
}
