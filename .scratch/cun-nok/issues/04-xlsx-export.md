# 04 – /cun/report: export xlsx za zmenu (Data + Pareto)

Status: done
Rodič: [spec.md](../spec.md)
Blokované: [01](01-catalog.md), [02](02-prisma-models.md)

## Čo postaviť

Podľa sekcie „Export xlsx“ v spec.

### Viac hárkov v `xlsx.server.ts`
- Pridať `buildXlsxSheets(sheets: readonly XlsxSheet[]): Buffer`, kde `XlsxSheet` drží `name`, `rows` a `columns` (generické, bez znalosti CUN). `buildXlsx` ostane navonok rovnaký (vnútri môže volať `buildXlsxSheets`). Schválené.
- Test v `tests/xlsx-sheets.test.ts`: dva hárky, poradie a názvy, typy buniek.

### Stránka a endpoint
- `cun/report/+page.svelte` (+ `+page.server.ts`, ak treba): výber dátumu a zmeny (ranná / poobedná / nočná / celý deň), tlačidlo **Export xlsx**. Formulár podľa existujúcich vzorov (`inputNormalize`, `cardNormalize`, dátum ako vo filtroch Scrap records), žiadny vlastný `<select>`: zmena cez `Combobox` alebo skupinu tlačidiel.
- `cun/report/export/+server.ts` (GET, parametre `date`, `shift`): zod validácia parametrov, rozsah cez `shiftRange`, načítanie `CunNokPart` s `defects`.
- Hárok **Data**, riadok na chybu: dátum, zmena, čas, operátor (meno cez `findCardHolder`, raz na unikátnu kartu, inak číslo karty), PN, project, materiál, cavita, sekcia, group, detail. Názvy chýb po anglicky (report pre manažment).
- Hárok **Pareto**: detail chyby, počet, %, kumulatívne %. Výpočet cez `buildPareto` (počet chýb ako `scrap`, `rebuild` = 0, všetky riadky, bez „Others“) alebo malá čistá funkcia v `src/lib/cun/`, ak by `buildPareto` nesedel.
- Názov súboru `cun-nok_<dátum>_<zmena>.xlsx`, odpoveď cez `xlsxResponse`.
- Logovanie exportu cez `writeToLogger` ako v `scrapRecords/export` (nesmie blokovať stiahnutie).
- Odkaz na `/cun/report` zo stránky `/cun` (nenápadný, pre inžinierov). Texty `cun.report.*` vo všetkých 4 slovníkoch.

Pareto v appke sa v tomto tikete nerobí (pozri [05](05-pareto-in-app.md)).

## Akceptačné kritériá

- [x] Export nočnej zmeny dňa D obsahuje záznamy D 22:00 – D+1 05:59.
- [x] Data: jeden riadok na chybu, diel s 3 chybami = 3 riadky s rovnakým PN a cavitou.
- [x] Pareto: zoradené zostupne, kumulatívne % končí na 100.
- [x] Prázdna zmena: súbor s hlavičkami, bez chyby.
- [x] Neplatný `date` / `shift` → 400.
- [x] Testy s mockovaným Prisma klientom v `tests/cun/report-export.test.ts`.
- [x] `cd Scrapify && npm run check`, `npm run test` a `npm run lint` prejdú. (`npm run lint` padá na ~114 starších chybách v nezmenených súboroch; zmenené súbory sú čisté.)

## Komentáre

- 2026-12-09 (používateľ): `buildXlsxSheets` v zdieľanom `xlsx.server.ts` schválené. Obdobie v MVP = dátum + zmena (aj „celý deň“), rozsah dátumov neskôr. `/cun/report` a export bez prihlásenia, rovnako ako export Scrap records.
- 2026-12-09 (Claude): celý deň = D 06:00 – D+1 06:00 (všetky tri zmeny dňa D). Pareto počíta vlastná `buildDefectPareto` v `src/lib/cun/report.ts`, lebo `buildPareto` leží v `routes/` a `lib` z `routes` neimportuje. Export sa loguje ako `entityType: 'CunNokPart'` (pridané do `LoggerEntityType`).
- 2026-12-09 (Claude): po `db push` overený export nočnej zmeny (Data aj Pareto), prázdna zmena a 400 pri neplatnom dátume. Na želanie používateľa pribudol stĺpec Card ID (číslo) za Operator; Operator obsahuje len meno.
