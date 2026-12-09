import {
	CUN_DEFECT_KEYS,
	defectGroupOf,
	findCunPart,
	type CunDefectGroupKey,
	type CunDefectKey,
	type CunPart,
	type CunSection
} from '@/cun/catalog';
import { cunDefectId, type CunDefectInput } from '@/cun/saveSchema';
import { groupDetails } from '@/cun/groupDetails';
import { extractPartNumber } from '@/utils/partLookup';

export type CunStep = 'idle' | 'cavity' | 'section' | 'group' | 'detail' | 'summary';

export type CunCavity = 1 | 2;

/** State of one CUN NOK part being recorded: scan, cavity and the defects added so far. */
export class CunNokDraft {
	/** Changes with every started part, so a late save response can tell it belongs to an older one. */
	id = $state(0);
	/** Card ID of the operator who scanned the part; another operator does not see or save it. */
	operator = $state('');
	step = $state<CunStep>('idle');
	scan = $state('');
	part = $state<CunPart | null>(null);
	cavity = $state<CunCavity | null>(null);
	defects = $state<CunDefectInput[]>([]);
	/** Section of the defect being added (set from the Section step on). */
	section = $state<CunSection | null>(null);
	/** Group of the defect being added while its detail is chosen. */
	group = $state<CunDefectGroupKey | null>(null);

	defectsJson = $derived(JSON.stringify(this.defects));

	/**
	 * Starts a new part from a scanned label; a part in progress is discarded without saving.
	 * An unknown part number returns `false` and leaves the current state untouched.
	 */
	start(scan: string, operator: string): boolean {
		const part = findCunPart(extractPartNumber(scan));
		if (!part) return false;
		this.reset();
		this.id += 1;
		this.operator = operator;
		this.scan = scan;
		this.part = part;
		this.step = 'cavity';
		return true;
	}

	reset() {
		this.step = 'idle';
		this.operator = '';
		this.scan = '';
		this.part = null;
		this.cavity = null;
		this.defects = [];
		this.section = null;
		this.group = null;
	}

	selectCavity(cavity: CunCavity) {
		if (this.step !== 'cavity') return;
		this.cavity = cavity;
		this.step = 'section';
	}

	selectSection(section: CunSection) {
		if (this.step !== 'section') return;
		this.section = section;
		this.step = 'group';
	}

	/** A group without details adds the defect right away; otherwise the detail step follows. */
	selectGroup(group: CunDefectGroupKey) {
		if (this.step !== 'group') return;
		if (groupDetails(group).length > 0) {
			this.group = group;
			this.step = 'detail';
			return;
		}
		// A group without details has its own key (`CunDefectKey` equals the group key).
		this.addDefect(group as CunDefectKey);
	}

	selectDetail(key: CunDefectKey) {
		if (this.step !== 'detail' || !this.group) return;
		if (defectGroupOf(key) !== this.group) return;
		this.addDefect(key);
	}

	/** Whether this defect is already on the part in the section being edited. */
	isAdded(key: CunDefectKey): boolean {
		const section = this.section;
		if (!section) return false;
		const id = cunDefectId({ section, defectKey: key });
		return this.defects.some((defect) => cunDefectId(defect) === id);
	}

	/** Every defect of the group is already added in the section being edited. */
	isGroupExhausted(group: CunDefectGroupKey): boolean {
		return CUN_DEFECT_KEYS.filter((key) => defectGroupOf(key) === group).every((key) =>
			this.isAdded(key)
		);
	}

	/** Back to the Section step for another defect; the cavity stays. */
	nextDefect() {
		if (this.step !== 'summary') return;
		this.section = null;
		this.group = null;
		this.step = 'section';
	}

	removeDefect(index: number) {
		this.defects = this.defects.filter((_, i) => i !== index);
		if (this.step === 'summary' && this.defects.length === 0) this.nextDefect();
	}

	/** One step back; from the Cavity step the whole part is dropped. */
	back() {
		switch (this.step) {
			case 'cavity':
				this.reset();
				break;
			case 'section':
				if (this.defects.length > 0) {
					this.step = 'summary';
				} else {
					this.cavity = null;
					this.step = 'cavity';
				}
				break;
			case 'group':
				this.section = null;
				this.step = 'section';
				break;
			case 'detail':
				this.group = null;
				this.step = 'group';
				break;
		}
	}

	private addDefect(key: CunDefectKey) {
		const section = this.section;
		if (!section || this.isAdded(key)) return;
		this.defects.push({ section, defectKey: key });
		this.section = null;
		this.group = null;
		this.step = 'summary';
	}
}
