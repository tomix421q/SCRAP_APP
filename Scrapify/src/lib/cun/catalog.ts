/**
 * Static catalog of the CUN NOK module: defect groups and details, known part numbers,
 * part sections and shifts. No Prisma or SvelteKit imports, so client and server can both use it.
 */
import type { Locale } from '@/i18n/locales';

/** Name in every supported language. */
export type LocalizedName = Readonly<Record<Locale, string>>;

export interface CunDefectDetail {
	readonly key: string;
	readonly name: LocalizedName;
	/** File in `static/cun/defects/`, shown as a preview when set. */
	readonly image?: string;
}

export interface CunDefectGroup {
	readonly key: string;
	readonly name: LocalizedName;
	/** File in `static/cun/defects/`, for a group without details. */
	readonly image?: string;
	readonly details?: readonly CunDefectDetail[];
}

// NE and UK translations are to be verified by operators.
export const CUN_DEFECT_GROUPS = [
	{
		key: 'bubble',
		name: { sk: 'Bublina', en: 'Bubble', ne: 'बुलबुला', uk: 'Бульбашка' },
		details: [
			{
				key: 'alongSeam',
				name: { sk: 'Pozdĺž švu', en: 'Along the seam', ne: 'सिलाइको छेउछेउ', uk: 'Уздовж шва' }
			},
			{
				key: 'edge',
				name: { sk: 'Na hrane', en: 'On the edge', ne: 'किनारमा', uk: 'На краю' }
			},
			{
				key: 'surfaceA',
				name: { sk: 'Na povrchu A', en: 'On A surface', ne: 'A सतहमा', uk: 'На поверхні A' }
			},
			{
				key: 'underneath',
				name: { sk: 'Odspodu', en: 'From underneath', ne: 'तलबाट', uk: 'Знизу' }
			},
			{
				key: 'other',
				name: { sk: 'Iná', en: 'Other', ne: 'अन्य', uk: 'Інше' }
			}
		]
	},
	{
		key: 'pressmark',
		name: { sk: 'Pressmark', en: 'Pressmark', ne: 'Pressmark', uk: 'Pressmark' },
		details: [
			{
				key: 'surfaceA',
				name: { sk: 'Na povrchu A', en: 'On A surface', ne: 'A सतहमा', uk: 'На поверхні A' }
			},
			{
				key: 'vertical',
				name: {
					sk: 'Na zvislom povrchu',
					en: 'Vertical surface',
					ne: 'ठाडो सतहमा',
					uk: 'На вертикальній поверхні'
				}
			}
		]
	},
	{
		key: 'damaged',
		name: { sk: 'Poškodený', en: 'Damaged', ne: 'क्षतिग्रस्त', uk: 'Пошкоджено' },
		details: [
			{
				key: 'surfaceA',
				name: { sk: 'Na povrchu A', en: 'On A surface', ne: 'A सतहमा', uk: 'На поверхні A' }
			},
			{
				key: 'edge',
				name: { sk: 'Na hrane', en: 'On the edge', ne: 'किनारमा', uk: 'На краю' }
			},
			{
				key: 'underneath',
				name: { sk: 'Odspodu', en: 'From underneath', ne: 'तलबाट', uk: 'Знизу' }
			}
		]
	},
	{
		key: 'nokSeam',
		name: { sk: 'NOK šev', en: 'NOK seam', ne: 'NOK सिलाइ', uk: 'NOK шов' },
		details: [
			{
				key: 'deco',
				name: { sk: 'Deco šev', en: 'Deco seam', ne: 'सजावटी सिलाइ', uk: 'Декоративний шов' }
			},
			{
				key: 'functional',
				name: {
					sk: 'Funkčný šev',
					en: 'Functional seam',
					ne: 'कार्यात्मक सिलाइ',
					uk: 'Функціональний шов'
				}
			}
		]
	},
	{
		key: 'orangeSkin',
		name: { sk: 'Orange skin', en: 'Orange skin', ne: 'Orange skin', uk: 'Orange skin' }
	},
	{
		key: 'openWrappedEdges',
		name: {
			sk: 'Otvorené zahnuté hrany',
			en: 'Open wrapped edges',
			ne: 'खुला मोडिएका किनारा',
			uk: 'Відкриті загнуті краї'
		}
	},
	{
		key: 'interruptedCycle',
		name: {
			sk: 'Prerušený cyklus (porucha stroja)',
			en: 'Interrupted cycle',
			ne: 'अवरुद्ध चक्र (मेसिन बिग्रिएको)',
			uk: 'Перерваний цикл (несправність машини)'
		}
	},
	{
		key: 'glossySurface',
		name: { sk: 'Lesklý povrch', en: 'Glossy surface', ne: 'चम्किलो सतह', uk: 'Глянцева поверхня' }
	},
	{
		key: 'shadowLine',
		name: { sk: 'Shadow line', en: 'Shadow line', ne: 'Shadow line', uk: 'Shadow line' }
	},
	{
		key: 'contamination',
		name: {
			sk: 'Nečistota pod povrchom',
			en: 'Contamination under skin',
			ne: 'सतहमुनि फोहोर',
			uk: 'Забруднення під поверхнею'
		}
	}
] as const satisfies readonly CunDefectGroup[];

type CatalogGroup = (typeof CUN_DEFECT_GROUPS)[number];

export type CunDefectGroupKey = CatalogGroup['key'];

/** `<group>.<detail>` for a group with details, `<group>` for one without. */
type DefectKeysOf<G> = G extends {
	readonly key: infer GroupKey extends string;
	readonly details: readonly (infer Detail)[];
}
	? Detail extends { readonly key: infer DetailKey extends string }
		? `${GroupKey}.${DetailKey}`
		: never
	: G extends { readonly key: infer GroupKey extends string }
		? GroupKey
		: never;

/** Key of a defect as stored in `CunNokDefect.defectKey`, e.g. `bubble.alongSeam` or `orangeSkin`. */
export type CunDefectKey = DefectKeysOf<CatalogGroup>;

interface ParsedDefect {
	readonly group: CatalogGroup;
	readonly detail: CunDefectDetail | null;
}

const DEFECT_KEY_SEPARATOR = '.';

const defectsByKey: ReadonlyMap<string, ParsedDefect> = new Map(
	CUN_DEFECT_GROUPS.flatMap((group): [string, ParsedDefect][] =>
		'details' in group
			? group.details.map((detail) => [
					`${group.key}${DEFECT_KEY_SEPARATOR}${detail.key}`,
					{ group, detail }
				])
			: [[group.key, { group, detail: null }]]
	)
);

/** Every valid defect key, in catalog order. */
// The map is built from the catalog above, so each key is a `CunDefectKey`.
export const CUN_DEFECT_KEYS = [...defectsByKey.keys()] as readonly CunDefectKey[];

export function isCunDefectKey(key: string): key is CunDefectKey {
	return defectsByKey.has(key);
}

/**
 * Splits a defect key into group and detail keys (`detail` is `null` for a group without details).
 * Returns `null` for an unknown key, including a group with details given without a detail.
 */
export function parseDefectKey(
	key: string
): { group: CunDefectGroupKey; detail: string | null } | null {
	const parsed = defectsByKey.get(key);
	if (!parsed) return null;
	return { group: parsed.group.key, detail: parsed.detail?.key ?? null };
}

export function defectGroupOf(key: CunDefectKey): CunDefectGroupKey {
	// Every `CunDefectKey` is in the map.
	return defectsByKey.get(key)!.group.key;
}

/** "Group – Detail" (or the group name alone) in the given language; an unknown key is returned as is. */
export function defectLabel(key: string, locale: Locale): string {
	const parsed = defectsByKey.get(key);
	if (!parsed) return key;
	const groupName = parsed.group.name[locale];
	return parsed.detail ? `${groupName} – ${parsed.detail.name[locale]}` : groupName;
}

export const CUN_PROJECTS = ['W520', 'X540', 'V530'] as const;
export type CunProject = (typeof CUN_PROJECTS)[number];

export const CUN_MATERIALS = ['SOFTORINO', 'NAPPA'] as const;
export type CunMaterial = (typeof CUN_MATERIALS)[number];

export interface CunPart {
	readonly partNumber: string;
	readonly project: CunProject;
	readonly material: CunMaterial;
}

// Projects as in the vParts view (checked 2026-12-09). V530 has only NAPPA, one part number per colour.
export const CUN_PART_NUMBERS: readonly CunPart[] = [
	{ partNumber: 'MY0575474-9L41', project: 'X540', material: 'SOFTORINO' },
	{ partNumber: 'MY0605504-7J20', project: 'X540', material: 'NAPPA' },
	{ partNumber: 'MY0617711-9L41', project: 'W520', material: 'SOFTORINO' },
	{ partNumber: 'MY0619668-9K21', project: 'W520', material: 'NAPPA' },
	{ partNumber: 'MY1200623-9K21', project: 'V530', material: 'NAPPA' }, // Schwarz
	{ partNumber: 'MY1200623-7R67', project: 'V530', material: 'NAPPA' }, // Spacegrau
	{ partNumber: 'MY1200623-3D16', project: 'V530', material: 'NAPPA' }, // SL red
	{ partNumber: 'MY1200623-1C88', project: 'V530', material: 'NAPPA' } // Racegelb
];

/** Known CUN part by exact part number, ignoring case and surrounding whitespace. */
export function findCunPart(partNumber: string): CunPart | null {
	const needle = partNumber.trim().toUpperCase();
	if (!needle) return null;
	return CUN_PART_NUMBERS.find((part) => part.partNumber.toUpperCase() === needle) ?? null;
}

/** Part sections left to right; `from`/`to` are percent of the part width on the photo. */
export const CUN_SECTIONS = [
	{ key: 'L', color: 'red', from: 0, to: 17 },
	{ key: 'M', color: 'blue', from: 17, to: 84 },
	{ key: 'R', color: 'yellow', from: 84, to: 100 }
] as const;

export type CunSection = (typeof CUN_SECTIONS)[number]['key'];

/** Shifts by local hour; a shift with `endHour` below `startHour` runs past midnight. */
export const CUN_SHIFTS = [
	{ key: 'morning', startHour: 6, endHour: 14 },
	{ key: 'afternoon', startHour: 14, endHour: 22 },
	{ key: 'night', startHour: 22, endHour: 6 }
] as const;

export type CunShift = (typeof CUN_SHIFTS)[number]['key'];

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** `YYYY-MM-DD` from the UTC fields. */
function toDateKey(date: Date): string {
	return date.toISOString().slice(0, 10);
}

/**
 * Shift of a DB time (`createdAt` holds local wall-clock time in its UTC fields, see
 * `getLocalDateTimeForDb`). A night shift belongs to the date it starts on, so 02:00 on day D
 * is the night shift of D−1. `shiftDate` is `YYYY-MM-DD`.
 */
export function shiftOf(date: Date): { shift: CunShift; shiftDate: string } {
	const hour = date.getUTCHours();
	for (const { key, startHour, endHour } of CUN_SHIFTS) {
		if (startHour < endHour) {
			if (hour >= startHour && hour < endHour) return { shift: key, shiftDate: toDateKey(date) };
		} else if (hour >= startHour) {
			return { shift: key, shiftDate: toDateKey(date) };
		} else if (hour < endHour) {
			return { shift: key, shiftDate: toDateKey(new Date(date.getTime() - MS_PER_DAY)) };
		}
	}
	// The shifts cover all 24 hours.
	throw new Error(`No CUN shift covers hour ${hour}.`);
}

const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * DB-time range of a shift (`to` exclusive), for filtering `createdAt`.
 * Throws a `RangeError` when `shiftDate` is not a valid `YYYY-MM-DD` date.
 */
export function shiftRange(shiftDate: string, shift: CunShift): { from: Date; to: Date } {
	const match = DATE_KEY_PATTERN.exec(shiftDate);
	const from = match ? new Date(Date.UTC(+match[1], +match[2] - 1, +match[3])) : null;
	if (!from || toDateKey(from) !== shiftDate) {
		throw new RangeError(`Invalid shift date: ${shiftDate}`);
	}
	const { startHour, endHour } = CUN_SHIFTS.find(({ key }) => key === shift)!;
	const endDayOffset = endHour > startHour ? 0 : 1;
	return {
		from: new Date(from.getTime() + startHour * 60 * 60 * 1000),
		to: new Date(from.getTime() + (endDayOffset * 24 + endHour) * 60 * 60 * 1000)
	};
}
