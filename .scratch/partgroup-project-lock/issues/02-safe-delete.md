# 02 – Bezpečné mazanie part group

Status: open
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

- [ ] Part group v labeli sa nedá zmazať ani priamym POST (409), nič sa nezmaže.
- [ ] UI pri takej part group ukáže labely s odkazom a nedovolí potvrdiť.
- [ ] Part group so scrap records sa po potvrdení zmaže a potvrdenie vopred ukázalo počet záznamov aj neexportovaných.
- [ ] Ostatné použitia `DeleteBtn` sa správajú ako doteraz.
- [ ] Testy s mockovaným Prisma klientom v `Scrapify/tests/` (zmazanie odmietnuté pri labeli, povolené bez labelu).
- [ ] `npm run check` a `npm run test` prejdú.

## Comments
