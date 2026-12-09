import prismaClient from '@/server/prisma';
import type { Prisma } from '@prisma/client';
import type { ScrapCodeTranslations } from '$lib/i18n/scrapCodeDescription';
import {
	findMissingScrapCodeTranslations,
	formatMissingReport,
	type RepoScrapCodeDescriptions
} from '$lib/i18n/missingScrapCodeTranslations';
import repoDescriptionsJson from '$lib/i18n/scrapCodeDescriptions.json';
import { describeError } from '$lib/utils/describeError';

type ViewTranslationRow = {
	Reason_Code: string;
	Reason_Description_SK: string | null;
	Reason_Description_EN: string | null;
};

/** NE/UK descriptions maintained in the repo (the view only provides SK/EN). */
const repoDescriptions: RepoScrapCodeDescriptions = repoDescriptionsJson;

/**
 * Read-only check: scrap codes used by part groups that lack an SK/EN description in `vScrapCodes`.
 * Returns the plain-text report (ready to send to whoever maintains the view) and the counts.
 */
export async function checkMissingScrapCodeTranslations() {
	const [scrapCodes, viewRows] = await Promise.all([
		prismaClient.partGroupScrapCodes.findMany({
			select: {
				code: true,
				description: true,
				partGroup: { select: { name: true, vProject: true } }
			}
		}),
		prismaClient.vScrapCodes.findMany({
			select: {
				Reason_Code: true,
				Reason_Description: true,
				Reason_Description_SK: true,
				Reason_Description_EN: true,
				Reason_Process_EN: true
			}
		})
	]);
	const usages = scrapCodes.map((item) => ({
		code: item.code,
		description: item.description,
		partGroup: item.partGroup.name,
		vProject: item.partGroup.vProject
	}));
	const missing = findMissingScrapCodeTranslations(usages, viewRows, repoDescriptions);
	const checkedCodes = new Set(usages.map((usage) => usage.code)).size;
	return {
		report: formatMissingReport(missing, checkedCodes),
		missingCount: missing.length,
		checkedCodes
	};
}

/**
 * Loads SK/EN descriptions of the given scrap codes from the `vScrapCodes` view in one query.
 * Codes missing in the view are missing in the map; callers fall back to the stored description.
 */
export async function loadScrapCodeTranslations(
	codes: Iterable<string | null | undefined>
): Promise<Map<string, ScrapCodeTranslations>> {
	const unique = [...new Set([...codes].filter((code): code is string => Boolean(code)))];
	if (unique.length === 0) return new Map();

	// Translations are cosmetic: if the view fails, scanning keeps working with the stored descriptions.
	let rows: ViewTranslationRow[] = [];
	try {
		rows = await prismaClient.vScrapCodes.findMany({
			where: { Reason_Code: { in: unique } },
			select: { Reason_Code: true, Reason_Description_SK: true, Reason_Description_EN: true }
		});
	} catch (err) {
		console.error('Loading scrap code translations from vScrapCodes failed:', describeError(err));
	}

	// The view can hold several rows per code (one per project); keep the first non-blank text per language.
	const translations = new Map<string, ScrapCodeTranslations>();
	for (const row of rows) {
		const current = translations.get(row.Reason_Code) ?? {};
		if (!current.sk && row.Reason_Description_SK?.trim()) current.sk = row.Reason_Description_SK;
		if (!current.en && row.Reason_Description_EN?.trim()) current.en = row.Reason_Description_EN;
		translations.set(row.Reason_Code, current);
	}
	// NE/UK come from the repo JSON, so they are also available for codes missing in the view.
	for (const code of unique) {
		const extra = repoDescriptions[code];
		if (extra) translations.set(code, { ...translations.get(code), ...extra });
	}
	return translations;
}

/** Label group as loaded for Assembly scan (groups with materials and scrap codes). */
type ScanLabelGroup = Prisma.LabelGroupGetPayload<{
	include: { groups: { include: { materials: true; scrapCodes: true } } };
}>;

/** Same label groups with `translations` attached to every scrap code (one query for all of them). */
export async function withScrapCodeTranslations(labelGroups: ScanLabelGroup[]) {
	const translations = await loadScrapCodeTranslations(
		labelGroups.flatMap((label) =>
			label.groups.flatMap((group) => group.scrapCodes.map((sc) => sc.code))
		)
	);
	return labelGroups.map((label) => ({
		...label,
		groups: label.groups.map((group) => ({
			...group,
			scrapCodes: group.scrapCodes.map((sc) => ({
				...sc,
				translations: translations.get(sc.code) ?? {}
			}))
		}))
	}));
}
