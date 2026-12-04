# 02 – Bezpečné mazanie part group

Status: done (čaká na nasadenie)
Rodič: [spec.md](../spec.md)
Blokované: —

## Čo postaviť

### Server: `load`

- `Scrapify/src/routes/(Admin)/admin/partgroups/+page.server.ts`
- Ku každej part group v zozname pridať:
  - labely, v ktorých je (`labelGroups: { select: { id, code, vProject } }`),
  - počet scrap records (`_count.scrapRecords`),
  - počet neexportovaných scrap records (`QADExported` je `false` alebo `NULL`). Jeden `scrapRecord.groupBy` pre ID part groups na stránke, nie dotaz pre každú part group zvlášť.

### Server: `deleteGroup`

- Ak je part group v aspoň jednom labeli: `fail(409)`, žiadne mazanie. V odpovedi kódy labelov a projekt pre odkaz.
- Inak zmazať ako doteraz (`Cascade` zmaže aj scrap records). Do `writeToLogger` pridať počet zmazaných scrap records.

### UI: potvrdenie zmazania

- V potvrdení zmazania part group zobraziť:
  - v labeli: „Part group is in labels: X540-…. Remove it from them first.“ s odkazom na `/admin/label-part?vProject=…` a zablokované potvrdenie,
  - so záznamami: „Also deletes N scrap records (M not exported to QAD).“, potvrdenie povolené,
  - bez záznamov: ako doteraz.
- Potvrdenie dnes rieši zdieľaný `Scrapify/src/lib/components/molecules/DeleteBtn.svelte` (fajka/krížik bez textu). **Pred implementáciou navrhnúť v chate**, ako ho rozšíriť (napr. voliteľný `warning` snippet a `blocked` prop), aby ostatné použitia (`newpart`, `label-part`) fungovali bez zmeny.
- Chybu z `fail(409)` zobraziť rovnakým spôsobom ako ostatné chyby na stránke.

## Akceptačné kritériá

- [x] Part group v labeli sa nedá zmazať ani priamym POST (409), nič sa nezmaže.
- [x] UI pri takej part group ukáže labely s odkazom a nedovolí potvrdiť. (Overil používateľ v prehliadači.)
- [x] Part group so scrap records sa po potvrdení zmaže a potvrdenie vopred ukázalo počet záznamov aj neexportovaných. (Overil používateľ v prehliadači.)
- [x] Ostatné použitia `DeleteBtn` sa správajú ako doteraz (nové props sú voliteľné).
- [x] Testy s mockovaným Prisma klientom v `Scrapify/tests/` (zmazanie odmietnuté pri labeli, povolené bez labelu).
- [x] `npm run check` a `npm run test` prejdú.

## Comments

- **`DeleteBtn.svelte`** dostal dva voliteľné props: `warning` (snippet) a `blocked` (zablokuje fajku). Upozornenie sa zobrazuje v `ui/popover` cez portál, lebo bunky tabuľky majú `truncate` a obyčajný absolútny box by sa orezal. Klik mimo popover ho nezatvára (fajka je mimo neho), Escape zruší potvrdenie.
- **Počet zmazaných záznamov v `writeToLogger` vynechaný.** `ActivityLogs` nemá pole na detail a bolo by treba meniť schému. Počet sa ukáže pred potvrdením.
- Dotazy (`_count.scrapRecords`, `groupBy` s `QADExported` false/NULL) overené čítaním na MSSQL 2026-12-04. Takmer všetky part groups X540 sú v labeli `QNT-SCRAP-540`, takže ich zmazanie bude zablokované, kým sa z neho neodoberú.
- Testy: `Scrapify/tests/partgroup-safe-delete.test.ts`.
