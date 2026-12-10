import { fail } from '@sveltejs/kit';
import prismaClient from '@/server/prisma';
import { ROLES, type Role } from '@/utils/types';
import { describeWithProject, requireRole, writeToLogger } from '@/utils/serverHelp';
import {
	OWNER_ROLES,
	canBeOwner,
	canClaim,
	canLock,
	canManageOwners,
	canUnlock,
	adminActionRoles,
	isOwnedBy,
	type AdminAction,
	type ItemActor,
	type ItemOwnership
} from '@/utils/adminAccess';

/** Owned item as stored in the database; the form is never trusted for owners and lock. */
export interface StoredOwnedItem extends ItemOwnership {
	id: number;
	/** Name shown in messages and logs (part group name, label code). */
	displayName: string;
	vProject: string | null;
}

/** `select` / `include` of the owners the rules need. */
export const OWNER_IDS = { select: { userId: true } } as const;

/** `include` of the owners with their names, oldest first, as the lists and the badge show them. */
export const OWNERS_WITH_NAMES = {
	select: { userId: true, user: { select: { name: true } } },
	orderBy: { createdAt: 'asc' }
} as const;

/**
 * `where` conditions that match the item only while its owners and lock are exactly as read,
 * so a concurrent change of either fails the write with P2025 (shown as 409).
 */
export function ownershipGuard(item: ItemOwnership) {
	const ownerIds = item.owners.map((owner) => owner.userId);
	return {
		isLocked: item.isLocked,
		// No owner outside the read set, and every owner of the read set still there.
		owners: { every: { userId: { in: ownerIds } } },
		AND: ownerIds.map((userId) => ({ owners: { some: { userId } } }))
	};
}

export type OwnershipGuard = ReturnType<typeof ownershipGuard>;

export interface OwnedItemConfig {
	entityType: 'PartGroup' | 'LabelGroup';
	/** Lower-case noun used in messages, e.g. "part group". */
	noun: string;
	/** Action whose roles may touch the item at all. */
	manageAction: AdminAction;
	find: (id: number) => Promise<StoredOwnedItem | null>;
	update: (
		where: { id: number } & OwnershipGuard,
		data: { isLocked: boolean; owners?: { create: { userId: string } } }
	) => Promise<unknown>;
	/** Adds `userId` as owner (clearing a stale lock of an ownerless item); P2002 when they already are one. */
	addOwner: (id: number, userId: string) => Promise<unknown>;
	/**
	 * Removes `userId` as owner and unlocks the item if no owner is left. Returns how many owner rows
	 * were removed: 0 when someone else removed them meanwhile.
	 */
	removeOwner: (id: number, userId: string) => Promise<number>;
}

type OwnershipChange = {
	rule: (actor: ItemActor, item: ItemOwnership) => boolean;
	data: (userId: string) => { isLocked: boolean; owners?: { create: { userId: string } } };
	action: 'OWNER_CHANGE' | 'LOCK' | 'UNLOCK';
	deniedError: (noun: string) => string;
	done: string;
};

const OWNERSHIP_CHANGES = {
	claim: {
		rule: canClaim,
		data: (userId) => ({ isLocked: false, owners: { create: { userId } } }),
		action: 'OWNER_CHANGE',
		deniedError: (noun) => `Only a ${noun} without an owner can be claimed.`,
		done: 'You are now the owner of'
	},
	lock: {
		rule: canLock,
		data: () => ({ isLocked: true }),
		action: 'LOCK',
		deniedError: (noun) => `Only an owner can lock an unlocked ${noun}.`,
		done: 'Locked'
	},
	unlock: {
		rule: canUnlock,
		data: () => ({ isLocked: false }),
		action: 'UNLOCK',
		deniedError: (noun) => `Only an owner, MODERATOR and ADMIN can unlock a locked ${noun}.`,
		done: 'Unlocked'
	}
} as const satisfies Record<string, OwnershipChange>;

export type OwnershipChangeName = keyof typeof OWNERSHIP_CHANGES;

/** Prisma P2025: the row no longer matches the owners and lock the check was based on (or is gone). */
export const isStaleWrite = (err: unknown) => hasCode(err, 'P2025');

const hasCode = (err: unknown, code: string) =>
	typeof err === 'object' && err !== null && 'code' in err && err.code === code;

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : String(err));

/** Owners, lock and stale-write handling shared by part groups and labels. */
export function createItemOwnership(config: OwnedItemConfig) {
	const { entityType, noun, manageAction, find, update, addOwner, removeOwner } = config;
	const capitalNoun = noun.charAt(0).toUpperCase() + noun.slice(1);

	const lockedFailure = () =>
		fail(403, {
			success: false,
			message: 'Forbidden',
			error: `This ${noun} is locked by its owners.`
		});

	const staleFailure = () =>
		fail(409, {
			success: false,
			message: 'Conflict',
			error: `${capitalNoun} changed meanwhile, reload the page.`
		});

	const failedWrite = (err: unknown) => {
		if (isStaleWrite(err)) return staleFailure();
		return fail(500, {
			success: false,
			message: 'Something is wrong, Please try again later.',
			error: errorMessage(err)
		});
	};

	const notFound = (error: string) => fail(404, { success: false, message: 'Not found', error });

	/** Role check, item id from the form and the item as stored; shared by every ownership action. */
	async function loadRequest(event: { request: Request }) {
		const access = await requireRole(event, adminActionRoles(manageAction));
		if (!access.ok) return { failure: access.failure } as const;
		const formData = await event.request.formData();
		const id = Number(formData.get('id'));
		if (!Number.isInteger(id)) {
			return {
				failure: fail(400, { success: false, message: 'Validation', error: 'Id not found.' })
			} as const;
		}
		const item = await find(id);
		if (!item) return { failure: notFound('Id for this item does not exist') } as const;
		const actor: ItemActor = { role: access.user.role, userId: access.user.id };
		return { failure: null, formData, item, actor } as const;
	}

	/** Shared flow of claim / lock / unlock: the rule is checked against the owners and lock stored in the DB. */
	async function changeOwnership(event: { request: Request }, name: OwnershipChangeName) {
		const change: OwnershipChange = OWNERSHIP_CHANGES[name];
		const request = await loadRequest(event);
		if (request.failure) return request.failure;
		const { item, actor } = request;
		if (!change.rule(actor, item)) {
			return fail(403, { success: false, message: 'Forbidden', error: change.deniedError(noun) });
		}
		try {
			await update({ id: item.id, ...ownershipGuard(item) }, change.data(actor.userId));
			await writeToLogger({
				request: event.request,
				action: change.action,
				entityType,
				entityId: item.id,
				description: describeWithProject(item.displayName, item.vProject)
			});
			return { success: true, message: `${change.done} "${item.displayName}".` };
		} catch (err: unknown) {
			return failedWrite(err);
		}
	}

	/**
	 * Shared flow of adding and removing an owner (form fields `id`, `userId`). Both are idempotent,
	 * so they need no stale-write check: adding an owner twice or removing a missing one changes nothing.
	 */
	async function changeOwners(event: { request: Request }, kind: 'add' | 'remove') {
		const request = await loadRequest(event);
		if (request.failure) return request.failure;
		const { formData, item, actor } = request;
		if (!canManageOwners(actor, item)) {
			return fail(403, {
				success: false,
				message: 'Forbidden',
				error: `Only an owner, MODERATOR and ADMIN can change the owners of this ${noun}.`
			});
		}
		const userId = String(formData.get('userId') ?? '');
		const user = userId
			? await prismaClient.user.findUnique({
					where: { id: userId },
					select: { id: true, name: true, role: true }
				})
			: null;
		if (!user) return notFound('User does not exist');

		const isOwnerNow = isOwnedBy(item, user.id);
		if (kind === 'add' && !isOwnerNow && !(isRole(user.role) && canBeOwner(user.role))) {
			return fail(400, {
				success: false,
				message: 'Validation',
				error: 'An owner must be an ENGINEER, MODERATOR or ADMIN.'
			});
		}
		const done =
			kind === 'add'
				? `${user.name} now owns "${item.displayName}".`
				: `${user.name} no longer owns "${item.displayName}".`;
		// Already in the wanted state: nothing to write or log.
		if (isOwnerNow === (kind === 'add')) return { success: true, message: done };

		try {
			if (kind === 'add') await addOwner(item.id, user.id);
			// Removed by someone else meanwhile: the wanted state is reached, nothing to log.
			else if ((await removeOwner(item.id, user.id)) === 0) return { success: true, message: done };
		} catch (err: unknown) {
			// Someone added the same owner meanwhile: the wanted state is reached anyway.
			if (!(kind === 'add' && hasCode(err, 'P2002'))) return failedWrite(err);
			return { success: true, message: done };
		}
		await writeToLogger({
			request: event.request,
			action: 'OWNER_CHANGE',
			entityType,
			entityId: item.id,
			description: `${describeWithProject(item.displayName, item.vProject)}: ${kind === 'add' ? 'added' : 'removed'} owner ${user.name}`
		});
		return { success: true, message: done };
	}

	return {
		load: find,
		lockedFailure,
		staleFailure,
		failedWrite,
		changeOwnership,
		addOwner: (event: { request: Request }) => changeOwners(event, 'add'),
		removeOwner: (event: { request: Request }) => changeOwners(event, 'remove')
	};
}

/** Users that may be added as owner, only loaded for roles that may own items themselves. */
export async function loadOwnerCandidates(userId: string | null) {
	if (!userId) return [];
	const actor = await prismaClient.user.findUnique({
		where: { id: userId },
		select: { role: true }
	});
	if (!actor || !isRole(actor.role) || !canBeOwner(actor.role)) return [];
	return prismaClient.user.findMany({
		where: { role: { in: [...OWNER_ROLES] } },
		select: { id: true, name: true, role: true },
		orderBy: { name: 'asc' }
	});
}

const isRole = (role: string): role is Role => (ROLES as readonly string[]).includes(role);
