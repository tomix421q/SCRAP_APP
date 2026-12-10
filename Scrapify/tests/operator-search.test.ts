import { describe, expect, it } from 'vitest';
import {
	filterOperators,
	filterOperatorsByLabel
} from '../src/routes/(Admin)/admin/operatorregister/_components/operatorSearch';

const operators = [
	{ id: 1, fullName: 'Jozef Novák', cardId: 123456, createdBy: 'peter.drunek@yanfeng.com' },
	{ id: 2, fullName: 'Anna Kováčová', cardId: 987123, createdBy: 'tomas@yanfeng.com' },
	{ id: 3, fullName: 'Peter Horváth', cardId: 555, createdBy: 'tomas@yanfeng.com' }
];

describe('filterOperators', () => {
	it('returns everything for an empty or blank query', () => {
		expect(filterOperators(operators, '')).toEqual(operators);
		expect(filterOperators(operators, '   ')).toEqual(operators);
	});

	it('matches the name case-insensitively', () => {
		expect(filterOperators(operators, 'ANNA').map((o) => o.id)).toEqual([2]);
	});

	it('matches part of the card ID', () => {
		expect(filterOperators(operators, '123').map((o) => o.id)).toEqual([1, 2]);
	});

	it('matches part of the creator e-mail case-insensitively', () => {
		expect(filterOperators(operators, 'DRUNEK').map((o) => o.id)).toEqual([1]);
	});

	it('returns nothing when neither name nor card ID match', () => {
		expect(filterOperators(operators, 'zzz')).toEqual([]);
	});
});

describe('filterOperatorsByLabel', () => {
	const withAccess = [
		{ id: 1, hasLabelRestriction: true, allowedLabels: [{ id: 10 }, { id: 11 }] },
		{ id: 2, hasLabelRestriction: true, allowedLabels: [{ id: 12 }] },
		{ id: 3, hasLabelRestriction: false, allowedLabels: [] },
		{ id: 4, hasLabelRestriction: true, allowedLabels: [] }
	];

	it('keeps everyone when no label is chosen', () => {
		expect(filterOperatorsByLabel(withAccess, null)).toEqual(withAccess);
	});

	it('keeps operators allowed the label and operators without a restriction', () => {
		expect(filterOperatorsByLabel(withAccess, 11).map((o) => o.id)).toEqual([1, 3]);
	});

	it('drops a restricted operator with no allowed labels', () => {
		expect(filterOperatorsByLabel(withAccess, 12).map((o) => o.id)).toEqual([2, 3]);
	});
});
