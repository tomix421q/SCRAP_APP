import { fail } from '@sveltejs/kit';
import prismaClient from '@/server/prisma';
import { ROLES, type Role } from '@/utils/types';
import { describeWithProject, requireRole, writeToLogger } from '@/utils/serverHelp';
import {
	OWNER_ROLES,
	canChangeOwner,
	canChangeOwners,
	canClaim,
	canLock,
	canUnlock,
	adminActionRoles,
	type AdminAction,
	type ItemActor,
	type ItemOwnership
} from '@/utils/adminAccess';

/** Owned item as stored in the database; the form is never trusted for owner and lock. */
export interface StoredOwnedItem extends ItemOwnership {
	id: number;
	/** Name shown in messages and logs (part group name, label code). */
	displayName: string;
	vProject: string | null;
}

/** Owner and lock fields a write is checked against, so a concurrent change fails it (P2025). */
export interface OwnershipWhere extends ItemOwnership {
	id: number;
}

export interface OwnedItemConfig {
	entityType: 'PartGroup' | 'LabelGroup';
	/** Lower-case noun used in messages, e.g. "part group". */
	noun: string;
	/** Action whose roles may touch the item at all. */
	manageAction: AdminAction;
	find: (id: number) => Promise<StoredOwnedItem | null>;
	update: (
		where: OwnershipWhere,
		data: { ownerId?: string; isLocked?: boolean }
	) => Promise<unknown>;
}

type OwnershipChange = {
	rule: (actor: ItemActor, item: ItemOwnership) => boolean;
	data: (userId: string) => { ownerId?: string; isLocked: boolean };
	action: 'OWNER_CHANGE' | 'LOCK' | 'UNLOCK';
	deniedError: (noun: string) => string;
	done: string;
};

const OWNERSHIP_CHANGES = {
	claim: {
		rule: canClaim,
		data: (userId) => ({ ownerId: userId, isLocked: false }),
		action: 'OWNER_CHANGE',
		deniedError: (noun) => `Only a ${noun} without an owner can be claimed.`,
		done: 'You are now the owner of'
	},
	lock: {
		rule: canLock,
		data: () => ({ isLocked: true }),
		action: 'LOCK',
		deniedError: (noun) => `Only the owner can lock an unlocked ${noun}.`,
		done: 'Locked'
	},
	unlock: {
		rule: canUnlock,
		data: () => ({ isLocked: false }),
		action: 'UNLOCK',
		deniedError: (noun) => `Only the owner, MODERATOR and ADMIN can unlock a locked ${noun}.`,
		done: 'Unlocked'
	}
} as const satisfies Record<string, OwnershipChange>;

export type OwnershipChangeName = keyof typeof OWNERSHIP_CHANGES;

/** Prisma P2025: the row no longer matches the owner and lock the check was based on (or is gone). */
export const isStaleWrite = (err: unknown) =>
	typeof err === 'object' && err !== null && 'code' in err && err.code === 'P2025';

const errorMessage = (err: unknown) => (err instanceof Error ? err.message : String(err));

/** Owner, lock and stale-write handling shared by part groups and labels. */
export function createItemOwnership(config: OwnedItemConfig) {
	const { entityType, noun, manageAction, find, update } = config;
	const capitalNoun = noun.charAt(0).toUpperCase() + noun.slice(1);

	const lockedFailure = () =>
		fail(403, {
			success: false,
			message: 'Forbidden',
			error: `This ${noun} is locked by its owner.`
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

	/** Shared flow of claim / lock / unlock: the rule is checked against the owner and lock stored in the DB. */
	async function changeOwnership(event: { request: Request }, name: OwnershipChangeName) {
		const change: OwnershipChange = OWNERSHIP_CHANGES[name];
		const access = await requireRole(event, adminActionRoles(manageAction));
		if (!access.ok) return access.failure;
		const formData = await event.request.formData();
		const id = Number(formData.get('id'));
		if (!Number.isInteger(id)) {
			return fail(400, { success: false, message: 'Validation', error: 'Id not found.' });
		}
		const item = await find(id);
		if (!item) {
			return fail(404, {
				success: false,
				message: 'Not found',
				error: 'Id for this item does not exist'
			});
		}
		const actor = { role: access.user.role, userId: access.user.id };
		if (!change.rule(actor, item)) {
			return fail(403, { success: false, message: 'Forbidden', error: change.deniedError(noun) });
		}
		try {
			await update(
				{ id, ownerId: item.ownerId, isLocked: item.isLocked },
				change.data(actor.userId)
			);
			await writeToLogger({
				request: event.request,
				action: change.action,
				entityType,
				entityId: id,
				description: describeWithProject(item.displayName, item.vProject)
			});
			return { success: true, message: `${change.done} "${item.displayName}".` };
		} catch (err: unknown) {
			return failedWrite(err);
		}
	}

	/**
	 * Hands the item over to another user (form fields `id`, `ownerId`). The lock stays as it is, so the
	 * new owner takes over the protection too. Owner and lock are read from the DB, never from the form.
	 */
	async function changeOwner(event: { request: Request }) {
		const access = await requireRole(event, adminActionRoles(manageAction));
		if (!access.ok) return access.failure;
		if (!canChangeOwners(access.user.role)) {
			return fail(403, {
				success: false,
				message: 'Forbidden',
				error: 'Only MODERATOR and ADMIN can change the owner.'
			});
		}
		const formData = await event.request.formData();
		const id = Number(formData.get('id'));
		const newOwnerId = String(formData.get('ownerId') ?? '');
		if (!Number.isInteger(id) || !newOwnerId) {
			return fail(400, { success: false, message: 'Validation', error: 'Id not found.' });
		}
		const item = await find(id);
		const newOwner = await prismaClient.user.findUnique({
			where: { id: newOwnerId },
			select: { id: true, name: true, role: true }
		});
		if (!item || !newOwner) {
			return fail(404, {
				success: false,
				message: 'Not found',
				error: item ? 'User does not exist' : 'Id for this item does not exist'
			});
		}
		if (!isRole(newOwner.role) || !canChangeOwner(access.user.role, newOwner.role)) {
			return fail(400, {
				success: false,
				message: 'Validation',
				error: 'The new owner must be an ENGINEER, MODERATOR or ADMIN.'
			});
		}
		if (item.ownerId === newOwner.id) {
			return fail(400, {
				success: false,
				message: 'Validation',
				error: 'This user already owns it.'
			});
		}
		try {
			await update(
				{ id, ownerId: item.ownerId, isLocked: item.isLocked },
				{ ownerId: newOwner.id }
			);
			await writeToLogger({
				request: event.request,
				action: 'OWNER_CHANGE',
				entityType,
				entityId: id,
				description: `${describeWithProject(item.displayName, item.vProject)} → ${newOwner.name}`
			});
			return { success: true, message: `"${item.displayName}" now belongs to ${newOwner.name}.` };
		} catch (err: unknown) {
			return failedWrite(err);
		}
	}

	return { load: find, lockedFailure, staleFailure, failedWrite, changeOwnership, changeOwner };
}

/** Users that may be picked as new owner, only loaded for roles that may change owners. */
export async function loadOwnerCandidates(userId: string | null) {
	if (!userId) return [];
	const actor = await prismaClient.user.findUnique({
		where: { id: userId },
		select: { role: true }
	});
	if (!actor || !isRole(actor.role) || !canChangeOwners(actor.role)) return [];
	return prismaClient.user.findMany({
		where: { role: { in: [...OWNER_ROLES] } },
		select: { id: true, name: true, role: true },
		orderBy: { name: 'asc' }
	});
}

const isRole = (role: string): role is Role => (ROLES as readonly string[]).includes(role);
