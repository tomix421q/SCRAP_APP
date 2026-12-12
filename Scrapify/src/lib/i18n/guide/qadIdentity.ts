import { defineGuideSection } from './guideLocale';

/** Chapter `#qad-identity`. Glossary terms (QAD identity, DMC, WSW) stay English in both languages. */
export const guideQadIdentity = defineGuideSection(
	{
		intro: 'Spáruje objednávku (DMC) so správnym dielom v databáze WSW.',
		order: 'objednávka',
		key: 'nastavená v part group',
		part: 'správny diel',
		diagramLabel: 'DMC, QAD identity a správny diel v databáze WSW',
		rule1Title: 'Bez QAD identity',
		rule1Text: 'Part group sa zobrazí iba pre quantity scrap, nikdy v scrap ani rebuild móde.',
		rule2Title: 'Cross-project part number',
		rule2Text: 'Part group s ním nemá QAD identity, preto je iba pre quantity scrap.',
		rule3Title: 'Chýba hodnota?',
		rule3Text: 'Zoznam QAD identities vedie správca aplikácie. Požiadaj ho o doplnenie.'
	},
	{
		intro: 'Pairs the order (DMC) with the right part in the WSW database.',
		order: 'order',
		key: 'set in the part group',
		part: 'right part',
		diagramLabel: 'DMC, QAD identity and the right part in the WSW database',
		rule1Title: 'No QAD identity',
		rule1Text: 'The part group shows only for quantity scrap, never in scrap or rebuild mode.',
		rule2Title: 'Cross-project part number',
		rule2Text: 'A part group with one has no QAD identity, so it is for quantity scrap only.',
		rule3Title: 'Value missing?',
		rule3Text: 'The list of QAD identities is kept by the app administrator. Ask them to add it.'
	}
);
