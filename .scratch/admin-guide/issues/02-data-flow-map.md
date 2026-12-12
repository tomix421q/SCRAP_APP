# 02: Mapa toku dát

**What to build:** V kapitole `#flow` návodu user vidí na jednej obrazovke celý tok: **firemná DB** (part numbers `vParts`, scrap codes `vScrapCodes`) → **part group** → **label** → **sken operatora** → **scrap record** → **QAD export**. Spojnice medzi blokmi sú animované a ukazujú smer toku. Klik na blok zvýrazní blok a zobrazí krátke vysvetlenie (jedna až dve vety) a odkaz na príslušnú obrazovku administrácie, ak existuje. Bez kliknutia je zobrazená úvodná veta, že na blok sa dá kliknúť.

Obsah blokov (vychádza z `GLOSSARY.md`):
- Firemná DB: part numbers aj scrap codes spravuje IT, v Scrapify sa iba prezerajú (Parts, Scrap codes); ak niečo chýba, obrátiť sa na IT.
- Part group: komponent výrobku v projekte; určuje povolené part numbers a scrap codes.
- Label: maska DMC hotového výrobku; určuje, ktoré part groups operator po naskenovaní uvidí.
- Sken operatora: operator sa prihlási kartou, naskenuje DMC, vyberie part group a scrap code; operator s obmedzením iba na allowed labels.
- Scrap record: jeden zaznamenaný chybný diel, scrap alebo rebuild.
- QAD export: scrap record sa neskôr prenesie do QAD.

Podľa schváleného návrhu (sekcia „Schválený návrh“ specu) má každý blok štítok roly (spravuje IT / nastavuje inžinier / vykonáva operator / automaticky · IT job) a pod mapou je panel podľa vybraného bloku:
- firemná DB, part group, label: screenshot dashboardu so zvýrazneným tlačidlom alebo dlaždicou (Scrap code + Part view, Parts group, Label multi part),
- sken operatora: screenshoty Register operator a Edit operator › Permissions a pravidlá priradenia operatora k labelom,
- scrap record: screenshot Assembly scan, karty režimov Re-Build, Scrap a Quantity scrap s tým, čo sa uloží, a dokončenie tlačidlom Vytvoriť scrap,
- QAD export: IT job každých pár hodín prenesie scrap records do QAD, nikto nič nerobí.

**Blocked by:** 01 (Stránka Guide, jazyky, postup pre nový project a úprava dashboardu)

**Status:** in-progress: chýba snímka dashboardu so zvýraznením (bloky firemnej DB, part group, label); urobiť ju po premenovaní na „Setup“ a doplniť do `FlowChapter.svelte`.

- [ ] Mapa je obyčajné SVG s CSS animáciou, bez novej závislosti (žiadne Svelte Flow).
- [ ] Bloky sú tlačidlá ovládateľné aj klávesnicou; vybraný blok je zvýraznený a jeho vysvetlenie sa zobrazí pod mapou alebo vedľa nej.
- [ ] Odkazy z blokov: Parts a Scrap codes (firemná DB), Part groups, Label multi part, Register operator (sken operatora).
- [ ] Texty sú v sk aj en slovníku kapitoly; mení sa iba komponent a slovník tejto kapitoly.
- [ ] Panely so screenshotmi zodpovedajú schválenému návrhu; screenshoty sú statické obrázky v projekte s `alt` v jazyku stránky. Screenshot dashboardu je až po premenovaní na „Setup“ (tiket 01) a zvýraznenie sedí na správnom tlačidle.
- [ ] Pri `prefers-reduced-motion` sú spojnice statické.
- [ ] Na užšom monitore sa mapa preskupí zhora nadol a ostane čitateľná; sémantické farebné tokeny, light aj dark režim.
- [ ] Vizuálna kontrola v prehliadači (Playwright): screenshoty light/dark a úzkej šírky; prehliadač sa po kontrole zatvorí. O tom, či animácia vyhovuje, rozhoduje používateľ.
- [ ] `cd Scrapify && npm run check` a `cd Scrapify && npm run test` prechádzajú.
