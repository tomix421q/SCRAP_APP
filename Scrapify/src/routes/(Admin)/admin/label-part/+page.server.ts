import prismaClient from '@/server/prisma';
import type { PageServerLoad } from './$types';
import { error, fail, type Actions } from '@sveltejs/kit';
import type { Prisma } from '@prisma/client';
import { labelGroupsSchema } from '@/utils/zod';
import { describeError, errorCode } from '@/utils/describeError';
import { describeWithProject, getUserServer, requireRole, writeToLogger } from '@/utils/serverHelp';
import { adminActionRoles, canEditItem } from '@/utils/adminAccess';
import {
	OWNER_IDS,
	OWNERS_WITH_NAMES,
	createItemOwnership,
	isStaleWrite,
	loadOwnerCandidates,
	ownershipGuard
} from '@/server/itemOwnership';
import { listLabelProjects } from '@/server/usedProjects';

export const load = (async (event) => {
	const requestedPage = Number(event.url.searchParams.get('page') ?? '1');
	const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
	const limit = 100;
	const skip = (page - 1) * limit;

	const { user } = await getUserServer({ request: event.request });
	const userId = user?.id ?? null;
	const filters = {
		projectId: event.url.searchParams.get('vProject'),
		mine: event.url.searchParams.get('mine') === '1'
	};
	const whereGroup: Prisma.PartGroupWhereInput = {};
	if (filters.projectId) whereGroup.vProject = filters.projectId;
	const whereLabel: Prisma.LabelGroupWhereInput = {
		...(filters.projectId ? { vProject: filters.projectId } : {}),
		// No user id is empty, so a missing session matches nothing instead of everything.
		...(filters.mine ? { owners: { some: { userId: userId ?? '' } } } : {})
	};

	try {
		const [groups, labelGroups, labelGroupsCount, ownerCandidates, usedProjects] =
			await Promise.all([
				prismaClient.partGroup.findMany({ where: whereGroup }),
				prismaClient.labelGroup.findMany({
					skip,
					where: whereLabel,
					take: limit,
					orderBy: { id: 'desc' },
					include: {
						groups: { include: { materials: true } },
						owners: OWNERS_WITH_NAMES
					}
				}),
				prismaClient.labelGroup.count({ where: whereLabel }),
				loadOwnerCandidates(userId),
				listLabelProjects()
			]);
		const totalPages = Math.ceil(labelGroupsCount / limit);

		const data = {
			groups: groups,
			labelGroups,
			labelGroupsCount,
			userId,
			ownerCandidates,
			usedProjects,
			totalPages
		};
		return { data };
	} catch (err: unknown) {
		throw error(500, {
			message: describeError(err)
		});
	}
}) satisfies PageServerLoad;

/**
 * A label may hold only part groups of its own project: scanning the label records scrap on them.
 * Returns a ready-made 400 response when a group is missing or belongs to another project.
 */
async function rejectGroupsOutsideProject(
	vProject: string,
	groupIds: number[],
	values: Record<string, FormDataEntryValue>
) {
	if (groupIds.length === 0) return null;
	const found = await prismaClient.partGroup.findMany({
		where: { id: { in: groupIds } },
		select: { id: true, name: true, vProject: true }
	});
	const foundIds = new Set(found.map((group) => group.id));
	const missing = groupIds.filter((id) => !foundIds.has(id));
	const foreign = found.filter((group) => group.vProject !== vProject);
	if (missing.length === 0 && foreign.length === 0) return null;

	const messages = [
		...foreign.map(
			(group) => `${group.name} belongs to project ${group.vProject ?? '—'}, not ${vProject}.`
		),
		...(missing.length > 0 ? [`Part group id ${missing.join(', ')} does not exist.`] : [])
	];
	return fail(400, {
		success: false,
		message: 'Validation failed',
		error: { groups: messages },
		values
	});
}

const ownership = createItemOwnership({
	entityType: 'LabelGroup',
	noun: 'label',
	manageAction: 'manageLabels',
	find: async (id) => {
		const label = await prismaClient.labelGroup.findUnique({
			where: { id },
			select: { id: true, code: true, vProject: true, owners: OWNER_IDS, isLocked: true }
		});
		return label && { ...label, displayName: label.code };
	},
	update: (where, data) => prismaClient.labelGroup.update({ where, data }),
	// An item without owners behaves as unlocked; clearing its flag keeps the DB in line, so the
	// first new owner does not inherit a stale lock and the last removed owner leaves none behind.
	addOwner: (labelGroupId, userId) =>
		prismaClient.$transaction([
			unlockOwnerlessLabel(labelGroupId),
			prismaClient.labelGroupOwner.create({ data: { labelGroupId, userId } })
		]),
	removeOwner: async (labelGroupId, userId) => {
		const [removed] = await prismaClient.$transaction([
			prismaClient.labelGroupOwner.deleteMany({ where: { labelGroupId, userId } }),
			unlockOwnerlessLabel(labelGroupId)
		]);
		return removed.count;
	}
});

function unlockOwnerlessLabel(id: number) {
	return prismaClient.labelGroup.updateMany({
		where: { id, owners: { none: {} } },
		data: { isLocked: false }
	});
}
const { load: loadOwnership, lockedFailure, staleFailure, failedWrite } = ownership;

export const actions = {
	createLabel: async (event) => {
		const access = await requireRole(event, adminActionRoles('manageLabels'));
		if (!access.ok) return access.failure;
		// console.log((await event.request.formData()).get('groups'));
		const data = Object.fromEntries(await event.request.formData());
		const result = labelGroupsSchema.safeParse(data);

		if (!result.success) {
			return fail(400, {
				success: false,
				message: 'Validation failed',
				error: result.error.flatten((issue) => issue.message).fieldErrors,
				values: data
			});
		}
		const { vProject, labelNumber, groups } = result.data;

		try {
			const groupsRejection = await rejectGroupsOutsideProject(vProject, groups, data);
			if (groupsRejection) return groupsRejection;

			const newLabel = await prismaClient.labelGroup.create({
				data: {
					code: labelNumber,
					vProject,
					owners: { create: { userId: access.user.id } },
					groups: {
						connect: groups.map((id) => ({ id }))
					}
				}
			});
			await writeToLogger({
				request: event.request,
				action: 'CREATE',
				entityType: 'LabelGroup',
				entityId: newLabel.id,
				description: describeWithProject(newLabel.code, newLabel.vProject)
			});
			return {
				success: true,
				message: `Label group with mas code: "${newLabel.code}" was successfull created.`
			};
		} catch (err: unknown) {
			if (errorCode(err) === 'P2002') {
				return fail(400, {
					success: false,
					message: `This label group with this project already exist`
				});
			}
			return fail(500, {
				success: false,
				message: 'Internal server error',
				error: describeError(err)
			});
		}
	},
	editLabel: async (event) => {
		const access = await requireRole(event, adminActionRoles('manageLabels'));
		if (!access.ok) return access.failure;
		const data = Object.fromEntries(await event.request.formData());
		const result = labelGroupsSchema.safeParse(data);

		if (!result.success) {
			return fail(400, {
				success: false,
				message: 'Validation failed',
				error: result.error.flatten((issue) => issue.message).fieldErrors,
				values: data
			});
		}
		const { id, vProject, labelNumber, groups } = result.data;
		if (id === undefined) {
			return fail(400, {
				success: false,
				message: 'Validation failed',
				error: 'Missing label id.'
			});
		}
		try {
			const existing = await loadOwnership(id);
			if (!existing) {
				return fail(404, {
					success: false,
					message: 'Not found',
					error: 'Id for this item does not exist'
				});
			}
			// The label's lock governs its links to part groups; a part group's own lock never matters here.
			const actor = { role: access.user.role, userId: access.user.id };
			if (!canEditItem(actor, existing)) return lockedFailure();
			const groupsRejection = await rejectGroupsOutsideProject(vProject, groups, data);
			if (groupsRejection) return groupsRejection;

			const newLabel = await prismaClient.labelGroup.update({
				where: { id, ...ownershipGuard(existing) },
				data: {
					code: labelNumber,
					vProject,
					groups: {
						set: groups.map((id) => ({ id }))
					}
				}
			});
			await writeToLogger({
				request: event.request,
				action: 'EDIT',
				entityType: 'LabelGroup',
				entityId: newLabel.id,
				description: describeWithProject(newLabel.code, newLabel.vProject)
			});
			return {
				success: true,
				message: `Label group with mask code: "${newLabel.code}" was successfull updated.`
			};
		} catch (err: unknown) {
			if (isStaleWrite(err)) return staleFailure();
			if (errorCode(err) === 'P2002') {
				return fail(400, {
					success: false,
					message: `This label group with this project already exist`
				});
			}
			return fail(500, {
				success: false,
				message: 'Internal server error',
				error: describeError(err)
			});
		}
	},
	deleteLabel: async (event) => {
		const access = await requireRole(event, adminActionRoles('manageLabels'));
		if (!access.ok) return access.failure;
		const formData = await event.request.formData();
		const id = formData.get('deleteId');
		const numId = Number(id);
		if (!id || Number.isNaN(numId)) {
			return fail(400, { success: false, message: 'Validation', error: 'Id not found.' });
		}
		const isExist = await loadOwnership(numId);
		if (!isExist) {
			return fail(404, {
				success: false,
				message: 'Not found',
				error: 'Id for this item does not exist'
			});
		}
		const actor = { role: access.user.role, userId: access.user.id };
		if (!canEditItem(actor, isExist)) return lockedFailure();
		try {
			const deleteItem = await prismaClient.labelGroup.delete({
				where: { id: numId, ...ownershipGuard(isExist) }
			});

			await writeToLogger({
				request: event.request,
				action: 'DELETE',
				entityType: 'LabelGroup',
				entityId: deleteItem.id,
				description: describeWithProject(deleteItem.code, deleteItem.vProject)
			});
			return {
				success: true,
				message: `Successful deleted label with code: ${deleteItem.code}`
			};
		} catch (error: unknown) {
			return failedWrite(error);
		}
	},
	claim: (event) => ownership.changeOwnership(event, 'claim'),
	lock: (event) => ownership.changeOwnership(event, 'lock'),
	unlock: (event) => ownership.changeOwnership(event, 'unlock'),
	addOwner: (event) => ownership.addOwner(event),
	removeOwner: (event) => ownership.removeOwner(event)
} satisfies Actions;
