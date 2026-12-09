import { describe, expect, it } from 'vitest';
import { extractPartNumber, findGroupsByPartNumber } from '$lib/utils/partLookup';

describe('extractPartNumber', () => {
	it('takes the segment between the 1st and 2nd separator', () => {
		expect(extractPartNumber('BL;MY0649539-9K21;[S22165786]')).toBe('MY0649539-9K21');
	});

	it('takes the whole text when there is no separator', () => {
		expect(extractPartNumber('MY0649539-9K21')).toBe('MY0649539-9K21');
	});

	it('trims surrounding whitespace', () => {
		expect(extractPartNumber(' my0649539-9k21 ')).toBe('my0649539-9k21');
		expect(extractPartNumber('BL; MY0649539-9K21 ;[S1]')).toBe('MY0649539-9K21');
	});

	it('takes everything after the 1st separator when there is no 2nd one', () => {
		expect(extractPartNumber('BL;MY0649539-9K21')).toBe('MY0649539-9K21');
	});

	it('returns an empty string for empty input or empty segment', () => {
		expect(extractPartNumber('')).toBe('');
		expect(extractPartNumber('   ')).toBe('');
		expect(extractPartNumber(';;')).toBe('');
	});
});

describe('findGroupsByPartNumber', () => {
	const middfield = {
		id: 1,
		materials: [{ material: 'MY0649539-9K21' }, { material: 'MY0649540-9K21' }]
	};
	const beltline = { id: 2, materials: [{ material: 'MY0700001-AA' }] };
	const armrest = { id: 3, materials: [{ material: 'my0700001-aa' }] };
	const groups = [middfield, beltline, armrest];

	it('finds the group with an exact case-insensitive match', () => {
		expect(findGroupsByPartNumber(groups, 'my0649539-9k21')).toEqual([middfield]);
	});

	it('does not match a prefix of a part number', () => {
		expect(findGroupsByPartNumber(groups, 'MY0649539')).toEqual([]);
	});

	it('returns every group containing the part number', () => {
		expect(findGroupsByPartNumber(groups, 'MY0700001-AA')).toEqual([beltline, armrest]);
	});

	it('returns an empty array for an empty part number', () => {
		expect(findGroupsByPartNumber(groups, '')).toEqual([]);
		expect(findGroupsByPartNumber(groups, '  ')).toEqual([]);
	});
});
