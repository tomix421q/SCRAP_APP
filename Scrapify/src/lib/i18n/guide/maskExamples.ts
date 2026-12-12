import type { guideMask } from './mask';

/** Dictionary key of the short note shown next to one compared part of a mask example. */
export type MaskNoteKey = Extract<keyof typeof guideMask.sk, `note${string}`>;

export interface MaskExampleRow {
	/** Part of the mask that is compared in this step. */
	mask: string;
	/** Part of the DMC compared with it. */
	dmc: string;
	note: MaskNoteKey;
	ok: boolean;
}

export interface MaskExample {
	mask: string;
	dmc: string;
	/** Expected result; the test checks it against `matchDmcWithMask`. */
	ok: boolean;
	rows: MaskExampleRow[];
}

export const MASK_EXAMPLES: MaskExample[] = [
	{
		mask: 'ABC-*',
		dmc: 'ABC-12345',
		ok: true,
		rows: [
			{ mask: 'ABC-', dmc: 'ABC-', note: 'noteSame', ok: true },
			{ mask: '*', dmc: '12345', note: 'noteStar', ok: true }
		]
	},
	{
		mask: '{SIDE}ABC-*',
		dmc: 'ABC-FR123',
		ok: true,
		rows: [
			{ mask: '{SIDE}', dmc: 'FR', note: 'noteSideFound', ok: true },
			{ mask: 'ABC-', dmc: 'ABC-', note: 'noteSame', ok: true },
			{ mask: '*', dmc: 'FR123', note: 'noteStar', ok: true }
		]
	},
	{
		mask: '{SIDE}ABC-*',
		dmc: 'ABC-12345',
		ok: false,
		rows: [{ mask: '{SIDE}', dmc: '—', note: 'noteSideMissing', ok: false }]
	},
	{
		mask: 'ABC-*',
		dmc: 'ABC-12-45',
		ok: false,
		rows: [
			{ mask: 'ABC-', dmc: 'ABC-', note: 'noteSame', ok: true },
			{ mask: '*', dmc: '12-45', note: 'noteDash', ok: false }
		]
	},
	{
		mask: 'ABC-*',
		dmc: 'XYZ-12345',
		ok: false,
		rows: [{ mask: 'ABC-', dmc: 'XYZ-', note: 'notePrefix', ok: false }]
	},
	{
		mask: 'ABC-12',
		dmc: 'ABC-12345',
		ok: false,
		rows: [
			{ mask: 'ABC-12', dmc: 'ABC-12', note: 'noteSame', ok: true },
			{ mask: '—', dmc: '345', note: 'noteLonger', ok: false }
		]
	}
];
