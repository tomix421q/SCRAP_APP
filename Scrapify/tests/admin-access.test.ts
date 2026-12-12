import { describe, expect, it } from 'vitest';
import {
	ADMIN_ACTIONS,
	adminActionRoles,
	adminPanelHref,
	resolveAdminRedirect,
	type AdminAction
} from '../src/lib/utils/adminAccess';

describe('resolveAdminRedirect', () => {
	it.each(['USER', 'ENGINEER', 'MODERATOR', 'ADMIN'])(
		'%s may open every admin route except users',
		(role) => {
			expect(resolveAdminRedirect(role, '/admin')).toBeNull();
			expect(resolveAdminRedirect(role, '/admin/partgroups')).toBeNull();
			expect(resolveAdminRedirect(role, '/admin/label-part')).toBeNull();
			expect(resolveAdminRedirect(role, '/admin/operatorregister')).toBeNull();
			expect(resolveAdminRedirect(role, '/admin/newpart')).toBeNull();
			expect(resolveAdminRedirect(role, '/admin/newscrapcode')).toBeNull();
		}
	);

	it.each(['USER', 'ENGINEER', 'MODERATOR', 'ADMIN'])('%s may open the guide', (role) => {
		expect(resolveAdminRedirect(role, '/admin/guide')).toBeNull();
		expect(resolveAdminRedirect(role, '/admin/guide/')).toBeNull();
	});

	it.each(['UNKNOWN', null])('%s on the guide goes home', (role) => {
		expect(resolveAdminRedirect(role, '/admin/guide')).toBe('/');
	});

	it.each(['MODERATOR', 'ADMIN'])('%s may open /admin/users', (role) => {
		expect(resolveAdminRedirect(role, '/admin/users')).toBeNull();
		expect(resolveAdminRedirect(role, '/admin/users/')).toBeNull();
	});

	it.each(['USER', 'ENGINEER'])('%s on /admin/users goes home', (role) => {
		expect(resolveAdminRedirect(role, '/admin/users')).toBe('/');
		expect(resolveAdminRedirect(role, '/admin/users/')).toBe('/');
	});

	it('does not treat a lookalike path as /admin/users', () => {
		expect(resolveAdminRedirect('USER', '/admin/users-old')).toBeNull();
	});

	it.each(['UNKNOWN', null])('%s goes home', (role) => {
		expect(resolveAdminRedirect(role, '/admin')).toBe('/');
		expect(resolveAdminRedirect(role, '/admin/operatorregister')).toBe('/');
	});
});

describe('adminPanelHref', () => {
	it.each(['USER', 'ENGINEER', 'MODERATOR', 'ADMIN'])('%s gets the admin panel', (role) => {
		expect(adminPanelHref(role)).toBe('/admin');
	});

	it.each(['UNKNOWN', null])('%s gets no link', (role) => {
		expect(adminPanelHref(role)).toBeNull();
	});
});

describe('admin action permissions', () => {
	const ALL = ['USER', 'ENGINEER', 'MODERATOR', 'ADMIN'];
	const ENGINEER_UP = ['ENGINEER', 'MODERATOR', 'ADMIN'];

	const expected: Record<AdminAction, string[]> = {
		manageOperators: ALL,
		checkScrapCodeTranslations: ALL,
		managePartGroups: ENGINEER_UP,
		manageLabels: ENGINEER_UP,
		deleteScrapRecords: ENGINEER_UP,
		manageUsers: ['MODERATOR', 'ADMIN']
	};

	it.each(Object.entries(expected))('%s is allowed for the spec roles', (action, roles) => {
		expect([...adminActionRoles(action as AdminAction)]).toEqual(roles);
	});

	it('defines exactly the expected actions', () => {
		expect(Object.keys(ADMIN_ACTIONS).sort()).toEqual(Object.keys(expected).sort());
	});

	it('gives every action a human-readable description', () => {
		for (const { description } of Object.values(ADMIN_ACTIONS)) {
			expect(description.length).toBeGreaterThan(5);
		}
	});
});
