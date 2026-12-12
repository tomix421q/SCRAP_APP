import { defineGuideSection } from './guideLocale';

/**
 * Chapter `#part-group-settings`: creating a part group.
 * Setting and field names of the Part groups form (Group name, Hide in scrap mode, ...) stay English in both languages.
 */
export const guidePartGroupSettings = defineGuideSection(
	{
		intro:
			'Part group je jeden komponent výrobku v projekte, napr. Armrest. Formulárom Create new component group určíš, z ktorých part numbers sa skladá, aké chyby (scrap codes) sa na ňom dajú zapísať, ako sa správa v rebuild a scrap móde a ku ktorému dielu v QAD patrí.',
		formChip: 'Formulár, pole po poli',
		formAlt1: 'Formulár Create new component group, horná časť',
		formAlt2: 'Formulár Create new component group, spodná časť',
		field1:
			'Vyber projekt. Vedľa vidíš, koľko part numbers a scrap codes má preň External IT DB. Zoznamy nižšie potom ukazujú iba tento projekt.',
		field2:
			'Part numbers, z ktorých sa tento komponent skladá. + Add more parts pre varianty. Cross-project part number: diel z iného projektu (potom je group iba pre quantity scrap, kapitola 5).',
		field3:
			'Chyby, ktoré smie operator na tomto komponente zapísať. + Add more scrap codes pre ďalšie. Is other component? označí Other component scrap code: kód, ktorý dostanú ostatné part groups, keď je táto part group ich príčinou.',
		field4:
			'Group name je podrobný názov pre inžinierov. Interface name je krátky názov, ktorý vidí operator na obrazovke.',
		field5:
			'Ako sa group správa v ktorom móde. Každé zaškrtnutie je nižšie s príkladom. Invisible zároveň zaškrtne a zamkne Cannot be reason a Hide in scrap mode.',
		field6: 'Nepovinná fotka komponentu, aby sa dal ľahko spoznať.',
		field7:
			'Spáruje group so správnym dielom v databáze WSW. Bez nej sa group zobrazí iba v quantity scrap (kapitola 5). Potom stlač Create group.',
		optionsTitle: 'Možnosti pre rebuild a scrap mód',
		optionsText: 'Čo uvidí operator pri jednotlivých zaškrtnutiach (pole 5).',
		foot: 'Rebuild group: part group sa zúčastňuje rebuildu, môže byť main reason a pri rebuilde sa zapíše ako other component. V scrap móde ju neskrýva, to robí Hide in scrap mode.',
		chipAdminForm: 'Formulár v admine',
		chipOperatorScreen: 'Obrazovka operatora',
		chipSaved: 'Uložené',
		chipSavedPayload: 'Uložený payload',
		chipPicksMainReason: 'Operator volí main reason',
		nameText: 'Operator vidí iba Interface name.',
		scrapText: 'Skrytá v scrap móde. Rebuild a quantity scrap sa nemenia.',
		sideText: 'Skrytá v rebuilde, iba keď má DMC práve túto jednu stranu.',
		sideTextExtra: 'DMC bez strany alebo s viacerými stranami nič neskrýva.',
		reasonText: 'Nedá sa zvoliť ako main reason, ale zapíše sa ako other component.',
		tagNotReason: 'nie je príčina',
		invisibleText:
			'Operator ju nevidí, no každý rebuild s main reason ju zapíše ako other component.',
		ocCodeText:
			'Keď je táto part group príčinou, ostatné part groups dostanú tento kód. Každá rebuild part group, ktorá môže byť main reason, ho musí mať.'
	},
	{
		intro:
			'A part group is one component of the product in a project, e.g. Armrest. With the Create new component group form you decide which part numbers it is made of, which defects (scrap codes) can be recorded on it, how it behaves in rebuild and scrap mode, and which QAD part it belongs to.',
		formChip: 'The form, field by field',
		formAlt1: 'Create new component group form, top part',
		formAlt2: 'Create new component group form, bottom part',
		field1:
			'Pick the project. Next to it you see how many part numbers and scrap codes the External IT DB has for it. The lists below show only this project.',
		field2:
			'The part numbers this component is made of. + Add more parts for variants. Cross-project part number: a part from another project (then the group is for quantity scrap only, chapter 5).',
		field3:
			'The defects the operator may record on this component. + Add more scrap codes for more. Is other component? marks the Other component scrap code: the code the other part groups get when this part group is their cause.',
		field4:
			'Group name is the detailed name for engineers. Interface name is the short name the operator sees on the screen.',
		field5:
			'How the group behaves in each mode. Each checkbox is shown below with an example. Invisible also ticks and locks Cannot be reason and Hide in scrap mode.',
		field6: 'Optional picture of the component, so it is easy to recognise.',
		field7:
			'Pairs the group with the right part in the WSW database. Without it the group shows only in quantity scrap (chapter 5). Then press Create group.',
		optionsTitle: 'Rebuild and scrap mode options',
		optionsText: 'What the operator sees with each checkbox (field 5).',
		foot: 'Rebuild group: the part group takes part in rebuild, can be the main reason and is saved as other component in a rebuild. It does not hide the part group in scrap mode; Hide in scrap mode does that.',
		chipAdminForm: 'Admin form',
		chipOperatorScreen: 'Operator screen',
		chipSaved: 'Saved',
		chipSavedPayload: 'Saved payload',
		chipPicksMainReason: 'Operator picks main reason',
		nameText: 'The operator sees only the Interface name.',
		scrapText: 'Hidden in scrap mode. Rebuild and quantity scrap stay the same.',
		sideText: 'Hidden in rebuild only when the DMC has exactly that one side.',
		sideTextExtra: 'A DMC with no side or with several sides hides nothing.',
		reasonText: 'Cannot be picked as main reason, but is still saved as other component.',
		tagNotReason: 'not a reason',
		invisibleText:
			'The operator never sees it, yet each rebuild with a main reason saves it as other component.',
		ocCodeText:
			'When this part group is the cause, the other part groups get this code. Every rebuild part group that can be the main reason must have one.'
	}
);
