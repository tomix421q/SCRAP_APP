/**
 * Combobox items for the values in use, plus `selected` so the current choice still shows in
 * the trigger even when nothing uses it yet. Sorted, empty values and duplicates left out.
 */
export function usedValueItems(
	used: readonly string[],
	selected = ''
): { id: string; name: string }[] {
	return [...new Set([...used, selected])]
		.filter((value) => value !== '')
		.sort((a, b) => a.localeCompare(b))
		.map((value) => ({ id: value, name: value }));
}
