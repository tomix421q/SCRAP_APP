import { describe, expect, it } from 'vitest';
import {
	canBeOwner,
	canClaim,
	canEditItem,
	canLock,
	canManageOwners,
	canUnlock,
	isEffectivelyLocked
} from '$lib/utils/adminAccess';

const owner = { role: 'ENGINEER', userId: 'me' } as const;
const coOwner = { role: 'ENGINEER', userId: 'co' } as const;
const other = { role: 'ENGINEER', userId: 'other' } as const;
const moderator = { role: 'MODERATOR', userId: 'mod' } as const;
const admin = { role: 'ADMIN', userId: 'adm' } as const;

const owners = (...userIds: string[]) => userIds.map((userId) => ({ userId }));
const free = { owners: owners(), isLocked: false };
const owned = { owners: owners('me'), isLocked: false };
const locked = { owners: owners('me'), isLocked: true };
const sharedLocked = { owners: owners('me', 'co'), isLocked: true };
const sharedOwned = { owners: owners('me', 'co'), isLocked: false };
const lockedWithoutOwner = { owners: owners(), isLocked: true };

describe('canEditItem', () => {
	it('lets anyone edit an unlocked item', () => {
		expect(canEditItem(other, owned)).toBe(true);
		expect(canEditItem(other, free)).toBe(true);
	});

	it('treats a lock without an owner as unlocked', () => {
		expect(isEffectivelyLocked(lockedWithoutOwner)).toBe(false);
		expect(canEditItem(other, lockedWithoutOwner)).toBe(true);
	});

	it('lets only an owner, MODERATOR and ADMIN edit a locked item', () => {
		expect(canEditItem(owner, locked)).toBe(true);
		expect(canEditItem(moderator, locked)).toBe(true);
		expect(canEditItem(admin, locked)).toBe(true);
		expect(canEditItem(other, locked)).toBe(false);
	});

	it('lets every one of several owners edit a locked item', () => {
		expect(canEditItem(owner, sharedLocked)).toBe(true);
		expect(canEditItem(coOwner, sharedLocked)).toBe(true);
		expect(canEditItem(other, sharedLocked)).toBe(false);
	});
});

describe('canClaim', () => {
	it('lets ENGINEER and up claim an item without an owner', () => {
		expect(canClaim(other, free)).toBe(true);
		expect(canClaim(moderator, free)).toBe(true);
		expect(canClaim(other, lockedWithoutOwner)).toBe(true);
	});

	it('refuses USER and items that already have an owner', () => {
		expect(canClaim({ role: 'USER', userId: 'u' }, free)).toBe(false);
		expect(canClaim(other, owned)).toBe(false);
		expect(canClaim(other, sharedOwned)).toBe(false);
	});
});

describe('canLock', () => {
	it('lets only an owner lock an unlocked item', () => {
		expect(canLock(owner, owned)).toBe(true);
		expect(canLock(owner, locked)).toBe(false);
		expect(canLock(other, owned)).toBe(false);
		expect(canLock(moderator, owned)).toBe(false);
		expect(canLock(owner, free)).toBe(false);
	});

	it('lets any of several owners lock', () => {
		expect(canLock(coOwner, sharedOwned)).toBe(true);
	});
});

describe('role requirement for lock and unlock', () => {
	it('refuses USER even as owner of a locked or unlocked item', () => {
		const user = { role: 'USER', userId: 'me' } as const;
		expect(canLock(user, owned)).toBe(false);
		expect(canUnlock(user, locked)).toBe(false);
	});
});

describe('canUnlock', () => {
	it('lets an owner, MODERATOR and ADMIN unlock a locked item', () => {
		expect(canUnlock(owner, locked)).toBe(true);
		expect(canUnlock(moderator, locked)).toBe(true);
		expect(canUnlock(admin, locked)).toBe(true);
	});

	it('lets a co-owner unlock a lock set by another owner', () => {
		expect(canUnlock(coOwner, sharedLocked)).toBe(true);
	});

	it('refuses a foreign ENGINEER and an item that is not locked', () => {
		expect(canUnlock(other, locked)).toBe(false);
		expect(canUnlock(owner, owned)).toBe(false);
		expect(canUnlock(moderator, lockedWithoutOwner)).toBe(false);
	});
});

describe('canManageOwners', () => {
	it('lets every owner add and remove owners, locked or not', () => {
		expect(canManageOwners(owner, owned)).toBe(true);
		expect(canManageOwners(coOwner, sharedLocked)).toBe(true);
	});

	it('lets MODERATOR and ADMIN manage the owners of any item', () => {
		expect(canManageOwners(moderator, locked)).toBe(true);
		expect(canManageOwners(admin, free)).toBe(true);
	});

	it('refuses an ENGINEER who is not an owner, even of an unowned item', () => {
		expect(canManageOwners(other, owned)).toBe(false);
		expect(canManageOwners(other, free)).toBe(false);
	});

	it('refuses USER even when listed as owner', () => {
		expect(canManageOwners({ role: 'USER', userId: 'me' }, owned)).toBe(false);
	});
});

describe('canBeOwner', () => {
	it.each([
		['USER', false],
		['ENGINEER', true],
		['MODERATOR', true],
		['ADMIN', true]
	] as const)('%s -> %s', (role, expected) => {
		expect(canBeOwner(role)).toBe(expected);
	});
});
