import { describe, expect, it } from 'vitest';
import { CunNokDraft } from '../../src/routes/(Client)/cun/_components/CunNokDraft.svelte';

const KNOWN_PN = 'MY0617711-9L41';
const OPERATOR = '106374';

function startedDraft() {
	const draft = new CunNokDraft();
	draft.start(KNOWN_PN, OPERATOR);
	return draft;
}

describe('CunNokDraft scan', () => {
	it('starts a part from a known part number and asks for the cavity', () => {
		const draft = new CunNokDraft();

		expect(draft.step).toBe('idle');
		expect(draft.start(`BL;${KNOWN_PN.toLowerCase()};[S1]`, OPERATOR)).toBe(true);

		expect(draft.step).toBe('cavity');
		expect(draft.part).toEqual({ partNumber: KNOWN_PN, project: 'X540', material: 'SOFTORINO' });
		expect(draft.scan).toBe(`BL;${KNOWN_PN.toLowerCase()};[S1]`);
		expect(draft.operator).toBe(OPERATOR);
	});

	it('gives every started part a new id, also for the same label', () => {
		const draft = startedDraft();
		const firstId = draft.id;

		draft.start(KNOWN_PN, OPERATOR);
		expect(draft.id).not.toBe(firstId);

		const secondId = draft.id;
		expect(draft.start('MY0000000-0000', OPERATOR)).toBe(false);
		expect(draft.id).toBe(secondId);
	});

	it('ignores an unknown part number and keeps the work in progress', () => {
		const draft = startedDraft();
		draft.selectCavity(1);
		draft.selectSection('L');

		expect(draft.start('MY0000000-0000', OPERATOR)).toBe(false);

		expect(draft.step).toBe('group');
		expect(draft.part?.partNumber).toBe(KNOWN_PN);
	});

	it('silently discards a part in progress on a new valid scan', () => {
		const draft = startedDraft();
		draft.selectCavity(2);
		draft.selectSection('M');
		draft.selectGroup('orangeSkin');

		expect(draft.start('MY0575474-9L41', OPERATOR)).toBe(true);

		expect(draft.step).toBe('cavity');
		expect(draft.part?.project).toBe('W520');
		expect(draft.cavity).toBeNull();
		expect(draft.defects).toEqual([]);
	});
});

describe('CunNokDraft steps', () => {
	it('walks cavity, section and a group without details straight to the summary', () => {
		const draft = startedDraft();

		draft.selectCavity(2);
		expect(draft.step).toBe('section');
		draft.selectSection('M');
		expect(draft.step).toBe('group');
		draft.selectGroup('orangeSkin');

		expect(draft.step).toBe('summary');
		expect(draft.defects).toEqual([{ section: 'M', defectKey: 'orangeSkin' }]);
	});

	it('asks for a detail when the group has details', () => {
		const draft = startedDraft();
		draft.selectCavity(1);
		draft.selectSection('L');

		draft.selectGroup('bubble');
		expect(draft.step).toBe('detail');
		expect(draft.defects).toEqual([]);

		draft.selectDetail('bubble.edge');
		expect(draft.step).toBe('summary');
		expect(draft.defects).toEqual([{ section: 'L', defectKey: 'bubble.edge' }]);
	});

	it('goes one step back from every step', () => {
		const draft = startedDraft();
		draft.selectCavity(1);
		draft.selectSection('R');
		draft.selectGroup('damaged');
		expect(draft.step).toBe('detail');

		draft.back();
		expect(draft.step).toBe('group');
		draft.back();
		expect(draft.step).toBe('section');
		draft.back();
		expect(draft.step).toBe('cavity');
		expect(draft.cavity).toBeNull();
		draft.back();
		expect(draft.step).toBe('idle');
		expect(draft.part).toBeNull();
	});

	it('returns from section to the summary once a defect exists', () => {
		const draft = startedDraft();
		draft.selectCavity(1);
		draft.selectSection('L');
		draft.selectGroup('orangeSkin');
		draft.nextDefect();

		expect(draft.step).toBe('section');
		draft.back();
		expect(draft.step).toBe('summary');
	});
});

describe('CunNokDraft defects', () => {
	it('keeps the cavity for the next defect', () => {
		const draft = startedDraft();
		draft.selectCavity(2);
		draft.selectSection('L');
		draft.selectGroup('orangeSkin');

		draft.nextDefect();

		expect(draft.step).toBe('section');
		expect(draft.cavity).toBe(2);
		expect(draft.defects).toHaveLength(1);
	});

	it('removes a defect and falls back to the section step when none is left', () => {
		const draft = startedDraft();
		draft.selectCavity(1);
		draft.selectSection('L');
		draft.selectGroup('orangeSkin');
		draft.nextDefect();
		draft.selectSection('R');
		draft.selectGroup('glossySurface');

		draft.removeDefect(0);
		expect(draft.defects).toEqual([{ section: 'R', defectKey: 'glossySurface' }]);
		expect(draft.step).toBe('summary');

		draft.removeDefect(0);
		expect(draft.defects).toEqual([]);
		expect(draft.step).toBe('section');
		expect(draft.cavity).toBe(1);
	});

	it('does not add the same section and key twice', () => {
		const draft = startedDraft();
		draft.selectCavity(1);
		draft.selectSection('L');
		draft.selectGroup('orangeSkin');
		draft.nextDefect();
		draft.selectSection('L');

		expect(draft.isAdded('orangeSkin')).toBe(true);
		draft.selectGroup('orangeSkin');

		expect(draft.defects).toHaveLength(1);
		expect(draft.step).toBe('group');
	});

	it('allows the same key in another section and marks an exhausted group', () => {
		const draft = startedDraft();
		draft.selectCavity(1);
		draft.selectSection('L');
		draft.selectGroup('pressmark');
		draft.selectDetail('pressmark.surfaceA');
		draft.nextDefect();
		draft.selectSection('L');
		draft.selectGroup('pressmark');
		draft.selectDetail('pressmark.vertical');
		draft.nextDefect();

		draft.selectSection('L');
		expect(draft.isGroupExhausted('pressmark')).toBe(true);
		expect(draft.isGroupExhausted('bubble')).toBe(false);

		draft.back();
		draft.selectSection('R');
		expect(draft.isGroupExhausted('pressmark')).toBe(false);
	});

	it('serializes defects for the form', () => {
		const draft = startedDraft();
		draft.selectCavity(1);
		draft.selectSection('M');
		draft.selectGroup('orangeSkin');

		expect(JSON.parse(draft.defectsJson)).toEqual([{ section: 'M', defectKey: 'orangeSkin' }]);
	});

	it('resets to idle', () => {
		const draft = startedDraft();
		draft.selectCavity(1);
		draft.selectSection('M');
		draft.selectGroup('orangeSkin');

		draft.reset();

		expect(draft.step).toBe('idle');
		expect(draft.part).toBeNull();
		expect(draft.defects).toEqual([]);
		expect(draft.scan).toBe('');
		expect(draft.operator).toBe('');
	});
});
