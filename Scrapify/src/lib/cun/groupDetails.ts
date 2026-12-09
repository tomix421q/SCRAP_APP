import {
	CUN_DEFECT_GROUPS,
	type CunDefectGroupKey,
	type CunDefectKey,
	type CunDefectDetail,
	type CunDefectGroup
} from '@/cun/catalog';

export interface CunGroupDetail {
	/** Full defect key, e.g. `bubble.alongSeam`. */
	key: CunDefectKey;
	name: CunDefectDetail['name'];
}

/** Details of a group in catalog order; empty for a group without details. */
export function groupDetails(groupKey: CunDefectGroupKey): CunGroupDetail[] {
	const group: CunDefectGroup | undefined = CUN_DEFECT_GROUPS.find(({ key }) => key === groupKey);
	// `<group>.<detail>` of a catalog group is a `CunDefectKey` by construction.
	return (group?.details ?? []).map((detail) => ({
		key: `${groupKey}.${detail.key}` as CunDefectKey,
		name: detail.name
	}));
}
