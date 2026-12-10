import { describe, expect, it } from 'vitest';
import {
	assignableRoles,
	canChangeRole,
	canDeleteUser,
	canEditUser,
	permissionsOverview
} from '$lib/utils/adminAccess';

describe('canChangeRole', () => {
	it('lets MODERATOR switch USER and ENGINEER between each other', () => {
		expect(canChangeRole('MODERATOR', 'USER', 'ENGINEER')).toBe(true);
		expect(canChangeRole('MODERATOR', 'ENGINEER', 'USER')).toBe(true);
	});

	it('does not let MODERATOR touch MODERATOR or ADMIN, nor assign them', () => {
		expect(canChangeRole('MODERATOR', 'MODERATOR', 'USER')).toBe(false);
		expect(canChangeRole('MODERATOR', 'ADMIN', 'USER')).toBe(false);
		expect(canChangeRole('MODERATOR', 'USER', 'MODERATOR')).toBe(false);
		expect(canChangeRole('MODERATOR', 'USER', 'ADMIN')).toBe(false);
	});

	it('lets ADMIN set USER, ENGINEER and MODERATOR on any non-ADMIN', () => {
		for (const target of ['USER', 'ENGINEER', 'MODERATOR'] as const) {
			for (const newRole of ['USER', 'ENGINEER', 'MODERATOR'] as const) {
				expect(canChangeRole('ADMIN', target, newRole)).toBe(true);
			}
		}
	});

	it('never lets ADMIN change an ADMIN or assign ADMIN', () => {
		expect(canChangeRole('ADMIN', 'ADMIN', 'USER')).toBe(false);
		expect(canChangeRole('ADMIN', 'USER', 'ADMIN')).toBe(false);
	});

	it.each(['USER', 'ENGINEER'] as const)('%s may change nothing', (actor) => {
		expect(canChangeRole(actor, 'USER', 'ENGINEER')).toBe(false);
	});
});

describe('canDeleteUser', () => {
	it('lets MODERATOR delete USER and ENGINEER only', () => {
		expect(canDeleteUser('MODERATOR', 'USER')).toBe(true);
		expect(canDeleteUser('MODERATOR', 'ENGINEER')).toBe(true);
		expect(canDeleteUser('MODERATOR', 'MODERATOR')).toBe(false);
		expect(canDeleteUser('MODERATOR', 'ADMIN')).toBe(false);
	});

	it('lets ADMIN delete everyone except ADMIN', () => {
		expect(canDeleteUser('ADMIN', 'USER')).toBe(true);
		expect(canDeleteUser('ADMIN', 'ENGINEER')).toBe(true);
		expect(canDeleteUser('ADMIN', 'MODERATOR')).toBe(true);
		expect(canDeleteUser('ADMIN', 'ADMIN')).toBe(false);
	});

	it.each(['USER', 'ENGINEER'] as const)('%s may delete nobody', (actor) => {
		expect(canDeleteUser(actor, 'USER')).toBe(false);
	});
});

describe('assignableRoles', () => {
	it('offers MODERATOR only the other base role', () => {
		expect(assignableRoles('MODERATOR', 'USER')).toEqual(['ENGINEER']);
		expect(assignableRoles('MODERATOR', 'MODERATOR')).toEqual([]);
	});

	it('offers ADMIN every other non-ADMIN role', () => {
		expect(assignableRoles('ADMIN', 'USER')).toEqual(['ENGINEER', 'MODERATOR']);
		expect(assignableRoles('ADMIN', 'ADMIN')).toEqual([]);
	});
});

describe('canEditUser', () => {
	it.each([
		['MODERATOR', 'USER', true],
		['MODERATOR', 'ENGINEER', true],
		['MODERATOR', 'MODERATOR', false],
		['MODERATOR', 'ADMIN', false],
		['ADMIN', 'USER', true],
		['ADMIN', 'ENGINEER', true],
		['ADMIN', 'MODERATOR', true],
		['ADMIN', 'ADMIN', false],
		['ENGINEER', 'USER', false],
		['USER', 'USER', false]
	] as const)('%s editing %s: %s', (actor, target, expected) => {
		expect(canEditUser(actor, target)).toBe(expected);
	});
});

describe('permissionsOverview', () => {
	it('lists the user-management rows with the roles from the rules', () => {
		const rows = permissionsOverview();
		const find = (text: string) => rows.find((row) => row.description.includes(text));
		expect(find('Open the Users page')?.roles).toEqual(['MODERATOR', 'ADMIN']);
		expect(find('Switch users')?.roles).toEqual(['MODERATOR', 'ADMIN']);
		expect(find('MODERATOR role')?.roles).toEqual(['ADMIN']);
	});

	it('orders rows from basic to advanced and starts with admin read access for every role', () => {
		const descriptions = permissionsOverview().map((row) => row.description);
		expect(permissionsOverview()[0].roles).toEqual(['USER', 'ENGINEER', 'MODERATOR', 'ADMIN']);
		const order = [
			'Open the admin area',
			'Create, edit and delete operators',
			'translation check',
			'Create, edit and delete part groups',
			'Create, edit and delete labels',
			'Delete scrap records',
			'Claim part groups',
			'Lock, unlock and add or remove owners of own',
			'locked by someone else',
			'Open the Users page',
			'Switch users',
			'MODERATOR role'
		].map((text) => descriptions.findIndex((d) => d.includes(text)));
		expect(order).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
		expect(descriptions.some((d) => d.includes('/admin'))).toBe(false);
	});
});
