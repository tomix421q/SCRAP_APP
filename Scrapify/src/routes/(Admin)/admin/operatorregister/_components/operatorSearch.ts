/**
 * Keeps operators that may scan the label `labelId`: those with it among their allowed labels
 * and those without a label restriction (they may scan every label). `null` keeps all.
 */
export function filterOperatorsByLabel<
	T extends { hasLabelRestriction: boolean; allowedLabels: readonly { id: number }[] }
>(operators: readonly T[], labelId: number | null): T[] {
	if (labelId === null) return [...operators];
	return operators.filter(
		(operator) =>
			!operator.hasLabelRestriction || operator.allowedLabels.some((label) => label.id === labelId)
	);
}

/**
 * Keeps items whose name, card ID or creator (`createdBy`, an e-mail) contains the query
 * (case-insensitive); a blank query keeps all.
 */
export function filterOperators<T extends { fullName: string; cardId: number; createdBy: string }>(
	operators: readonly T[],
	query: string
): T[] {
	const needle = query.trim().toLowerCase();
	if (!needle) return [...operators];
	return operators.filter(
		(operator) =>
			operator.fullName.toLowerCase().includes(needle) ||
			String(operator.cardId).includes(needle) ||
			operator.createdBy.toLowerCase().includes(needle)
	);
}
