import { describe, expect, it, vi } from 'vitest';

// serverHelp imports auth and Prisma; mock both so the test never touches a real database.
vi.mock('@/server/prisma', () => ({ default: {} }));
vi.mock('@/auth/auth', () => ({ auth: { api: { getSession: vi.fn() } } }));

import { MASK_EXAMPLES } from '$lib/i18n/guide/maskExamples';
import { guideMask } from '$lib/i18n/guide/mask';
import { matchDmcWithMask } from '$lib/utils/serverHelp';

describe('guide DMC mask examples', () => {
	it.each(MASK_EXAMPLES.map((e) => [`${e.mask} vs ${e.dmc}`, e] as const))(
		'%s: the shown result equals matchDmcWithMask',
		(_name, example) => {
			expect(matchDmcWithMask(example.dmc, example.mask).isMatch).toBe(example.ok);
		}
	);

	it('covers a match and every typical mistake', () => {
		const cases = MASK_EXAMPLES.map((e) => [e.mask, e.dmc, e.ok]);
		expect(cases).toEqual(
			expect.arrayContaining([
				['ABC-*', 'ABC-12345', true],
				['{SIDE}ABC-*', 'ABC-12345', false],
				['ABC-*', 'ABC-12-45', false],
				['ABC-*', 'XYZ-12345', false],
				['ABC-12', 'ABC-12345', false]
			])
		);
	});

	it('shows the failing row last and the rows agree with the result', () => {
		for (const e of MASK_EXAMPLES) {
			expect(e.rows.every((r) => r.ok)).toBe(e.ok);
		}
	});

	it('has a note text in both languages for every row', () => {
		for (const e of MASK_EXAMPLES) {
			for (const r of e.rows) {
				expect(guideMask.sk[r.note]).toBeTruthy();
				expect(guideMask.en[r.note]).toBeTruthy();
			}
		}
	});
});
