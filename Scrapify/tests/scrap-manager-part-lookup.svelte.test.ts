import { describe, expect, it } from 'vitest';
import {
	ScrapManager,
	type ScanInitPayload
} from '../src/routes/(Client)/scandmclabel/_components/ScrapManager.svelte';

const MIDDFIELD = 1;
const BELTLINE = 2;
const ARMREST = 3;

const materialsOf: Record<number, string[]> = {
	[MIDDFIELD]: ['MY0649539-9K21', 'MY0649540-9K21'],
	[BELTLINE]: ['MY0700001-AA'],
	[ARMREST]: ['MY0800001-BB']
};

function groupFixture(id: number) {
	return {
		id,
		name: `Group ${id}`,
		interfaceName: `Group ${id}`,
		isRebuild: false,
		qadIdentity: null,
		materials: materialsOf[id].map((material, i) => ({
			id: id * 100 + i,
			partGroupId: id,
			material,
			description: null
		})),
		scrapCodes: [
			{
				id: id * 10,
				partGroupId: id,
				code: `R${id}`,
				description: 'Reason',
				isOtherComponent: false
			}
		]
	};
}

function qntManager() {
	const manager = new ScrapManager();
	manager.init(
		{
			label: 'QNT-SCRAP-X',
			match: {
				id: 1,
				code: 'QNT-SCRAP-X',
				groups: [MIDDFIELD, BELTLINE, ARMREST].map(groupFixture)
			}
		} as unknown as ScanInitPayload,
		'QNT-SCRAP-X'
	);
	manager.setMode('qntScrap');
	return manager;
}

const rowOf = (m: ScrapManager, id: number) => m.scrapPayload.find((r) => r.groupId === id)!;
const shownIds = (m: ScrapManager) => m.displayedQntRows.map((r) => r.groupId);

describe('quantity scrap part lookup', () => {
	it('shows every card without an active lookup', () => {
		expect(shownIds(qntManager())).toEqual([MIDDFIELD, BELTLINE, ARMREST]);
	});

	it('selects the scanned part number and shows only the matching card', () => {
		const m = qntManager();
		m.lookupPart('BL;MY0649539-9K21;[S22165786]');

		expect(shownIds(m)).toEqual([MIDDFIELD]);
		expect(rowOf(m, MIDDFIELD).replacementPartMaterial).toBe('MY0649539-9K21');
		expect(m.partLookupNotFound).toBe(false);
	});

	it('matches case-insensitively and selects the part number as stored', () => {
		const m = qntManager();
		m.lookupPart('my0700001-aa');

		expect(rowOf(m, BELTLINE).replacementPartMaterial).toBe('MY0700001-AA');
	});

	it('keeps started cards visible after scanning another part', () => {
		const m = qntManager();
		m.setReplacementPart(ARMREST, 'MY0800001-BB');
		m.lookupPart('MY0700001-AA');

		expect(shownIds(m)).toEqual([BELTLINE, ARMREST]);
	});

	it('keeps quantity and scrap code when the same part number is scanned', () => {
		const m = qntManager();
		m.lookupPart('MY0649539-9K21');
		rowOf(m, MIDDFIELD).quantity = 5;
		m.selectScrap(MIDDFIELD, `R${MIDDFIELD}`);
		m.lookupPart('MY0649539-9K21');

		expect(rowOf(m, MIDDFIELD)).toMatchObject({ quantity: 5, selectedScrapCode: `R${MIDDFIELD}` });
	});

	it('keeps values when the card has no part number yet', () => {
		const m = qntManager();
		rowOf(m, MIDDFIELD).quantity = 5;
		m.selectScrap(MIDDFIELD, `R${MIDDFIELD}`);
		m.lookupPart('MY0649539-9K21');

		expect(rowOf(m, MIDDFIELD)).toMatchObject({ quantity: 5, selectedScrapCode: `R${MIDDFIELD}` });
	});

	it('overwrites a different part number, zeroes the quantity and clears the scrap code', () => {
		const m = qntManager();
		m.lookupPart('MY0649539-9K21');
		rowOf(m, MIDDFIELD).quantity = 5;
		m.selectScrap(MIDDFIELD, `R${MIDDFIELD}`);
		expect(m.isQntRowComplete(rowOf(m, MIDDFIELD))).toBe(true);

		m.lookupPart('MY0649540-9K21');

		expect(rowOf(m, MIDDFIELD)).toMatchObject({
			replacementPartMaterial: 'MY0649540-9K21',
			quantity: 0,
			selectedScrapCode: null
		});
		expect(m.isQntRowComplete(rowOf(m, MIDDFIELD))).toBe(false);
	});

	it('reports an unknown part number and shows only started cards', () => {
		const m = qntManager();
		m.setReplacementPart(ARMREST, 'MY0800001-BB');
		m.lookupPart('UNKNOWN-1');

		expect(m.partLookupNotFound).toBe(true);
		expect(shownIds(m)).toEqual([ARMREST]);
	});

	it('clearPartLookup shows all cards again and keeps values', () => {
		const m = qntManager();
		m.lookupPart('MY0649539-9K21');
		rowOf(m, MIDDFIELD).quantity = 3;
		m.clearPartLookup();

		expect(shownIds(m)).toEqual([MIDDFIELD, BELTLINE, ARMREST]);
		expect(m.partLookupNotFound).toBe(false);
		expect(rowOf(m, MIDDFIELD)).toMatchObject({
			quantity: 3,
			replacementPartMaterial: 'MY0649539-9K21'
		});
	});

	it('an empty scan clears the lookup', () => {
		const m = qntManager();
		m.lookupPart('UNKNOWN-1');
		m.lookupPart('  ');

		expect(m.partLookupNotFound).toBe(false);
		expect(shownIds(m)).toHaveLength(3);
	});

	it('saves complete rows even when their cards are hidden by the lookup', () => {
		const m = qntManager();
		m.lookupPart('MY0649539-9K21');
		rowOf(m, MIDDFIELD).quantity = 2;
		m.selectScrap(MIDDFIELD, `R${MIDDFIELD}`);
		m.lookupPart('MY0700001-AA'); // middfield is complete, so it stays shown and saved

		expect(m.relevantPayload.map((r) => r.groupId)).toEqual([MIDDFIELD]);
		expect(shownIds(m)).toContain(MIDDFIELD);
	});

	it('reset and a new scan clear the part lookup', () => {
		const m = qntManager();
		m.lookupPart('UNKNOWN-1');
		m.reset();
		expect(m.partLookupGroupIds).toBeNull();
		expect(m.partLookupNotFound).toBe(false);

		const m2 = qntManager();
		m2.lookupPart('MY0649539-9K21');
		m2.setMode('qntScrap');
		expect(m2.partLookupGroupIds).toBeNull();
	});
});
