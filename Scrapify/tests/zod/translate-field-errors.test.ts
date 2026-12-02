import { describe, expect, it } from 'vitest';
import type z from 'zod';
import { saveQuantityScrapSchema, saveScrapSchema, translateFieldErrors } from '$lib/utils/zod';

function failedFieldErrors(
	schema: z.ZodType,
	data: object
): Record<string, string[] | undefined> {
	const result = schema.safeParse(data);
	if (result.success) throw new Error('expected validation to fail');
	return result.error.flatten((issue) => issue.message).fieldErrors as Record<
		string,
		string[] | undefined
	>;
}

describe('translateFieldErrors', () => {
	const invalid = { dmc: '', isRebuild: 'false', operator: '1', scrapPayload: '[]' };

	it('translates a saveScrapSchema error to Slovak', () => {
		const errors = translateFieldErrors(failedFieldErrors(saveScrapSchema, invalid), 'sk');
		expect(errors.dmc).toEqual(['DMC kód je povinný.']);
	});

	it('translates a saveScrapSchema error to English', () => {
		const errors = translateFieldErrors(failedFieldErrors(saveScrapSchema, invalid), 'en');
		expect(errors.dmc).toEqual(['The DMC code is required.']);
	});

	it('translates payload errors per locale', () => {
		const raw = failedFieldErrors(saveScrapSchema, { ...invalid, dmc: 'A', scrapPayload: '{' });
		expect(translateFieldErrors(raw, 'en').scrapPayload).toEqual([
			'Invalid JSON format of the Scrap data.'
		]);
		expect(translateFieldErrors(raw, 'sk').scrapPayload).toEqual([
			'Neplatný formát JSON v dátach Scrapu.'
		]);
	});

	it('translates saveQuantityScrapSchema errors', () => {
		const raw = failedFieldErrors(saveQuantityScrapSchema, {
			dmc: 'x',
			labelGroupId: '1',
			operator: '1',
			scrapPayload: '[]'
		});
		expect(translateFieldErrors(raw, 'en').dmc).toEqual(['Select a valid Quantity scrap Label.']);
	});

	it('keeps unknown text and skips undefined entries', () => {
		expect(translateFieldErrors({ a: ['Custom text'], b: undefined }, 'en')).toEqual({
			a: ['Custom text']
		});
	});
});
