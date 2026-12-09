import { error, fail, type Actions } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import prismaClient from '@/server/prisma';
import { partGroupSchema, type PartGroupScrapCodeInput } from '@/utils/zod';
import type { Prisma } from '@prisma/client';
import type { PartGroupDeleteImpact } from '@/utils/types';
import { hasRoleServer, toFuzzyPattern, writeToLogger } from '@/utils/serverHelp';
import {
	removePartGroupPhoto,
	stagePartGroupPhoto,
	validatePartGroupPhoto
} from '@/server/partGroupPhoto';
import { findCrossProjectParts } from '@/utils/crossProjectParts';

export const load = (async (event) => {
	const limit = 100;
	const requestedPage = Number(event.url.searchParams.get('page') ?? '1');
	const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
	const skip = (page - 1) * limit;

	const filters = {
		vProject: event.url.searchParams.get('vProject'),
		q: toFuzzyPattern(event.url.searchParams.get('q') ?? '')
	};
	// console.log(filters);
	const whereGroup: Prisma.PartGroupWhereInput = {
		...(filters.vProject ? { vProject: filters.vProject } : {}),
		...(filters.q
			? {
					OR: [
						{ name: { contains: filters.q } },
						{ interfaceName: { contains: filters.q } }
					]
				}
			: {})
	};

	const wherePart: Prisma.vPartsWhereInput = {
		...(filters.vProject ? { Project: filters.vProject } : {})
	};

	try {
		const [groups, allParts, scrapCodes, groupsCount] = await prismaClient.$transaction([
			// groups
			prismaClient.partGroup.findMany({
				where: whereGroup,
				skip,
				take: limit,
				orderBy: { updatedAt: 'desc' },
				include: { scrapCodes: true, materials: true }
			}),
			// vParts
			filters.vProject
				? prismaClient.vParts.findMany({
						where: wherePart,
						orderBy: { Material: 'asc' }
					})
				: prismaClient.vParts.findMany({ take: 0 }),

			// scrap
			filters.vProject
				? prismaClient.vScrapCodes.findMany({
						where: { ...(filters.vProject ? { Reason_Project: filters.vProject } : {}) }
					})
				: prismaClient.vScrapCodes.findMany({ take: 0, orderBy: { Reason_Code: 'asc' } }),
			// group count
			prismaClient.partGroup.count({ where: whereGroup })
		]);

		const formattedParts = allParts.map((p) => ({
			id: p.Material,
			name: p.Description ? `${p.Material} - ${p.Description} - ${p.Side ?? ''}` : p.Material,
			Material: p.Material,
			Side: p.Side,
			Description: p.Description,
			groupIdentity: p.P_L
		}));

		const deleteImpacts = await loadDeleteImpacts(groups.map((group) => group.id));
		const totalPages = Math.ceil(groupsCount / limit);
		const data = {
			groups: groups.map((group) => ({
				...group,
				deleteImpact: deleteImpacts.get(group.id) ?? emptyDeleteImpact()
			})),
			groupsCount: groupsCount,
			parts: formattedParts,
			scrapCodes,
			totalPages
		};
		return { data };
	} catch (err: any) {
		throw error(500, {
			message: `${err}`
		});
	}
}) satisfies PageServerLoad;

const emptyDeleteImpact = (): PartGroupDeleteImpact => ({
	labels: [],
	scrapRecordCount: 0,
	unexportedCount: 0
});

/** Labels and scrap records that deleting each of these part groups would affect. */
async function loadDeleteImpacts(groupIds: number[]): Promise<Map<number, PartGroupDeleteImpact>> {
	if (groupIds.length === 0) return new Map();
	const [groups, unexported] = await Promise.all([
		prismaClient.partGroup.findMany({
			where: { id: { in: groupIds } },
			select: {
				id: true,
				labelGroups: { select: { id: true, code: true, vProject: true }, orderBy: { code: 'asc' } },
				_count: { select: { scrapRecords: true } }
			}
		}),
		prismaClient.scrapRecord.groupBy({
			by: ['partGroupId'],
			where: {
				partGroupId: { in: groupIds },
				OR: [{ QADExported: false }, { QADExported: null }]
			},
			_count: { _all: true }
		})
	]);
	const unexportedByGroup = new Map(unexported.map((row) => [row.partGroupId, row._count._all]));
	return new Map(
		groups.map((group) => [
			group.id,
			{
				labels: group.labelGroups,
				scrapRecordCount: group._count.scrapRecords,
				unexportedCount: unexportedByGroup.get(group.id) ?? 0
			}
		])
	);
}

type StagedPhoto = Awaited<ReturnType<typeof stagePartGroupPhoto>>;

/** Echoed back to the form on validation errors; files cannot be serialized, so only strings pass. */
const formValues = (formData: FormData) =>
	Object.fromEntries([...formData].filter(([, value]) => typeof value === 'string'));

/** Validates the optional `photo` field. `rejection` is a ready-made 400 response for a bad file. */
async function checkPhotoUpload(photo: FormDataEntryValue | null, formData: FormData) {
	if (!(photo instanceof File) || photo.size === 0) return { bytes: null, rejection: null };
	const check = await validatePartGroupPhoto(photo);
	if (check.ok) return { bytes: check.bytes, rejection: null };
	return {
		bytes: null,
		rejection: fail(400, {
			success: false,
			message: 'Validation failed',
			error: { photo: [check.error] },
			values: formValues(formData)
		})
	};
}

/**
 * A group with a QAD identity is visible in scrap and rebuild, so it must not hold part numbers
 * that vParts files under another project. Returns a ready-made 400 response, or null when allowed.
 * Part numbers missing in vParts pass.
 */
async function checkQadIdentityParts(
	qadIdentity: string | undefined,
	vProject: string,
	partNumbers: string[],
	formData: FormData
) {
	if (!qadIdentity || partNumbers.length === 0) return null;
	const parts = await prismaClient.vParts.findMany({
		where: { Material: { in: partNumbers } },
		select: { Material: true, Project: true }
	});
	const crossProject = findCrossProjectParts(parts, vProject);
	if (crossProject.length === 0) return null;
	const listed = crossProject.map((part) => `${part.Material} (${part.Project})`).join(', ');
	return fail(400, {
		success: false,
		message: 'Validation failed',
		error: {
			qadIdentity: [
				`A part group with QAD identity cannot contain part numbers of another project: ${listed}. Clear the QAD identity or remove these part numbers.`
			]
		},
		values: formValues(formData)
	});
}

const MANAGE_ROLES = ['ADMIN', 'MODERATOR'] as const;
const forbidden = () =>
	fail(403, { success: false, message: 'Forbidden', error: 'You do not have permission.' });

export const actions = {
	createPartGroup: async (event) => {
		if (!(await hasRoleServer(event, MANAGE_ROLES))) return forbidden();
		const formData = await event.request.formData();
		const data = Object.fromEntries(formData);
		const photo = formData.get('photo');
		const result = partGroupSchema.safeParse(data);
		// console.log(result);

		if (!result.success) {
			return fail(400, {
				success: false,
				message: 'Validation failed',
				error: result.error.flatten((issue) => issue.message).fieldErrors,
				values: formValues(formData)
			});
		}
		const {
			groupName,
			vProject,
			partNumbers,
			scrapCodes,
			isRebuild,
			cannotBeMainReason,
			hiddenInScrap,
			invisibleInRebuild,
			hiddenInRebuildFR,
			hiddenInRebuildFL,
			hiddenInRebuildRR,
			hiddenInRebuildRL,
			interfaceName,
			qadIdentity
		} = result.data;

		// Validate the photo up front so a bad file never leaves a half-created group behind.
		const upload = await checkPhotoUpload(photo, formData);
		if (upload.rejection) return upload.rejection;
		let stagedPhoto: StagedPhoto | undefined;
		let createdGroupId: number | undefined;
		try {
			const qadRejection = await checkQadIdentityParts(
				qadIdentity,
				vProject,
				partNumbers ?? [],
				formData
			);
			if (qadRejection) return qadRejection;
			const scrapCodeRecords = await getScrapCodeRecords(vProject, scrapCodes ?? []);
			const newGroup = await prismaClient.partGroup.create({
				data: {
					name: groupName,
					vProject,
					materials: {
						create: (partNumbers ?? []).map((mat) => ({
							material: mat
						}))
					},
					isRebuild: isRebuild,
					cannotBeMainReason,
					hiddenInScrap,
					invisibleInRebuild,
					hiddenInRebuildFR,
					hiddenInRebuildFL,
					hiddenInRebuildRR,
					hiddenInRebuildRL,
					interfaceName,
					qadIdentity,
					scrapCodes: {
						create: scrapCodeRecords
					}
				},
				select: {
					id: true,
					name: true
				}
			});

			createdGroupId = newGroup.id;

			// The group id names the photo file, so the file can only be staged after the insert.
			if (upload.bytes) {
				stagedPhoto = await stagePartGroupPhoto(newGroup.id, upload.bytes);
				await prismaClient.partGroup.update({
					where: { id: newGroup.id },
					data: { photoFile: stagedPhoto.fileName }
				});
				await stagedPhoto.commit();
			}

			return {
				success: true,
				message: `Group with name: "${newGroup.name}" was successfull created.`
			};
		} catch (err: any) {
			console.error('Create part group error:', err);
			await stagedPhoto?.discard();
			// Roll back the row created for this request so the user can simply retry.
			if (createdGroupId !== undefined && upload.bytes) {
				await prismaClient.partGroup
					.delete({ where: { id: createdGroupId } })
					.catch((rollbackErr) => console.error('Rollback of part group failed:', rollbackErr));
			}
			if (err.code === 'P2002') {
				return fail(500, {
					success: false,
					message: 'This group name with this process and project already exist'
				});
			}
			return fail(500, {
				success: false,
				message: `Internal server error`,
				error: err.message
			});
		}
	},
	editGroup: async (event) => {
		if (!(await hasRoleServer(event, MANAGE_ROLES))) return forbidden();
		const formData = await event.request.formData();
		const data = Object.fromEntries(formData);
		const photo = formData.get('photo');
		const removePhoto = formData.get('removePhoto') === 'true';
		const result = partGroupSchema.safeParse(data);
		// console.log(result);
		if (!result.success) {
			return fail(400, {
				success: false,
				message: 'Validation failed',
				error: result.error.flatten((issue) => issue.message).fieldErrors,
				values: formValues(formData)
			});
		}

		const {
			id,
			groupName,
			vProject,
			partNumbers,
			scrapCodes,
			isRebuild,
			cannotBeMainReason,
			hiddenInScrap,
			invisibleInRebuild,
			hiddenInRebuildFR,
			hiddenInRebuildFL,
			hiddenInRebuildRR,
			hiddenInRebuildRL,
			interfaceName,
			qadIdentity
		} = result.data;

		const upload = await checkPhotoUpload(photo, formData);
		if (upload.rejection) return upload.rejection;
		if (id === undefined) {
			return fail(400, { success: false, message: 'Validation failed', error: 'Missing group id.' });
		}

		let stagedPhoto: StagedPhoto | undefined;
		try {
			// Labels and past scrap records point at the group by id, so a new project would move them all.
			const existing = await prismaClient.partGroup.findUnique({
				where: { id },
				select: { vProject: true }
			});
			if (!existing) {
				return fail(404, {
					success: false,
					message: 'Not found',
					error: 'Id for this item does not exist'
				});
			}
			if (existing.vProject && existing.vProject !== vProject) {
				return fail(400, {
					success: false,
					message: 'Validation failed',
					error: {
						vProject: [
							`Project of a part group cannot be changed (stays ${existing.vProject}). Create a new part group instead.`
						]
					},
					values: formValues(formData)
				});
			}
			const qadRejection = await checkQadIdentityParts(
				qadIdentity,
				vProject,
				partNumbers ?? [],
				formData
			);
			if (qadRejection) return qadRejection;

			// A new photo is staged first and committed only after the DB update succeeds;
			// without `photoFile` in the update data an existing photo is never touched.
			if (upload.bytes) {
				stagedPhoto = await stagePartGroupPhoto(id, upload.bytes);
			}
			const photoData = stagedPhoto
				? { photoFile: stagedPhoto.fileName }
				: removePhoto
					? { photoFile: null }
					: {};
			const scrapCodeRecords = await getScrapCodeRecords(vProject, scrapCodes ?? []);
			const newGroup = await prismaClient.partGroup.update({
				where: {
					id
				},
				data: {
					name: groupName,
					vProject,
					materials: {
						deleteMany: {},
						create: (partNumbers ?? []).map((mat: string) => ({
							material: mat
						}))
					},
					isRebuild: isRebuild,
					cannotBeMainReason,
					hiddenInScrap,
					invisibleInRebuild,
					hiddenInRebuildFR,
					hiddenInRebuildFL,
					hiddenInRebuildRR,
					hiddenInRebuildRL,
					interfaceName,
					qadIdentity,
					scrapCodes: {
						deleteMany: {},
						create: scrapCodeRecords
					},
					...photoData
				},
				select: {
					id: true,
					name: true
				}
			});

			if (stagedPhoto) await stagedPhoto.commit();
			else if (removePhoto) await removePartGroupPhoto(id);

			return {
				success: true,
				message: `Group with name: "${newGroup.name}" was successfull edited.`
			};
		} catch (err: any) {
			await stagedPhoto?.discard();
			console.error('Create part group error:', err);
			if (err.code === 'P2002') {
				return fail(500, {
					success: false,
					message: 'This group name with this process and project already exist'
				});
			}
			return fail(500, {
				success: false,
				message: `Internal server error`,
				error: err.message
			});
		}
	},
	deleteGroup: async (event) => {
		if (!(await hasRoleServer(event, MANAGE_ROLES))) return forbidden();
		const formData = await event.request.formData();
		const id = formData.get('deleteId');
		const numId = Number(id);
		if (!id || Number.isNaN(numId)) {
			return fail(400, { success: false, message: 'Validation', error: 'Id not found.' });
		}
		const isExist = await prismaClient.partGroup.findUnique({
			where: { id: numId },
			select: { id: true, labelGroups: { select: { code: true, vProject: true } } }
		});
		if (!isExist) {
			return fail(404, {
				success: false,
				message: 'Not found',
				error: 'Id for this item does not exist'
			});
		}
		// Operators scan these labels; the group must leave them on purpose, not as a side effect.
		if (isExist.labelGroups.length > 0) {
			return fail(409, {
				success: false,
				message: 'Part group is in labels. Remove it from them first.',
				error: {
					labels: isExist.labelGroups.map((label) =>
						label.vProject ? `${label.code} (${label.vProject})` : label.code
					)
				}
			});
		}
		try {
			// Its scrap records go too (cascade); the confirmation showed how many beforehand.
			const deleteItem = await prismaClient.partGroup.delete({ where: { id: numId } });
			await removePartGroupPhoto(deleteItem.id).catch((err) =>
				console.error('Remove part group photo error:', err)
			);

			writeToLogger({
				request: event.request,
				action: 'DELETE',
				entityType: 'PartGroup',
				entityId: deleteItem.id
			});
			return {
				success: true,
				message: `Successful deleted group with name: ${deleteItem.name}`
			};
		} catch (error: any) {
			return fail(500, {
				success: false,
				message: 'Something is wrong, Please try again later.',
				error: error.message ?? 'Unknown error'
			});
		}
	}
} satisfies Actions;

async function getScrapCodeRecords(vProject: string, scrapCodeInputs: PartGroupScrapCodeInput[]) {
	if (scrapCodeInputs.length === 0) return [];
	const codes = scrapCodeInputs.map((scrapCode) => scrapCode.code);

	const scrapCodes = await prismaClient.vScrapCodes.findMany({
		where: {
			Reason_Project: vProject,
			Reason_Code: { in: codes }
		},
		select: {
			Reason_Code: true,
			Reason_Description: true
		}
	});
	const descriptions = new Map(
		scrapCodes.map((scrapCode) => [scrapCode.Reason_Code, scrapCode.Reason_Description])
	);

	return scrapCodeInputs.map(({ code, isOtherComponent }) => ({
		code,
		description: descriptions.get(code) ?? null,
		isOtherComponent
	}));
}
