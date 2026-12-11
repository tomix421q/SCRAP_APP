import type { PartSide } from '@/utils/partGroupVisibility';

/** Read-only view of one part group, as `GET /api/partgroup-preview/{id}` returns it. */
export interface PartGroupPreview {
	id: number;
	vProject: string | null;
	name: string;
	interfaceName: string;
	qadIdentity: string | null;
	isRebuild: boolean;
	cannotBeMainReason: boolean;
	invisibleInRebuild: boolean;
	hiddenInScrap: boolean;
	hiddenInRebuild: Record<PartSide, boolean>;
	isLocked: boolean;
	/** Oldest owner first, shaped like the owners of the lists (so the owner badge takes them as they are). */
	owners: { userId: string; user: { name: string } }[];
	parts: PartGroupPreviewPart[];
	scrapCodes: PartGroupPreviewScrapCode[];
	/** Labels holding the group, sorted by code. */
	labels: { id: number; code: string; vProject: string | null }[];
	/** `updatedAt` in ms, the version of the photo URL; null when the group has no photo. */
	photoVersion: number | null;
}

export interface PartGroupPreviewPart {
	material: string;
	/** Description and side from vParts; null when vParts does not know the part number. */
	description: string | null;
	side: string | null;
	/** Project vParts files the part under; null when none or when vParts does not know the part. */
	project: string | null;
	/** True when vParts files the part under another project than the group's. */
	isOtherProject: boolean;
}

export interface PartGroupPreviewScrapCode {
	code: string;
	description: string | null;
	isOtherComponent: boolean;
}
