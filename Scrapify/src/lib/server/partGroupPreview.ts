import prismaClient from '@/server/prisma';
import { OWNERS_WITH_NAMES } from '@/server/itemOwnership';
import { findCrossProjectParts } from '@/utils/crossProjectParts';
import type { PartGroupPreview } from '@/utils/types/partGroupPreview';

/** Reads the current state of a part group for the read-only preview, or null when it does not exist. */
export async function readPartGroupPreview(id: number): Promise<PartGroupPreview | null> {
	const group = await prismaClient.partGroup.findUnique({
		where: { id },
		include: {
			owners: OWNERS_WITH_NAMES,
			materials: { orderBy: { id: 'asc' } },
			scrapCodes: { orderBy: { id: 'asc' } },
			labelGroups: { select: { id: true, code: true, vProject: true } }
		}
	});
	if (!group) return null;

	const materialNumbers = group.materials.map((material) => material.material);
	const knownParts =
		materialNumbers.length === 0
			? []
			: await prismaClient.vParts.findMany({
					where: { Material: { in: materialNumbers } },
					select: { Material: true, Description: true, Side: true, Project: true }
				});
	const partByMaterial = new Map(knownParts.map((part) => [part.Material, part]));
	const otherProjectMaterials = new Set(
		findCrossProjectParts(knownParts, group.vProject ?? '').map((part) => part.Material)
	);

	return {
		id: group.id,
		vProject: group.vProject,
		name: group.name,
		interfaceName: group.interfaceName,
		qadIdentity: group.qadIdentity,
		isRebuild: group.isRebuild,
		cannotBeMainReason: group.cannotBeMainReason,
		invisibleInRebuild: group.invisibleInRebuild,
		hiddenInScrap: group.hiddenInScrap,
		hiddenInRebuild: {
			FR: group.hiddenInRebuildFR ?? false,
			FL: group.hiddenInRebuildFL ?? false,
			RR: group.hiddenInRebuildRR ?? false,
			RL: group.hiddenInRebuildRL ?? false
		},
		isLocked: group.isLocked,
		owners: group.owners.map((owner) => ({
			userId: owner.userId,
			user: { name: owner.user.name }
		})),
		parts: group.materials.map(({ material }) => {
			const known = partByMaterial.get(material);
			return {
				material,
				description: known?.Description ?? null,
				side: known?.Side ?? null,
				project: known?.Project ?? null,
				isOtherProject: otherProjectMaterials.has(material)
			};
		}),
		scrapCodes: group.scrapCodes.map(({ code, description, isOtherComponent }) => ({
			code,
			description,
			isOtherComponent
		})),
		labels: [...group.labelGroups].sort((a, b) => a.code.localeCompare(b.code)),
		photoVersion: group.photoFile ? group.updatedAt.getTime() : null
	};
}
