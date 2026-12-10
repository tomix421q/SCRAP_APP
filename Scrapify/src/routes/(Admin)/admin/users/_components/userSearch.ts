/** Keeps users whose name, e-mail or card ID contains `query` and, when set, whose role equals `role`. */
export function filterUsers<
	T extends { name: string; email: string; cardId: number; role: string }
>(users: readonly T[], query: string, role: string): T[] {
	const needle = query.trim().toLowerCase();
	return users.filter(
		(user) =>
			(!role || user.role === role) &&
			(!needle ||
				user.name.toLowerCase().includes(needle) ||
				user.email.toLowerCase().includes(needle) ||
				String(user.cardId).includes(needle))
	);
}
