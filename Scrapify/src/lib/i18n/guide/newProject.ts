import { defineGuideSection } from './guideLocale';

/** Chapter `#new-project`: the three steps of setting up a new project. */
export const guideNewProject = defineGuideSection(
	{
		intro: 'Chýbajú part numbers alebo scrap codes v External IT DB? Najprv sa obráť na IT.',
		step1Title: 'Part groups',
		step1Text: 'Vytvor part groups. Part numbers a scrap codes vyber z External IT DB.',
		step1Ref: 'Kapitola 4 · Vytvorenie part group',
		step1Link: 'Otvoriť Part groups',
		step2Title: 'Labels',
		step2Text: 'Vytvor label s maskou DMC a pridaj mu part groups.',
		step2Ref: 'Kapitola 3 · Vysvetlenie masky DMC',
		step2Link: 'Otvoriť Label multi part',
		step3Title: 'Operators',
		step3Text:
			'Priraď operatorov k projektu: v Edit operator › Permissions vyber jeho labely. Bez obmedzenia smú skenovať všetky labely.',
		step3Link: 'Otvoriť Register operator'
	},
	{
		intro: 'Part numbers or scrap codes missing in the External IT DB? Ask IT first.',
		step1Title: 'Part groups',
		step1Text:
			'Create part groups. Pick their part numbers and scrap codes from the External IT DB.',
		step1Ref: 'Chapter 4 · Creating a part group',
		step1Link: 'Open Part groups',
		step2Title: 'Labels',
		step2Text: 'Create a label with a DMC mask and add its part groups.',
		step2Ref: 'Chapter 3 · DMC mask explained',
		step2Link: 'Open Label multi part',
		step3Title: 'Operators',
		step3Text:
			'Assign operators to the project: in Edit operator › Permissions select its labels. Without a limit they may scan all labels.',
		step3Link: 'Open Register operator'
	}
);
