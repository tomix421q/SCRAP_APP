import type { Prisma } from '@prisma/client';
import type { XlsxColumn } from '@/utils/xlsx.server';
import type { BadgeVariant } from '@/components/ui/badge';
import { dateTimeLocalTimeDb } from '@/utils/index';
import { quantityScrapLabelPrefix } from '@/utils/quantityScrap';

export type ScrapRecordRow = Prisma.ScrapRecordGetPayload<{ include: { partGroup: true } }>;

export type ScrapRecordType = 'Scrap' | 'Rebuild' | 'Quantity scrap';

export type ScrapRecordColumnKey =
	| 'id'
	| 'dmc'
	| 'type'
	| 'partGroup'
	| 'project'
	| 'scrapCode'
	| 'description'
	| 'otherComponent'
	| 'otherVariant'
	| 'replacementPart'
	| 'quantity'
	| 'createdBy'
	| 'createdAt'
	| 'payloadRecId'
	| 'exported';

/** One data field of a scrap record: its label and its value in the Excel export. */
export type ScrapRecordColumn = {
	key: ScrapRecordColumnKey;
	label: string;
	exportValue: XlsxColumn<ScrapRecordRow>['value'];
};

/**
 * Other variant is not stored; a scrap or rebuild record has one when a replacement part was chosen.
 * Quantity scrap reuses `replacementPartMaterial` for the scrapped part, so it never has one.
 */
export function isOtherVariant(
	record: Pick<ScrapRecordRow, 'dmc' | 'replacementPartMaterial'>
): boolean {
	if (record.dmc.startsWith(quantityScrapLabelPrefix)) return false;
	return Boolean(record.replacementPartMaterial?.trim());
}

/** Badge variant per record type, shared by every view that shows the type as a badge. */
export const scrapRecordTypeBadgeVariant: Record<ScrapRecordType, BadgeVariant> = {
	Scrap: 'chart-destructive',
	Rebuild: 'chart-warning',
	'Quantity scrap': 'chart-2'
};

export function scrapRecordType(
	record: Pick<ScrapRecordRow, 'dmc' | 'isRebuild'>
): ScrapRecordType {
	if (record.dmc.startsWith(quantityScrapLabelPrefix)) return 'Quantity scrap';
	return record.isRebuild ? 'Rebuild' : 'Scrap';
}

/** Yes/No text of a flag, shared by the export and the record detail. */
export const yesNo = (value: boolean) => (value ? 'Yes' : 'No');

/** Data fields in table order; the export writes each one as its own column. */
export const scrapRecordColumns: readonly ScrapRecordColumn[] = [
	{ key: 'id', label: 'ID', exportValue: (r) => r.id },
	{ key: 'dmc', label: 'DMC', exportValue: (r) => r.dmc },
	{ key: 'type', label: 'Type', exportValue: scrapRecordType },
	{ key: 'partGroup', label: 'Part group', exportValue: (r) => r.partGroup.name },
	{ key: 'project', label: 'Project', exportValue: (r) => r.partGroup.vProject ?? null },
	{ key: 'scrapCode', label: 'Scrap code', exportValue: (r) => r.scrapCode ?? null },
	{ key: 'description', label: 'Description', exportValue: (r) => r.scrapCodeDescription ?? null },
	{
		key: 'otherComponent',
		label: 'Other component',
		exportValue: (r) => yesNo(r.isOtherComponent)
	},
	{ key: 'otherVariant', label: 'Other variant', exportValue: (r) => yesNo(isOtherVariant(r)) },
	{
		key: 'replacementPart',
		label: 'Part number',
		exportValue: (r) => r.replacementPartMaterial?.trim() || null
	},
	{ key: 'quantity', label: 'Quantity', exportValue: (r) => r.quantity },
	{ key: 'createdBy', label: 'Created by', exportValue: (r) => r.createdBy },
	{ key: 'createdAt', label: 'Created at', exportValue: (r) => dateTimeLocalTimeDb(r.createdAt) },
	// Export only (not in the table); last so existing export columns keep their position.
	{ key: 'payloadRecId', label: 'Payload ID', exportValue: (r) => r.payloadRecId ?? null },
	{ key: 'exported', label: 'QAD exported', exportValue: (r) => yesNo(r.QADExported === true) }
];

export type ScrapRecordTableColumnKey =
	| 'exported'
	| 'id'
	| 'dmc'
	| 'type'
	| 'part'
	| 'reason'
	| 'flags'
	| 'replacementPart'
	| 'quantity'
	| 'createdBy'
	| 'createdAt';

export type ScrapRecordColumnGroup =
	| 'identification'
	| 'type'
	| 'part'
	| 'reason'
	| 'variant'
	| 'quantity'
	| 'audit';

/** A table column; it can show several data fields stacked in one cell. */
export type ScrapRecordTableColumn = {
	key: ScrapRecordTableColumnKey;
	/** Data fields shown in the cell; the first is the main line, the rest are secondary. */
	fields: readonly ScrapRecordColumnKey[];
	group: ScrapRecordColumnGroup;
	/**
	 * Tailwind width class. '' = flexible: in the fixed table layout the flexible columns
	 * share the spare width, so fixed columns keep exact widths (the sticky DMC offset relies on it).
	 */
	widthClass: string;
};

/** Table order and layout; header labels come from the data fields above. */
export const scrapRecordTableColumns: readonly ScrapRecordTableColumn[] = [
	{ key: 'exported', fields: ['exported'], group: 'identification', widthClass: 'w-12' },
	{ key: 'id', fields: ['id'], group: 'identification', widthClass: 'w-14' },
	{ key: 'dmc', fields: ['dmc'], group: 'identification', widthClass: '' },
	{ key: 'type', fields: ['type'], group: 'type', widthClass: 'w-36' },
	{
		key: 'part',
		fields: ['partGroup', 'project'],
		group: 'part',
		widthClass: 'w-72'
	},
	{
		key: 'reason',
		fields: ['scrapCode', 'description'],
		group: 'reason',
		widthClass: 'w-48'
	},
	{
		key: 'flags',
		fields: ['otherComponent', 'otherVariant'],
		group: 'variant',
		widthClass: 'w-40'
	},
	{
		key: 'replacementPart',
		fields: ['replacementPart'],
		group: 'variant',
		widthClass: 'w-36'
	},
	{ key: 'quantity', fields: ['quantity'], group: 'quantity', widthClass: 'w-20' },
	{ key: 'createdBy', fields: ['createdBy'], group: 'audit', widthClass: 'w-28' },
	{ key: 'createdAt', fields: ['createdAt'], group: 'audit', widthClass: 'w-32' }
];

const labelByKey = new Map(scrapRecordColumns.map((column) => [column.key, column.label]));

/** Header labels of a table column: main label first, secondary labels after. */
export function tableColumnLabels(column: ScrapRecordTableColumn): string[] {
	return column.fields.map((field) => labelByKey.get(field) ?? field);
}
