import { ROLES, type Role } from './types';

/** Roles from `min` upwards, in the order USER < ENGINEER < MODERATOR < ADMIN. */
const atLeast = (min: Role): readonly Role[] => ROLES.slice(ROLES.indexOf(min));

interface ActionDefinition {
	/** Roles allowed to run the action. */
	roles: readonly Role[];
	/** Human-readable description, used by the permissions overview. */
	description: string;
}

/**
 * Single source of truth for who may do what in the admin area.
 * Server actions pass `adminActionRoles(...)` to `requireRole`; the UI reads the same table.
 */
export const ADMIN_ACTIONS = {
	manageOperators: {
		roles: atLeast('USER'),
		description: 'Create, edit and delete operators, including their allowed labels'
	},
	checkScrapCodeTranslations: {
		roles: atLeast('USER'),
		description: 'Run the scrap code translation check (read-only)'
	},
	managePartGroups: {
		roles: atLeast('ENGINEER'),
		description: 'Create, edit and delete part groups'
	},
	manageLabels: {
		roles: atLeast('ENGINEER'),
		description: 'Create, edit and delete labels'
	},
	deleteScrapRecords: {
		roles: atLeast('ENGINEER'),
		description: 'Delete scrap records'
	},
	// Which targets and roles are allowed is decided per request by `canChangeRole` / `canDeleteUser`.
	manageUsers: {
		roles: atLeast('MODERATOR'),
		description: 'Switch users between USER and ENGINEER, edit and delete USER and ENGINEER'
	}
} as const satisfies Record<string, ActionDefinition>;

export type AdminAction = keyof typeof ADMIN_ACTIONS;

/** Roles allowed to run `action`. */
export const adminActionRoles = (action: AdminAction): readonly Role[] =>
	ADMIN_ACTIONS[action].roles;

/** Roles that may open `/admin/users`. */
const USERS_PAGE_ROLES: readonly Role[] = atLeast('MODERATOR');

/** Roles a MODERATOR may manage and assign; ADMIN may additionally manage and assign MODERATOR. */
const BASE_MANAGED: readonly Role[] = ['USER', 'ENGINEER'];
const ADMIN_MANAGED: readonly Role[] = [...BASE_MANAGED, 'MODERATOR'];

const managedRoles = (actor: Role): readonly Role[] =>
	actor === 'ADMIN' ? ADMIN_MANAGED : actor === 'MODERATOR' ? BASE_MANAGED : [];

/** Whether `actor` may change a user with role `target` to `newRole`. Nobody touches ADMIN or assigns it. */
export function canChangeRole(actor: Role, target: Role, newRole: Role): boolean {
	const managed = managedRoles(actor);
	return managed.includes(target) && managed.includes(newRole);
}

/** Whether `actor` may delete a user with role `target`. Nobody deletes ADMIN. */
export function canDeleteUser(actor: Role, target: Role): boolean {
	return managedRoles(actor).includes(target);
}

/** Whether `actor` may edit the name and card ID of a user with role `target`. Same rule as deleting. */
export function canEditUser(actor: Role, target: Role): boolean {
	return canDeleteUser(actor, target);
}

/** Roles `actor` may set on a user currently holding `target` (never the current role itself). */
export function assignableRoles(actor: Role, target: Role): Role[] {
	return ROLES.filter((role) => role !== target && canChangeRole(actor, target, role));
}

/** Who acts on an owned item (part group or label). */
export interface ItemActor {
	role: Role;
	userId: string;
}

/** Owners (all equal) and lock of an owned item, as stored in the database. */
export interface ItemOwnership {
	owners: readonly { userId: string }[];
	isLocked: boolean;
}

const CLAIM_ROLES: readonly Role[] = atLeast('ENGINEER');
/** Roles that override a lock set by someone else. */
const LOCK_OVERRIDE_ROLES: readonly Role[] = atLeast('MODERATOR');

/** Whether `userId` is one of the item's owners. */
export const isOwnedBy = (item: ItemOwnership, userId: string): boolean =>
	item.owners.some((owner) => owner.userId === userId);

const isOwner = (actor: ItemActor, item: ItemOwnership) => isOwnedBy(item, actor.userId);

/** An item without an owner behaves as unlocked, even if its lock flag is set. */
export const isEffectivelyLocked = (item: ItemOwnership): boolean =>
	item.isLocked && item.owners.length > 0;

/** Whether `actor` may edit or delete the item. Role access to the editing area is checked separately. */
export function canEditItem(actor: ItemActor, item: ItemOwnership): boolean {
	return (
		!isEffectivelyLocked(item) || isOwner(actor, item) || LOCK_OVERRIDE_ROLES.includes(actor.role)
	);
}

/** Only an item without an owner can be claimed. */
export function canClaim(actor: ItemActor, item: ItemOwnership): boolean {
	return item.owners.length === 0 && CLAIM_ROLES.includes(actor.role);
}

/** Any of the owners locks, and only an item that is not locked yet. */
export function canLock(actor: ItemActor, item: ItemOwnership): boolean {
	return CLAIM_ROLES.includes(actor.role) && isOwner(actor, item) && !item.isLocked;
}

/** Any owner, MODERATOR and ADMIN unlock a locked item (always ENGINEER or higher). */
export function canUnlock(actor: ItemActor, item: ItemOwnership): boolean {
	return CLAIM_ROLES.includes(actor.role) && isEffectivelyLocked(item) && canEditItem(actor, item);
}

/** Roles that may own a part group or label (and so be added as an owner). */
export const OWNER_ROLES: readonly Role[] = atLeast('ENGINEER');

/**
 * Whether `actor` may add and remove owners of the item (themselves included). Any owner may,
 * MODERATOR and ADMIN may on any item (joining it themselves too). An ENGINEER never joins
 * someone else's item on their own.
 */
export function canManageOwners(actor: ItemActor, item: ItemOwnership): boolean {
	return (
		CLAIM_ROLES.includes(actor.role) &&
		(isOwner(actor, item) || LOCK_OVERRIDE_ROLES.includes(actor.role))
	);
}

/** Whether a user with `role` may become an owner. */
export const canBeOwner = (role: Role): boolean => OWNER_ROLES.includes(role);

export interface PermissionRow {
	description: string;
	roles: readonly Role[];
}

/** Rows of the permissions overview (action x roles), generated from the rules the server enforces. */
export function permissionsOverview(): PermissionRow[] {
	const { manageUsers, ...dataActions } = ADMIN_ACTIONS;
	// Ordered from basic to advanced, as in the spec's permission matrix.
	return [
		{
			description:
				'Open the admin area and read part groups, labels, logs, Part view and Scrap code',
			roles: ROLES
		},
		...Object.values(dataActions).map(({ description, roles }) => ({ description, roles })),
		{ description: 'Claim part groups and labels without an owner', roles: CLAIM_ROLES },
		{
			description: 'Lock, unlock and add or remove owners of own part groups and labels',
			roles: CLAIM_ROLES
		},
		{
			description:
				'Edit, delete and unlock part groups and labels locked by someone else, and add or remove owners of any',
			roles: LOCK_OVERRIDE_ROLES
		},
		{ description: 'Open the Users page', roles: USERS_PAGE_ROLES },
		{ description: manageUsers.description, roles: manageUsers.roles },
		{
			description: 'Set the MODERATOR role, edit and delete MODERATOR',
			roles: ROLES.filter(
				(role) => canChangeRole(role, 'USER', 'MODERATOR') && canDeleteUser(role, 'MODERATOR')
			)
		}
	];
}

const USERS_PATH = '/admin/users';

const trimTrailingSlash = (path: string) => (path.length > 1 ? path.replace(/\/+$/, '') : path);

const isKnownRole = (role: string | null): role is Role =>
	role !== null && (ROLES as readonly string[]).includes(role);

/**
 * Where a signed-in user with `role` must be redirected when opening `pathname` under `/admin`.
 * Returns `null` when access is allowed.
 */
export function resolveAdminRedirect(role: string | null, pathname: string): string | null {
	if (!isKnownRole(role)) return '/';

	const path = trimTrailingSlash(pathname);
	const isUsersPage = path === USERS_PATH || path.startsWith(`${USERS_PATH}/`);
	if (isUsersPage && !USERS_PAGE_ROLES.includes(role)) return '/';

	return null;
}

/**
 * Entry link to the admin area for a user with `role`, or `null` when the role has no access.
 * Derived from `resolveAdminRedirect`, so the menu link and the layout guard never disagree.
 */
export function adminPanelHref(role: string | null): string | null {
	return resolveAdminRedirect(role, '/admin') === null ? '/admin' : null;
}
