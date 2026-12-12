import { defineGuideSection } from './guideLocale';

/** Chapter `#flow`: the data flow map. */
export const guideFlow = defineGuideSection(
	{
		flowIntro: 'Dáta tečú zľava doprava. Klikni na blok.',
		chip: 'Snímka obrazovky',

		roleIt: 'spravuje IT',
		roleAdmin: 'nastavuje inžinier',
		roleOp: 'vykonáva operator',
		roleAuto: 'automaticky · IT job',

		dbTitle: 'Scrap code & Part view',
		dbSub: 'External IT DB',
		dbTag: 'dáta z hlavnej DB',
		dbText:
			'Part numbers a scrap codes prichádzajú z External IT DB, ktorú spravuje IT. Scrapify ich iba zobrazuje. Niečo chýba? Obráť sa na IT.',
		dbLink: 'Otvoriť Parts',
		dbLink2: 'Otvoriť Scrap codes',
		pgTitle: 'Part group',
		pgSub: 'komponent',
		pgText:
			'Komponent výrobku v projekte, napr. armrest. Vyberieš, ktoré part numbers a scrap codes sú pre neho povolené.',
		pgLink: 'Otvoriť Part groups',
		labelTitle: 'Label',
		labelSub: 'maska DMC',
		labelText: 'Maska DMC hotového výrobku a part groups, ktoré na ňom operator smie zadať.',
		labelLink: 'Otvoriť Label multi part',
		scanTitle: 'Priradenie operatora',
		scanSub: 'práva k projektom',
		scanText:
			'Inžinier zaregistruje operatora s ID karty a pridá mu práva k projektom: labely, ktoré smie skenovať. DMC iného labelu sa odmietne.',
		scanLink: 'Otvoriť Register operator',
		recordTitle: 'Scrap record',
		recordSub: 'scrap · rebuild',
		recordText:
			'Jeden záznam za každú chybu, v jednom z troch módov: Re-Build, Scrap alebo Quantity scrap. Nižšie je, čo ktorý znamená.',
		recordLink: 'Otvoriť Scrap records',
		qadTitle: 'QAD export',
		qadSub: 'každých pár hodín',
		qadText:
			'Beží sám: IT job každých pár hodín prenesie scrap records do QAD. Nikto nemusí nič robiť.',

		zoneDb:
			'Scrap codes a part numbers prichádzajú z External IT DB (blok 1): tlačidlá Scrap code a Part view a počty Sc. codes a Parts ukazujú tieto dáta.',
		zonePg:
			'Parts group: tu vytvoríš part groups a vyberieš im part numbers a scrap codes z External IT DB. Počet Groups sú už vytvorené part groups.',
		zoneLabel:
			'Label multi part: tu vytvoríš labely s maskou DMC a pridáš im part groups. Počet Labels sú už vytvorené labely.',

		dashboardAlt:
			'Karta Setup v Admin dashboard: tlačidlá Label multi part, Parts group, Scrap code a Part view s počtami',

		opTitle: 'Priradenie operatora a práva',
		opIntro:
			'Robí inžinier v Register operator: zaregistruje operatora a potom mu pridá práva k projektom, ktoré smie skenovať.',
		opStep1: 'Registrácia: meno a ID karty',
		opStep2: 'Edit operator: Permissions',
		opAlt1: 'Formulár Register operator',
		opAlt2: 'Dialóg Edit operator s oprávneniami podľa projektu',
		opRule1Title: 'Priradenie podľa projektu',
		opRule1Text:
			'Masky sú zoskupené podľa projektu (W520, X540…). Vybrať všetky označí naraz všetky labely projektu.',
		opRule2Title: 'Všetky masky',
		opRule2Text:
			'Zaškrtnuté Všetky masky: operator smie skenovať všetky labely, aj nové. Bez neho a bez vybranej masky nesmie nič.',
		opRule3Title: 'Quantity scrap',
		opRule3Text:
			'QNT labely (napr. QNT-SCRAP-540) sú tiež oprávnenia: bez nich operator nezadá quantity scrap pre daný projekt.',

		recIntro: 'Po prihlásení a úspešnom skene DMC operator zvolí jeden z troch módov.',
		recAlt: 'Obrazovka Assembly scan s tlačidlami Re-Build, Scrap a Quantity scrap',
		recSaved: 'Uloží sa',
		finTitle: 'Dokončenie: Vytvoriť scrap',
		finText:
			'V každom móde sa záznam uloží až po stlačení Vytvoriť scrap. Dovtedy sa nič nezapíše.',
		finAlt: 'Lišta s tlačidlom Vytvoriť scrap',
		rebuildWhat: 'Výrobok sa opraví',
		rebuildText:
			'Po skene DMC operator vyberie part group, ktorá to spôsobila (main reason), a jej scrap code. Ostatné rebuild part groups sa zaškrtnú ako other component (dôsledok). Výrobok ide ďalej. Ako sa tu ktorá part group správa, sa nastavuje v kapitole 4.',
		rebuildSaved:
			'Main reason + jej scrap code. Každá ďalšia zaškrtnutá part group sa zapíše ako other component s kódom príčiny.',
		scrapWhat: 'Celý výrobok ide do scrapu',
		scrapText:
			'Naskenovaný výrobok sa nedá opraviť. Operator vyberie part group, ktorá to spôsobila, a scrap code. Ak má táto part group Other component scrap code, môže k nej označiť ďalšie part groups ako other component.',
		scrapSaved:
			'DMC, part group a scrap code chyby, ktorú operator zadal, a prípadné other components s kódom príčiny.',
		qntWhat: 'Voľné diely na kusy',
		qntText:
			'Pre diely bez vlastného DMC. Operator namiesto skenu vyberie QNT label projektu, potom diel a počet kusov.',
		qntSaved: 'Part number, scrap code a počet kusov. Bez DMC.',

		pgFlowTitle: 'Nastavenie: z External IT DB cez part groups do labelu',
		pgFlowText:
			'IT vedie part numbers a scrap codes v hlavnej DB. V každej part group vyberieš povolené. Label potom spojí viac part groups do jedného výrobku.',
		lblProduct: 'hotový výrobok',
		lblText: 'Po naskenovaní DMC operator uvidí práve tieto part groups.',
		maskLbl: 'Maska',

		maskLink: 'DMC sa porovná s maskou labelu',
		opFlowTitle: 'Záznam: operator v Assembly scan',
		opFlowText:
			'Takto vznikne scrap record. Zvýraznenie prechádza krokmi samo, kroky nič nenastavujú.',
		opFlowStep1Title: 'Prihlásenie',
		opFlowStep1Text:
			'V Assembly scan zadá číslo karty a stlačí Prihlásiť. Skenovať smie iba svoje allowed labels.',
		opFlowLoginField: 'Číslo karty',
		opFlowLoginButton: 'Prihlásiť',
		opFlowLoginHelp: 'Ukázať prihlásenie operatora',
		opFlowLoginAlt: 'Prihlásenie operatora v Assembly scan: číslo karty a tlačidlo Prihlásiť',
		opFlowStep2Title: 'Sken DMC',
		opFlowStep2Text:
			'DMC sa porovná s maskami labelov. Zhoda vyberie label a ten určí part groups.',
		opFlowStep3Title: 'Mód',
		opFlowStep3Text: 'Re-Build, Scrap alebo Quantity scrap. Mód určuje, čo sa uloží.',
		opFlowStep4Title: 'Part group a scrap code',
		opFlowStep4Text: 'Operator vyberie part group, ktorá chybu spôsobila, a jej scrap code.',
		opFlowStep5Title: 'Vytvoriť scrap',
		opFlowStep5Text: 'Až teraz sa uloží scrap record. IT job ho neskôr prenesie do QAD.',
		opFlowChapterMask: 'Kapitola 3 · Maska DMC',
		opFlowChapterPg: 'Kapitola 4 · Part group',
		opFlowResult: 'Scrap record → QAD export'
	},
	{
		flowIntro: 'Data flows from left to right. Click a block.',
		chip: 'Screenshot',

		roleIt: 'maintained by IT',
		roleAdmin: 'set up by engineer',
		roleOp: 'done by operator',
		roleAuto: 'automatic · IT job',

		dbTitle: 'Scrap code & Part view',
		dbSub: 'External IT DB',
		dbTag: 'data from the main DB',
		dbText:
			'Part numbers and scrap codes come from the External IT DB, maintained by IT. Scrapify only shows them. Something missing? Ask IT.',
		dbLink: 'Open Parts',
		dbLink2: 'Open Scrap codes',
		pgTitle: 'Part group',
		pgSub: 'component',
		pgText:
			'A component of the product in a project, e.g. armrest. You choose which part numbers and scrap codes are allowed for it.',
		pgLink: 'Open Part groups',
		labelTitle: 'Label',
		labelSub: 'DMC mask',
		labelText:
			'A DMC mask of the finished product, plus the part groups the operator may record on it.',
		labelLink: 'Open Label multi part',
		scanTitle: 'Operator assignment',
		scanSub: 'rights to projects',
		scanText:
			'The engineer registers the operator with a card ID and gives him rights to projects: the labels he may scan. A DMC of another label is refused.',
		scanLink: 'Open Register operator',
		recordTitle: 'Scrap record',
		recordSub: 'scrap · rebuild',
		recordText:
			'One record per defect, in one of three modes: Re-Build, Scrap or Quantity scrap. See below what each means.',
		recordLink: 'Open Scrap records',
		qadTitle: 'QAD export',
		qadSub: 'every few hours',
		qadText:
			'Runs by itself: an IT job transfers the scrap records to QAD every few hours. Nobody has to do anything.',

		zoneDb:
			'Scrap codes and part numbers come from the External IT DB (block 1): the Scrap code and Part view buttons and the Sc. codes and Parts counts show that data.',
		zonePg:
			'Parts group: here you create part groups and pick their part numbers and scrap codes from the External IT DB. The Groups count is the part groups already created.',
		zoneLabel:
			'Label multi part: here you create labels with a DMC mask and add part groups. The Labels count is the labels already created.',

		dashboardAlt:
			'Setup card on the Admin dashboard: Label multi part, Parts group, Scrap code and Part view buttons with their counts',

		opTitle: 'Operator assignment and rights',
		opIntro:
			'Done by the engineer in Register operator: register the operator, then give him rights to the projects he may scan.',
		opStep1: 'Register: name and card ID',
		opStep2: 'Edit operator: Permissions',
		opAlt1: 'Register operator form',
		opAlt2: 'Edit operator dialog with permissions per project',
		opRule1Title: 'Assign by project',
		opRule1Text:
			'Masks are grouped by project (W520, X540…). Select all picks every label of the project at once.',
		opRule2Title: 'All masks',
		opRule2Text:
			'Všetky masky ticked: the operator may scan every label, new ones too. Without it and with no mask selected, nothing is allowed.',
		opRule3Title: 'Quantity scrap',
		opRule3Text:
			'QNT labels (e.g. QNT-SCRAP-540) are permissions too: without them the operator cannot record quantity scrap for that project.',

		recIntro: 'After login and a successful DMC scan the operator chooses one of three modes.',
		recAlt: 'Assembly scan screen with Re-Build, Scrap and Quantity scrap buttons',
		recSaved: 'Saved',
		finTitle: 'Finish: Create scrap',
		finText:
			'In every mode the record is saved only after the operator presses Create scrap. Until then nothing is written.',
		finAlt: 'Toolbar with the Create scrap button',
		rebuildWhat: 'The product is repaired',
		rebuildText:
			'After the DMC scan the operator picks the part group that caused it (main reason) and its scrap code. The other rebuild part groups are ticked as other component (a consequence). The product goes on. How each part group behaves here is set in chapter 4.',
		rebuildSaved:
			"Main reason + its scrap code. Every other ticked part group is saved as other component with the cause's code.",
		scrapWhat: 'The whole product is scrapped',
		scrapText:
			'The scanned product cannot be repaired. The operator picks the part group that caused it and the scrap code. If that part group has an Other component scrap code, other part groups can be marked as its other components.',
		scrapSaved:
			"DMC, part group and scrap code of the defect the operator entered, plus any other components with the cause's code.",
		qntWhat: 'Loose parts by count',
		qntText:
			'For parts without their own DMC. The operator picks the QNT label of the project instead of scanning, then the part and the quantity.',
		qntSaved: 'Part number, scrap code and quantity. No DMC.',

		pgFlowTitle: 'Setup: from the External IT DB through part groups into a label',
		pgFlowText:
			'IT keeps part numbers and scrap codes in the main DB. In each part group you pick which are allowed. A label then joins many part groups into one product.',
		lblProduct: 'finished product',
		lblText: 'After the DMC scan the operator sees exactly these part groups.',
		maskLbl: 'Mask',

		maskLink: "The DMC is checked against the label's mask",
		opFlowTitle: 'Recording: the operator in Assembly scan',
		opFlowText:
			'This is how a scrap record is made. The highlight moves through the steps by itself; the steps set nothing.',
		opFlowStep1Title: 'Login',
		opFlowStep1Text:
			'In Assembly scan the operator enters the card number and presses Log in. Only their allowed labels can be scanned.',
		opFlowLoginField: 'Card number',
		opFlowLoginButton: 'Log in',
		opFlowLoginHelp: 'Show the operator login',
		opFlowLoginAlt: 'Operator login in Assembly scan: card number and the Log in button',
		opFlowStep2Title: 'Scan DMC',
		opFlowStep2Text:
			'The DMC is compared with the label masks. A match picks the label, and the label decides the part groups.',
		opFlowStep3Title: 'Mode',
		opFlowStep3Text: 'Re-Build, Scrap or Quantity scrap. The mode decides what is saved.',
		opFlowStep4Title: 'Part group and scrap code',
		opFlowStep4Text: 'The operator picks the part group that caused the defect and its scrap code.',
		opFlowStep5Title: 'Create scrap',
		opFlowStep5Text: 'Only now is the scrap record saved. An IT job later moves it to QAD.',
		opFlowChapterMask: 'Chapter 3 · DMC mask',
		opFlowChapterPg: 'Chapter 4 · Part group',
		opFlowResult: 'Scrap record → QAD export'
	}
);
