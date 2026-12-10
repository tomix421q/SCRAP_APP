import { isEffectivelyLocked, type ItemOwnership } from './adminAccess';

/** Owned item with the owner's name, as the lists load it. */
export interface OwnedListItem extends ItemOwnership {
	owner: { name: string } | null;
}

/** Name of the item's owner; falls back when the owner row is missing. */
export const ownerName = (item: OwnedListItem): string => item.owner?.name ?? 'unknown user';

/** Tooltip tied to the owner: who locked the item, or who owns it while it is unlocked. */
export function ownedItemTitle(item: OwnedListItem, name: string): string {
	if (isEffectivelyLocked(item)) return `Locked by ${ownerName(item)}`;
	return item.owner ? `${name} (owner: ${item.owner.name})` : name;
}
