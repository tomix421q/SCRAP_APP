# Náhľad part group, labelu a scrap recordu iba na čítanie

Status: ready-for-agent

Nadväzuje na `.scratch/roles-owner-lock/` (roly, vlastníci, zámok).

## Problém

- USER v administrácii nevidí v stĺpci Actions žiadne tlačidlo, takže si nastavenie part group ani labelu nemá ako pozrieť celé. Z tabuľky vidí iba počty a hover karty.
- Pri cudzej zamknutej položke je iba neaktívna ceruzka „Locked by …“. Inžinier, ktorý si chce zamknutú položku pozrieť (user story 18 v roles-owner-lock), ju nemá ako otvoriť.
- Kto smie upravovať, musí pri prezeraní otvoriť formulár úprav a riskuje nechcenú zmenu.
- V Scrap records riadok ukazuje iba názov part group a project. Nastavenie part group, na ktorých labeloch je, a polia záznamu, ktoré sa do tabuľky nezmestili (payload ID, čas exportu do QAD, meno operátora), nie je kde vidieť.

## Riešenie

- **Náhľad iba na čítanie** v modale. Otvorí sa klikom na bunku s názvom alebo ikonou oka v stĺpci Actions. Vidí ho každý, kto vidí danú stránku, bez ohľadu na rolu a zámok.
- Náhľad part group a labelu **vizuálne verne kopíruje formulár vytvárania a úprav**: rovnaké rozloženie, poradie sekcií, popisy polí a triedy. Polia sú zosivené a nedajú sa meniť. Ukazuje čo najviac detailov.
- **Scrap records:** modal s detailom záznamu pod sebou a pod ním náhľadom jeho part group vrátane labelov, na ktorých je.
- Formulár vytvárania a úprav sa nemení.

## User stories

### Otvorenie náhľadu (Part groups a Label multi part)

1. Ako USER chcem kliknúť na názov part group v tabuľke a vidieť jej celé nastavenie, aby som pochopil, ako je nastavená, bez možnosti ju zmeniť.
2. Ako USER chcem to isté pri labeli na Label multi part, aby som videl, ktoré part groups na ňom sú.
3. Ako ENGINEER chcem otvoriť náhľad cudzej zamknutej položky, aby som sa z nej mohol inšpirovať a overiť si nastavenie.
4. Ako ENGINEER chcem otvoriť náhľad aj vlastnej alebo nezamknutej položky, aby som si ju pozrel bez rizika, že omylom niečo uložím.
5. Ako user chcem, aby bunka Name / UI name ukázala kurzor ruky, aby som vedel, že sa na ňu dá kliknúť.
6. Ako user chcem, aby tooltip nad bunkou Name / UI name ostal ako doteraz (názov, UI názov, vlastníci).
7. Ako user chcem ikonu oka v stĺpci Actions ako prvé tlačidlo zľava, aby bol náhľad dostupný aj bez hľadania klikateľnej bunky.
8. Ako user chcem, aby ikona oka bola pri každej položke a pre každú rolu, aj tam, kde iné tlačidlá nemám.
9. Ako user chcem, aby claim, zámok, ceruzka a kôš fungovali ako doteraz a neotvárali náhľad.
10. Ako user chcem, aby klik inde v riadku (ID, project, počty, príznaky, ikona (i) s hover kartou) náhľad neotvoril, aby sa dal text označiť a hover karty fungovali ako doteraz.
11. Ako user s klávesnicou chcem otvoriť náhľad tlačidlom oka cez Tab a Enter a zavrieť ho klávesom Escape.

### Obsah náhľadu part group

12. Ako user chcem v náhľade vidieť ID part group, aby som ju vedel nahlásiť alebo nájsť.
13. Ako user chcem vidieť project, názov a UI názov v rovnakých poliach ako vo formulári.
14. Ako user chcem vidieť vlastníkov a zámok rovnakým odznakom ako vo formulári úprav, ale bez možnosti ich meniť.
15. Ako user chcem vidieť QAD identity, alebo „QNT only“, keď je prázdna.
16. Ako user chcem vidieť všetky part numbers v tých istých slotoch ako vo formulári, aj s popisom dielu z firemnej databázy, ak existuje.
17. Ako user chcem vidieť, ktoré part numbers sú z iného projektu, rovnako ako ich označuje formulár.
18. Ako user chcem vidieť všetky scrap codes s popisom a označením „other component“ v tých istých slotoch ako vo formulári.
19. Ako user chcem vidieť príznaky rebuild, cannot be main, invisible in rebuild, hidden in scrap a hidden in rebuild FR/FL/RR/RL ako zosivené checkboxy na rovnakom mieste ako vo formulári.
20. Ako user chcem vidieť fotku part group, ak ju má.
21. Ako user chcem, aby prázdna hodnota bola „—“, aby som odlíšil prázdne pole od chyby načítania.
22. Ako user chcem vidieť aktuálny stav part group v čase otvorenia náhľadu.
23. Ako user chcem, aby sa náhľad podobal formuláru tak, aby som nemusel hľadať, kde čo je, ale aby bolo jasné, že nič neupravujem (zosivené polia, žiadne Save).
24. Ako user chcem náhľad zavrieť tlačidlom Close, klávesom Escape alebo klikom mimo neho.
25. Ako user chcem počas načítania vidieť stav načítania a pri chybe zrozumiteľnú hlášku namiesto prázdneho modalu.
26. Ako user chcem po otvorení náhľadu zmazanej part group (napr. ju medzitým niekto zmazal) vidieť hlášku, že už neexistuje.

### Obsah náhľadu labelu

27. Ako user chcem v náhľade labelu vidieť kód, project, vlastníkov a zámok v rozložení formulára labelu.
28. Ako user chcem vidieť zoznam part groups na labeli s názvom aj UI názvom.
29. Ako user chcem, aby part groups v náhľade labelu neboli klikateľné, aby sa náhľady nevnárali.

### Scrap records

30. Ako user chcem kliknúť na bunku Part group / Project a vidieť detail záznamu a nastavenie jeho part group.
31. Ako user chcem ikonu oka v stĺpci akcií pri každom zázname, aj keď nesmiem mazať.
32. Ako ENGINEER chcem, aby kôš ostal vedľa oka a fungoval ako doteraz.
33. Ako user chcem, aby klik na ID záznamu ďalej filtroval celé uloženie (payload), ako doteraz.
34. Ako user chcem v detaile záznamu pod sebou vidieť DMC, typ, scrap code s popisom, other component, other variant, part number, množstvo, operátora (card ID aj meno), čas vytvorenia, QAD export (áno/nie a čas) a payload ID.
35. Ako user chcem pod detailom záznamu vidieť náhľad jeho part group v rovnakej podobe ako v administrácii.
36. Ako user chcem v náhľade part group zo Scrap records vidieť, na ktorých labeloch je (kód a project), aby som vedel, odkiaľ sa dala naskenovať.
37. Ako user chcem, aby sa tabuľka Scrap records nespomalila. Part group sa načíta až po otvorení náhľadu.
38. Ako user chcem náhľad v Scrap records bez tlačidla Edit, iba s Close.

### Prístup

39. Ako ADMIN chcem, aby náhľad iba čítal a neponúkal žiadnu akciu zápisu, aby ho mohla vidieť každá rola.
40. Ako ADMIN chcem, aby dáta pre náhľad part group mali rovnaký prístup ako stránka Scrap records (dnes bez prihlásenia), aby nevznikla nová bariéra ani nové riziko: endpoint vracia iba to, čo je vidieť na stránkach.

## Implementačné rozhodnutia

### Komponenty

- Dva nové komponenty v molecules: **náhľad part group** a **náhľad labelu**. Sú postavené na existujúcom `ui/dialog`.
- Náhľad part group sa použije na Part groups aj v Scrap records. Scrap records ho vložia pod detail záznamu, takže telo náhľadu musí ísť vykresliť aj bez vlastného modalu (napr. telo a modal ako dve vrstvy alebo snippet). Detail záznamu je časť stránky Scrap records, nie zdieľaný komponent.
- **Vernosť dizajnu:** náhľad kopíruje rozloženie formulára vytvárania a úprav (stĺpce, poradie sekcií, nadpisy, popisy polí, `HelpTooltip` pri tých istých poliach). Používa triedy `formNormalize`, `inputNormalize` a `cardNormalize`. Polia sú `disabled` alebo `readonly`.
- Comboboxy formulára nahrádzajú zosivené polia s vybranou hodnotou v rovnakom tvare a šírke. `Combobox` sa nevkladá ani nerozširuje.
- Vlastníci a zámok používajú existujúci `OwnerBadge` bez editora.
- Iba sémantické tokeny témy, žiadne priame farby Tailwindu.
- Formulár vytvárania a úprav a jeho stav sa nemenia. Rozloženie sa v náhľade vedome zopakuje (rozhodnutie z grillingu: refaktoring 1100-riadkového formulára na zdieľané polia je väčšie riziko).
- Nový univerzálny atóm sa nevytvára.

### Dáta náhľadu part group

- Jedna serverová funkcia na čítanie **náhľadu part group podľa ID** vráti:
  - ID, project, názov, UI názov, QAD identity, všetky príznaky,
  - vlastníkov s menami a zámok,
  - part numbers s popisom z `vParts` a príznakom, či patria inému projektu,
  - scrap codes s popisom a príznakom other component,
  - labely (kód a project) zoradené podľa kódu,
  - verziu fotky (`updatedAt`) pre URL fotky, alebo informáciu, že fotka nie je.
  Neexistujúca part group vráti „nenájdené“.
- Nový GET endpoint pod `api` vracia tento náhľad ako JSON. Neplatné ID alebo neexistujúca part group vráti 404. Endpoint má rovnaký prístup ako stránka Scrap records (dnes bez prihlásenia) a iba číta.
- Endpoint použije Scrap records aj Part groups, aby mali obe miesta rovnaké a aktuálne dáta a aby Part groups nemuseli do zoznamu načítať popisy dielov.
- Fotka ide cez existujúci endpoint fotky part group (verzovaná URL podľa `updatedAt`, ako vo formulári).
- Typ návratovej hodnoty je zdieľaný medzi serverom a komponentom, nie `any`.

### Dáta náhľadu labelu

- Náhľad labelu berie dáta zo zoznamu Label multi part, ktoré stránka už má (kód, project, vlastníci, zámok, part groups). Ak zoznamu chýba UI názov part groups, doplní sa do `include` jeho load funkcie. Nový endpoint sa nerobí.

### Detail scrap recordu

- Berie dáta z riadku, ktorý už je na stránke, a meno operátora z existujúcej mapy mien operátorov. Typ a other variant počíta tými istými funkciami ako tabuľka a export. Dátum a čas formátuje tými istými pomocníkmi ako tabuľka.
- Popisy polí berie z existujúcej definície stĺpcov Scrap records, aby sa nerozišli s tabuľkou a exportom.

### Interakcia v tabuľkách

- Part groups a Label multi part: obsah bunky Name / UI name sa zabalí do tlačidla, ktoré otvorí náhľad. Bude mať kurzor ruky a jemné zvýraznenie pri prejdení myšou. `title` ostáva. Ikona oka je prvá v stĺpci Actions pred `ItemOwnershipActions` a ukáže sa každej role. Šírka stĺpca Actions sa zväčší o jedno tlačidlo.
- Neaktívna ceruzka pri cudzej zamknutej položke ostáva ako doteraz.
- Scrap records: obsah bunky Part group / Project sa zabalí do tlačidla, ktoré otvorí náhľad. Stĺpec akcií sa zobrazí každému, s okom a pre rolu s právom mazať aj s košom. Počet stĺpcov (colspan prázdneho riadku) sa upraví.
- Otvorený náhľad sa neukladá do URL.

## Rozhodnutia o testovaní

- Dobrý test overuje vonkajšie správanie: čo vráti serverová funkcia a endpoint pre danú part group (polia, popisy dielov, labely, 404), nie interné volania Prisma.
- **Seam 1, serverové čítanie náhľadu part group s mockovaným Prisma:**
  - všetky polia,
  - popis dielu z `vParts` a diel bez popisu,
  - diel z iného projektu,
  - scrap code s other component,
  - labely zoradené podľa kódu,
  - part group bez fotky a s fotkou,
  - neexistujúca part group.
  Prior art: `tests/partgroup-cross-project-load.test.ts`, `tests/partgroup-photo.test.ts`.
- **Seam 2, GET endpoint:** platné ID vráti JSON náhľadu, neplatné alebo neexistujúce ID vráti 404, a funguje bez prihlásenia. Prior art: `tests/partgroup-photo.test.ts` a `tests/scrap-records-load.test.ts`.
- Komponenty náhľadu a klikateľné bunky sa netestujú automaticky, iba vizuálne: porovnanie náhľadu s formulárom úprav tej istej part group v light aj dark režime, pre rolu USER aj ENGINEER, pri cudzej zamknutej položke a v Scrap records.
- Testy nikdy nesiahajú na reálnu DB, Prisma je vždy mockovaný.

## Mimo rozsah

- Tlačidlo Edit v náhľade (prechod z náhľadu do úpravy).
- Zvýraznenie scrap code a part number záznamu v náhľade part group.
- Klikateľné part groups v náhľade labelu (náhľad v náhľade).
- Stav part group v čase vytvorenia záznamu (história). Náhľad ukazuje aktuálny stav.
- Zmena prístupu k Scrap records (prihlásenie).
- Refaktoring formulára vytvárania a úprav na zdieľané polia.
- Otvorený náhľad v URL (odkaz na konkrétny náhľad).
- Náhľad v iných zoznamoch (operátori, users, logy).

## Ďalšie poznámky

- Pojmy: `GLOSSARY.md` (Owner, Lock). ADR 0001 sa nemení, náhľad iba zobrazuje vlastníkov a zámok.
- Na Scrap records sa dnes nepoužíva kontrola roly pri čítaní. Endpoint náhľadu ju zámerne kopíruje.
