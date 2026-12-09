import { z } from 'zod';
import { CUN_SECTIONS, isCunDefectKey, type CunDefectKey, type CunSection } from '@/cun/catalog';
import type { MessageKey } from '@/i18n/dictionaries';

/** Marks a Zod message as an i18n key; the action turns it into the request language. */
const msg = (key: MessageKey): string => key;

export interface CunDefectInput {
	section: CunSection;
	defectKey: CunDefectKey;
}

export function isCunSection(value: string): value is CunSection {
	return CUN_SECTIONS.some((section) => section.key === value);
}

/** Identity of a defect on one part: the same section + key cannot be recorded twice. */
export function cunDefectId({ section, defectKey }: CunDefectInput): string {
	return `${section}:${defectKey}`;
}

const defectSchema = z.object({
	section: z.string().refine(isCunSection, msg('cun.error.defectsInvalid')),
	defectKey: z.string().refine(isCunDefectKey, msg('cun.error.defectsInvalid'))
});

const defectsSchema = z
	.array(defectSchema, msg('cun.error.defectsInvalid'))
	.min(1, msg('cun.error.defectsRequired'))
	.refine(
		(defects) =>
			new Set(defects.map((defect) => cunDefectId(defect as CunDefectInput))).size ===
			defects.length,
		msg('cun.error.defectDuplicate')
	);

/** Form data of the `save` action: the `defects` field is a JSON array. */
export const cunSaveSchema = z.object({
	scan: z
		.string(msg('cun.error.scanRequired'))
		.trim()
		.min(1, msg('cun.error.scanRequired'))
		// Longer than `CunNokPart.scan` allows, so it cannot be a CUN label.
		.max(128, msg('cun.unknownLabel')),
	operator: z
		.string(msg('validation.operatorRequired'))
		.trim()
		.regex(/^\d+$/, msg('server.invalidOperator')),
	cavity: z.preprocess(
		(value) => (typeof value === 'string' ? Number(value) : value),
		z.union([z.literal(1), z.literal(2)], msg('cun.error.cavityInvalid'))
	),
	defects: z
		.string(msg('cun.error.defectsRequired'))
		.transform((json, ctx) => {
			try {
				return JSON.parse(json) as unknown;
			} catch {
				ctx.addIssue({ code: 'custom', message: msg('cun.error.defectsInvalid') });
				return z.NEVER;
			}
		})
		.pipe(defectsSchema)
});
