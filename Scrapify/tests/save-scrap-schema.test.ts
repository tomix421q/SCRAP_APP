import { describe, expect, it } from 'vitest';
import { saveScrapSchema } from '@/utils/zod';

const MAIN_CARRIER = 10;
const MIDDFIELD = 11;

const otherVariantCause = {
	groupId: MAIN_CARRIER,
	groupName: 'Main carrier',
	isRebuildGroup: true,
	selectedScrapCode: null,
	isOtherVariant: true,
	replacementPartMaterial: 'PN-1'
};
const otherComponentRow = {
	groupId: MIDDFIELD,
	groupName: 'Middfield',
	isRebuildGroup: true,
	selectedScrapCode: null,
	isOtherComponent: true,
	otherComponentCauseGroupId: MAIN_CARRIER
};

function parse(isRebuild: boolean, rows: object[]) {
	return saveScrapSchema.safeParse({
		dmc: 'ABC123',
		isRebuild: String(isRebuild),
		operator: '1',
		scrapPayload: JSON.stringify(rows)
	});
}

describe('saveScrapSchema other component cause', () => {
	it('accepts a rebuild main reason with another variant as cause', () => {
		expect(parse(true, [otherVariantCause, otherComponentRow]).success).toBe(true);
	});

	it('rejects another variant as cause in scrap', () => {
		expect(parse(false, [otherVariantCause, otherComponentRow]).success).toBe(false);
	});

	it('accepts a cause with a scrap code in both modes', () => {
		const scrapCodeCause = {
			...otherVariantCause,
			selectedScrapCode: 'R10',
			isOtherVariant: false
		};
		expect(parse(true, [scrapCodeCause, otherComponentRow]).success).toBe(true);
		expect(parse(false, [scrapCodeCause, otherComponentRow]).success).toBe(true);
	});

	it('rejects a rebuild cause without a scrap code or another variant', () => {
		const emptyCause = {
			...otherVariantCause,
			isOtherVariant: false,
			replacementPartMaterial: null
		};
		const secondRow = { ...otherVariantCause, groupId: 12, groupName: 'Beltline' };
		expect(parse(true, [emptyCause, otherComponentRow, secondRow]).success).toBe(false);
	});
});
