import { isEffectivelyLocked, type ItemOwnership } from './adminAccess';

/** One owner with the user's name, as the lists load it (oldest owner first). */
export interface OwnerWithName {
	userId: string;
	user: { name: string };
}

/** Owned item with its owners' names, as the lists load it. */
export interface OwnedListItem extends ItemOwnership {
	owners: readonly OwnerWithName[];
}

/** All owners' names, e.g. "Anna, Gabriel"; falls back when the item has none. */
export const ownerNames = (item: OwnedListItem): string =>
	item.owners.map((owner) => owner.user.name).join(', ') || 'no owner';

/** Short form for tight spots: the first owner and how many more, e.g. "Anna +1". */
export function ownerSummary(item: OwnedListItem): string | null {
	const [first, ...rest] = item.owners;
	if (!first) return null;
	return rest.length > 0 ? `${first.user.name} +${rest.length}` : first.user.name;
}

/** Tooltip of a (possibly cut off) item name: the full name and who owns or locked it. */
export function ownedItemTitle(item: OwnedListItem, name: string): string {
	if (isEffectivelyLocked(item)) return `${name} · locked by ${ownerNames(item)}`;
	return item.owners.length > 0 ? `${name} · owners: ${ownerNames(item)}` : name;
}
