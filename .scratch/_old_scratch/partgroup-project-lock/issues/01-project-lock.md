# 01 – Uzamknutý projekt part group a kontrola projektu v labeli

Status: done (čaká na commit a nasadenie)
Rodič: [spec.md](../spec.md)
Blokované: —

## Čo postaviť

### Server: `editGroup`

- `Scrapify/src/routes/(Admin)/admin/partgroups/+page.server.ts`
- Pred update načítať existujúcu part group (`select: { vProject: true }`).
  - Neexistuje: 404.
  - `vProject` z formulára sa líši od DB: `fail(400)` s hláškou „Project of a part group cannot be changed. Create a new part group instead.“ Bez zápisu do DB.
- `getScrapCodeRecords` a materials ostávajú viazané na projekt z DB.

### UI: formulár part group

- `Scrapify/src/routes/(Admin)/admin/partgroups/+page.svelte`
- V edit režime je combobox projektu zablokovaný (disabled) a pri ňom je krátka poznámka, že projekt sa po vytvorení nemení. Tlačidlo na vymazanie projektu je v edit režime skryté.
- Combobox projektu v zozname (filter) ostáva funkčný.
- Pozor na archivovaný bug `.scratch/_old_scratch/partgroup-edit-parts-wipe/`: do `$derived` hodnôt (`selectedPartIds`, `selectedScrapCodes`) nezapisovať ručne.

### Server: `createLabel` a `editLabel`

- `Scrapify/src/routes/(Admin)/admin/label-part/+page.server.ts`
- Pred zápisom načítať zvolené part groups (`id in groups`).
  - Niektoré ID neexistuje: `fail(400)`.
  - Niektorá má iný `vProject` ako label: `fail(400)` a v hláške ich názvy s projektom.
- Platí to aj pri zmene projektu samotného labelu v `editLabel`.

## Akceptačné kritériá

- [x] `editGroup` s iným `vProject` vráti 400 a v DB sa nič nezmení (ani materials, ani scrap codes).
- [x] `editGroup` s rovnakým `vProject` funguje ako doteraz.
- [x] V edit režime sa projekt v UI nedá zmeniť. Pri vytváraní ho vybrať ide.
- [x] `createLabel` a `editLabel` s part group z iného projektu vrátia 400 a nič nezapíšu.
- [x] Testy s mockovaným Prisma klientom v `Scrapify/tests/` (zmena projektu odmietnutá, label s cudzou part group odmietnutý).
- [x] `npm run check` a `npm run test` prejdú.

## Comments

- **Filter zoznamu je v edit režime tiež zablokovaný.** Combobox vo formulári a filter zoznamu zdieľajú tú istú premennú `selectedVproject`, takže zmena filtra by zmenila aj projekt vo formulári. Po „Close Edit“ sa filter znovu odomkne.
- **Part group bez projektu** (`vProject` je `NULL`): projekt jej ide nastaviť aj v editácii. Zamyká sa iba existujúci projekt.
- `editGroup` bez `id` teraz vždy vráti 400. Predtým to bolo iba pri fotke a pri update bez `id` padol Prisma.
- Testy: `Scrapify/tests/partgroup-project-lock.test.ts`. Do existujúcich testov part group bol doplnený mock `partGroup.findUnique`.
- V prehliadači som to neoveroval, iba testami a `svelte-check`.
