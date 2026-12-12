import { defineGuideSection } from './guideLocale';

/** Chapter `#mask`: the DMC mask rules and the animated examples. */
export const guideMask = defineGuideSection(
	{
		intro: 'Maska je vzor. Scrapify porovná každý naskenovaný DMC s maskami labelov.',
		maskLabel: 'Maska',
		rulesLabel: 'Pravidlá masky',
		exampleLabel: 'Príklad',
		rule1: 'Celý DMC sa musí zhodovať s maskou. Na veľkosti písmen nezáleží.',
		rule2: 'Jedno a viac písmen alebo číslic. Nikdy pomlčka ani medzera. ** je to isté ako *.',
		rule3: 'Kdekoľvek v maske: DMC musí obsahovať FR, FL, RR alebo RL.',
		rule4: 'Nie je maska. Quantity scrap label: operator ho vyberie tlačidlom Quantity scrap.',
		resultOk: '✓ Zhoda: použije sa tento label',
		resultFail: '✗ Bez zhody: sken sa odmietne',
		noteSame: 'rovnaký text',
		noteStar: '1+ písmen alebo číslic',
		noteSideFound: 'strana nájdená',
		noteSideMissing: 'chýba FR, FL, RR aj RL',
		noteDash: '* nezastúpi pomlčku',
		notePrefix: 'iná predpona',
		noteLonger: 'DMC je dlhší než maska'
	},
	{
		intro: 'A mask is a pattern. Scrapify compares every scanned DMC with the masks of the labels.',
		maskLabel: 'Mask',
		rulesLabel: 'Mask rules',
		exampleLabel: 'Example',
		rule1: 'The whole DMC must match the mask. Letter case does not matter.',
		rule2: 'One or more letters or digits. Never a dash or a space. ** is the same as *.',
		rule3: 'Anywhere in the mask: the DMC must contain FR, FL, RR or RL.',
		rule4:
			'Not a mask. A quantity scrap label: the operator picks it with the Quantity scrap button.',
		resultOk: '✓ Match: this label is used',
		resultFail: '✗ No match: the scan is refused',
		noteSame: 'same text',
		noteStar: '1+ letters or digits',
		noteSideFound: 'side found',
		noteSideMissing: 'no FR, FL, RR or RL',
		noteDash: '* never covers a dash',
		notePrefix: 'different prefix',
		noteLonger: 'the DMC is longer than the mask'
	}
);
