import { describe, expect, it } from 'vitest';
import {
	canClaim,
	canEditItem,
	canLock,
	canUnlock,
	isEffectivelyLocked
} from '$lib/utils/adminAccess';

const owner = { role: 'ENGINEER', userId: 'me' } as const;
const other = { role: 'ENGINEER', userId: 'other' } as const;
const moderator = { role: 'MODERATOR', userId: 'mod' } as const;
const admin = { role: 'ADMIN', userId: 'adm' } as const;
const free = { ownerId: null, isLocked: false };
const owned = { ownerId: 'me', isLocked: false };
const locked = { ownerId: 'me', isLocked: true };
const lockedWithoutOwner = { ownerId: null, isLocked: true };

describe('canEditItem', () => {
	it('lets anyone edit an unlocked item', () => {
		expect(canEditItem(other, owned)).toBe(true);
		expect(canEditItem(other, free)).toBe(true);
	});

	it('treats a lock without an owner as unlocked', () => {
		expect(isEffectivelyLocked(lockedWithoutOwner)).toBe(false);
		expect(canEditItem(other, lockedWithoutOwner)).toBe(true);
	});

	it('lets only the owner, MODERATOR and ADMIN edit a locked item', () => {
		expect(canEditItem(owner, locked)).toBe(true);
		expect(canEditItem(moderator, locked)).toBe(true);
		expect(canEditItem(admin, locked)).toBe(true);
		expect(canEditItem(other, locked)).toBe(false);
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
	});
});

describe('canLock', () => {
	it('lets only the owner lock an unlocked item', () => {
		expect(canLock(owner, owned)).toBe(true);
		expect(canLock(owner, locked)).toBe(false);
		expect(canLock(other, owned)).toBe(false);
		expect(canLock(moderator, owned)).toBe(false);
		expect(canLock(owner, free)).toBe(false);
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
	it('lets the owner, MODERATOR and ADMIN unlock a locked item', () => {
		expect(canUnlock(owner, locked)).toBe(true);
		expect(canUnlock(moderator, locked)).toBe(true);
		expect(canUnlock(admin, locked)).toBe(true);
	});

	it('refuses a foreign ENGINEER and an item that is not locked', () => {
		expect(canUnlock(other, locked)).toBe(false);
		expect(canUnlock(owner, owned)).toBe(false);
		expect(canUnlock(moderator, lockedWithoutOwner)).toBe(false);
	});
});
