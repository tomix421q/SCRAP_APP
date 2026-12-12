# 03: Detail záznamu a náhľad part group v Scrap records

**What to build:** V Scrap records si každý otvorí modal so záznamom. Otvorí sa klikom na bunku Part group / Project alebo na ikonu oka v stĺpci akcií. Hore sú pod sebou všetky polia záznamu vrátane tých, ktoré sa do tabuľky nezmestili. Pod nimi je náhľad part group z tiketu 01 v aktuálnom stave, vrátane labelov, na ktorých je.

Spec: `.scratch/read-only-preview/spec.md`.

**Blocked by:** 01 (endpoint a telo náhľadu part group)

**Status:** done (2026-12-11; detail otvára ID a oko, nie bunka Part group; filter celého uloženia je tlačidlo „Show whole save“ v detaile)

- [x] Detail záznamu ukazuje pod sebou:
  - DMC, typ, scrap code s popisom,
  - other component, other variant, part number, množstvo,
  - operátora (card ID aj meno), čas vytvorenia,
  - QAD export (áno/nie a čas) a payload ID.
- [x] Popisy polí berie z existujúcej definície stĺpcov Scrap records. Typ a other variant počíta tými istými funkciami ako tabuľka a export, dátum a čas formátuje tými istými pomocníkmi. Meno operátora berie z existujúcej mapy mien.
- [x] Pod detailom je telo náhľadu part group z tiketu 01, načítané po otvorení z jeho endpointu, vrátane labelov (kód a project). Má stav načítania, chybu a hlášku pre neexistujúcu part group.
- [x] Modal je postavený na existujúcom `ui/dialog`, má iba Close (bez Edit) a zavrie sa aj klávesom Escape alebo klikom mimo neho. Používa iba sémantické tokeny témy a triedy projektu.
- [x] Obsah bunky Part group / Project je tlačidlo, ktoré otvorí modal (kurzor ruky, zvýraznenie pri prejdení myšou, `title` ostáva).
- [x] Stĺpec akcií sa zobrazí každému: oko pre všetkých, kôš iba pre rolu s právom mazať. Počet stĺpcov prázdneho riadku sa upraví.
- [x] Klik na ID ďalej filtruje celé uloženie (payload). Kôš funguje ako doteraz. Klik inde v riadku modal neotvorí.
- [x] Tabuľka nenačítava nič navyše: part group sa načíta až po otvorení modalu.
- [x] Existujúce testy Scrap records (`tests/scrap-records-load.test.ts`, `tests/scrap-records-delete.test.ts`) prejdú.
- [x] `npm run check` a `npm run test` prejdú.
- [x] Vizuálna kontrola v light aj dark režime pre scrap, rebuild a quantity scrap záznam, prihlásený aj neprihlásený, s rolou, ktorá smie mazať, aj bez nej.
