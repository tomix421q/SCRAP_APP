import { beforeEach, describe, expect, it, vi } from 'vitest';

// Prisma is fully mocked: these tests must never touch a real database.
const prismaMock = vi.hoisted(() => ({
	labelGroup: { findMany: vi.fn(), findUnique: vi.fn() },
	operator: { findUnique: vi.fn() },
	user: { findUnique: vi.fn() },
	scrapRecord: { createMany: vi.fn(), findFirst: vi.fn() }
}));

vi.mock('@/server/prisma', () => ({ default: prismaMock }));

import { actions } from '../src/routes/(Client)/scandmclabel/+page.server';
import type { Locale } from '$lib/i18n/locales';

function formRequest(action: string, fields: Record<string, string>) {
	const body = new FormData();
	for (const [key, value] of Object.entries(fields)) body.set(key, value);
	return new Request(`http://localhost/scandmclabel?/${action}`, { method: 'POST', body });
}

function run(
	action: 'scanDmc' | 'saveScrap' | 'history',
	fields: Record<string, string>,
	locale: Locale
) {
	return actions[action]({ request: formRequest(action, fields), locals: { locale } } as never);
}

beforeEach(() => {
	vi.resetAllMocks();
});

describe('scandmclabel server messages', () => {
	it('translates the unmatched scan error with the barcode parameter', async () => {
		prismaMock.labelGroup.findMany.mockResolvedValue([]);

		const sk = (await run('scanDmc', { barcode: 'XYZ999' }, 'sk')) as { data: { error: string } };
		const en = (await run('scanDmc', { barcode: 'XYZ999' }, 'en')) as { data: { error: string } };

		expect(sk.data.error).toBe('Žiadna maska nezodpovedá scanu: "XYZ999"');
		expect(en.data.error).toBe('No mask matches the scan: "XYZ999"');
	});

	it('translates the empty code validation in both languages', async () => {
		const sk = (await run('scanDmc', { barcode: ' ' }, 'sk')) as { data: { error: string } };
		const en = (await run('scanDmc', { barcode: ' ' }, 'en')) as { data: { error: string } };

		expect(sk.data.error).toBe('Kód je prázdny.');
		expect(en.data.error).toBe('The code is empty.');
	});

	it('translates the invalid operator message for history', async () => {
		const sk = (await run('history', { operator: 'abc' }, 'sk')) as {
			data: { message: string; error: string };
		};
		const en = (await run('history', { operator: 'abc' }, 'en')) as {
			data: { message: string; error: string };
		};

		expect(sk.data.message).toBe('Neplatné ID operátora.');
		expect(sk.data.error).toBe('Prihláste sa znova platnou kartou operátora.');
		expect(en.data.message).toBe('Invalid operator ID.');
		expect(en.data.error).toBe('Sign in again with a valid operator card.');
	});

	it('returns a translated validation failure title for an invalid save payload', async () => {
		const sk = (await run('saveScrap', {}, 'sk')) as { data: { message: string } };
		const en = (await run('saveScrap', {}, 'en')) as { data: { message: string } };

		expect(sk.data.message).toBe('Validácia zlyhala.');
		expect(en.data.message).toBe('Validation failed.');
	});
});
