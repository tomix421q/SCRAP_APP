import { describe, expect, it } from 'vitest';
import {
	CUN_DEFECT_GROUPS,
	CUN_DEFECT_KEYS,
	defectGroupOf,
	defectLabel,
	findCunPart,
	isCunDefectKey,
	parseDefectKey,
	shiftOf,
	shiftRange
} from '@/cun/catalog';
import { LOCALES } from '@/i18n/locales';

/** DB time: local wall-clock time in the UTC fields. */
const dbTime = (isoWithoutZone: string) => new Date(`${isoWithoutZone}Z`);

describe('findCunPart', () => {
	it('matches ignoring case and surrounding whitespace', () => {
		expect(findCunPart('my0617711-9l41 ')).toEqual({
			partNumber: 'MY0617711-9L41',
			project: 'W520',
			material: 'SOFTORINO'
		});
	});

	it('knows the V530 NAPPA part numbers', () => {
		expect(findCunPart('MY1200623-7R67')).toEqual({
			partNumber: 'MY1200623-7R67',
			project: 'V530',
			material: 'NAPPA'
		});
	});

	it('returns null for an unknown or empty part number', () => {
		expect(findCunPart('MY0000000-0000')).toBeNull();
		expect(findCunPart('MY0617711')).toBeNull();
		expect(findCunPart('   ')).toBeNull();
	});
});

describe('defect keys', () => {
	it('has 10 groups and every key parses', () => {
		expect(CUN_DEFECT_GROUPS).toHaveLength(10);
		for (const key of CUN_DEFECT_KEYS) {
			expect(parseDefectKey(key)).not.toBeNull();
			expect(isCunDefectKey(key)).toBe(true);
		}
	});

	it('splits a key into group and detail', () => {
		expect(parseDefectKey('bubble.alongSeam')).toEqual({ group: 'bubble', detail: 'alongSeam' });
		expect(parseDefectKey('orangeSkin')).toEqual({ group: 'orangeSkin', detail: null });
		expect(defectGroupOf('nokSeam.deco')).toBe('nokSeam');
		expect(defectGroupOf('shadowLine')).toBe('shadowLine');
	});

	it('rejects a group with details without a detail, an unknown detail and an unknown group', () => {
		for (const key of ['bubble', 'orangeSkin.x', 'foo', 'bubble.', '']) {
			expect(parseDefectKey(key)).toBeNull();
			expect(isCunDefectKey(key)).toBe(false);
		}
	});

	it('has a non-empty name in every language for each group and detail', () => {
		for (const group of CUN_DEFECT_GROUPS) {
			const details = 'details' in group ? group.details : [];
			for (const { name } of [group, ...details]) {
				for (const locale of LOCALES) expect(name[locale].trim()).not.toBe('');
			}
		}
	});
});

describe('defectLabel', () => {
	it('joins group and detail, or shows the group alone', () => {
		expect(defectLabel('bubble.alongSeam', 'en')).toBe('Bubble – Along the seam');
		expect(defectLabel('bubble.alongSeam', 'sk')).toBe('Bublina – Pozdĺž švu');
		expect(defectLabel('contamination', 'en')).toBe('Contamination under skin');
	});

	it('returns an unknown key as is', () => {
		expect(defectLabel('foo', 'sk')).toBe('foo');
	});
});

describe('shiftOf', () => {
	it.each([
		['2026-12-09T05:59', 'night', '2026-12-08'],
		['2026-12-09T06:00', 'morning', '2026-12-09'],
		['2026-12-09T13:59', 'morning', '2026-12-09'],
		['2026-12-09T14:00', 'afternoon', '2026-12-09'],
		['2026-12-09T21:59', 'afternoon', '2026-12-09'],
		['2026-12-09T22:00', 'night', '2026-12-09'],
		['2026-12-09T23:59', 'night', '2026-12-09'],
		['2026-12-10T02:00', 'night', '2026-12-09'],
		['2027-01-01T00:30', 'night', '2026-12-31']
	])('%s → %s of %s', (time, shift, shiftDate) => {
		expect(shiftOf(dbTime(time))).toEqual({ shift, shiftDate });
	});
});

describe('shiftRange', () => {
	it('covers day shifts on the same date', () => {
		expect(shiftRange('2026-12-09', 'morning')).toEqual({
			from: dbTime('2026-12-09T06:00'),
			to: dbTime('2026-12-09T14:00')
		});
		expect(shiftRange('2026-12-09', 'afternoon')).toEqual({
			from: dbTime('2026-12-09T14:00'),
			to: dbTime('2026-12-09T22:00')
		});
	});

	it('runs the night shift into the next day', () => {
		expect(shiftRange('2026-12-31', 'night')).toEqual({
			from: dbTime('2026-12-31T22:00'),
			to: dbTime('2027-01-01T06:00')
		});
	});

	it('agrees with shiftOf at the edges', () => {
		const { from, to } = shiftRange('2026-12-09', 'night');
		expect(shiftOf(from)).toEqual({ shift: 'night', shiftDate: '2026-12-09' });
		expect(shiftOf(new Date(to.getTime() - 1))).toEqual({
			shift: 'night',
			shiftDate: '2026-12-09'
		});
		expect(shiftOf(to).shift).toBe('morning');
	});

	it('throws for an invalid date', () => {
		expect(() => shiftRange('2026-02-30', 'morning')).toThrow(RangeError);
		expect(() => shiftRange('9.12.2026', 'morning')).toThrow(RangeError);
	});
});
