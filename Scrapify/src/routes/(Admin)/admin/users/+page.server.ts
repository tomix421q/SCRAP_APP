import prismaClient from '@/server/prisma';
import type { Actions, PageServerLoad } from './$types';
import { error, fail, type ActionFailure } from '@sveltejs/kit';
import type { ResultInfoData } from '@/components/molecules/ResultInfo.svelte';
import { ROLES, type Role } from '@/utils/types';
import { requireRole, writeToLogger } from '@/utils/serverHelp';
import { describeError, errorCode } from '@/utils/describeError';
import { adminActionRoles, canChangeRole, canDeleteUser, canEditUser } from '@/utils/adminAccess';

const isRole = (value: unknown): value is Role =>
	typeof value === 'string' && (ROLES as readonly string[]).includes(value);

const forbidden = () =>
	fail(403, {
		success: false,
		message: 'Forbidden',
		error: 'You do not have permission for this user.'
	});

const roleChangedMeanwhile = () =>
	fail(409, {
		success: false,
		message: 'Conflict',
		error: 'The user was changed in the meantime. Reload the page and try again.'
	});

/** Largest value of a SQL Server Int column (`User.cardId`). */
const MAX_SQL_INT = 2147483647;

const cardIdConflict = () =>
	fail(409, {
		success: false,
		message: 'Conflict',
		error: 'This card ID already belongs to another user'
	});

export const load = (async () => {
	try {
		const allUsers = await prismaClient.user.findMany({});
		return { allUsers };
	} catch (err) {
		throw error(500, { message: `${err}` });
	}
}) satisfies PageServerLoad;

export const actions: Actions = {
	changeUserRole: async (event): Promise<ResultInfoData | ActionFailure<ResultInfoData>> => {
		const access = await requireRole(event, adminActionRoles('manageUsers'));
		if (!access.ok) return access.failure;

		const formData = await event.request.formData();
		const userId = formData.get('userId');
		const newRole = formData.get('userRole');

		if (typeof userId !== 'string' || !userId || !isRole(newRole)) {
			return fail(400, {
				success: false,
				error: 'Problem with user id or role. Please select role.',
				message: 'Validation error.'
			});
		}

		try {
			// The target's current role always comes from the DB, never from the form.
			const findUser = await prismaClient.user.findFirst({ where: { id: userId } });
			if (!findUser)
				return fail(404, {
					success: false,
					message: 'User with this id does not exist.',
					error: true
				});
			if (!isRole(findUser.role) || !canChangeRole(access.user.role, findUser.role, newRole))
				return forbidden();

			// The role in `where` makes the write fail (P2025) if the role changed since the check above.
			const updateUser = await prismaClient.user.update({
				where: { id: findUser.id, role: findUser.role },
				data: { role: newRole }
			});
			if (!updateUser)
				return fail(404, { success: false, message: 'Problem with update user.', error: true });
			return {
				success: true,
				message: `Role for ${updateUser.name} with id: ${updateUser.id} has been changed.`
			};
		} catch (err: unknown) {
			if (errorCode(err) === 'P2025') return roleChangedMeanwhile();
			return fail(500, {
				success: false,
				message: `Something is wrong :( Please try again later.`,
				error: describeError(err)
			});
		}
	},
	editUser: async (event): Promise<ResultInfoData | ActionFailure<ResultInfoData>> => {
		const access = await requireRole(event, adminActionRoles('manageUsers'));
		if (!access.ok) return access.failure;

		const formData = await event.request.formData();
		const userId = formData.get('userId');
		const name = formData.get('name');
		const cardIdRaw = formData.get('cardId');

		const trimmedName = typeof name === 'string' ? name.trim() : '';
		const cardIdText = typeof cardIdRaw === 'string' ? cardIdRaw.trim() : '';
		const cardId = /^\d+$/.test(cardIdText) ? Number(cardIdText) : NaN;

		if (
			typeof userId !== 'string' ||
			!userId ||
			!trimmedName ||
			!Number.isSafeInteger(cardId) ||
			cardId <= 0 ||
			cardId > MAX_SQL_INT
		) {
			return fail(400, {
				success: false,
				error: 'Enter a name and a card ID (positive whole number).',
				message: 'Validation error.'
			});
		}

		try {
			// The target's current role always comes from the DB, never from the form.
			const target = await prismaClient.user.findFirst({ where: { id: userId } });
			if (!target)
				return fail(404, {
					success: false,
					message: 'User with this id does not exist.',
					error: true
				});
			if (!isRole(target.role) || !canEditUser(access.user.role, target.role)) return forbidden();

			const cardIdTaken = await prismaClient.user.findFirst({
				where: { cardId, id: { not: target.id } }
			});
			if (cardIdTaken) return cardIdConflict();

			// The role in `where` makes the write fail (P2025) if the role changed since the check above.
			const updated = await prismaClient.user.update({
				where: { id: target.id, role: target.role },
				data: { name: trimmedName, cardId }
			});
			await writeToLogger({
				request: event.request,
				action: 'EDIT',
				entityType: 'User',
				entityId: updated.cardId,
				description: `${updated.name} (${updated.cardId})`
			});
			return { success: true, message: `User ${updated.name} has been updated.` };
		} catch (err: unknown) {
			const code = errorCode(err);
			if (code === 'P2025') return roleChangedMeanwhile();
			if (code === 'P2002') return cardIdConflict();
			return fail(500, {
				success: false,
				message: `Something is wrong :( Please try again later.`,
				error: describeError(err)
			});
		}
	},
	deleteUser: async (event) => {
		const access = await requireRole(event, adminActionRoles('manageUsers'));
		if (!access.ok) return access.failure;

		const formData = await event.request.formData();
		const userIdToDelete = formData.get('deleteId');

		if (typeof userIdToDelete !== 'string' || !userIdToDelete) {
			return fail(400, {
				success: false,
				error: 'Please select user id.',
				message: 'Validation error.'
			});
		}

		try {
			const target = await prismaClient.user.findFirst({ where: { id: userIdToDelete } });
			if (!target) {
				return fail(404, {
					success: false,
					message: 'User with this id does not exist.',
					error: `Not found user -  ${userIdToDelete}`
				});
			}
			if (!isRole(target.role) || !canDeleteUser(access.user.role, target.role)) return forbidden();

			// Deleting the user removes them from all owners (cascade). Items where they are the only
			// owner are unlocked first, so none is left locked without an owner; with other owners left
			// the lock stays. The role in `where` makes the delete fail (P2025) if the role changed since
			// the check above; the transaction then rolls the unlock back.
			const onlyOwner = {
				owners: { some: { userId: userIdToDelete }, every: { userId: userIdToDelete } }
			};
			const [, , deleteUser] = await prismaClient.$transaction([
				prismaClient.partGroup.updateMany({ where: onlyOwner, data: { isLocked: false } }),
				prismaClient.labelGroup.updateMany({ where: onlyOwner, data: { isLocked: false } }),
				prismaClient.user.delete({ where: { id: userIdToDelete, role: target.role } })
			]);
			await writeToLogger({
				request: event.request,
				action: 'DELETE',
				entityType: 'User',
				entityId: deleteUser.cardId
			});
			return {
				success: true,
				message: `Successful deleted user with id: ${userIdToDelete}.`
			};
		} catch (err: unknown) {
			if (errorCode(err) === 'P2025') return roleChangedMeanwhile();
			return fail(500, {
				success: false,
				message: 'Something is wrong, Please try again later.',
				error: describeError(err)
			});
		}
	}
};
