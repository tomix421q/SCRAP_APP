# 03 – Preklad hlášok zo servera a validácií

Status: done
Rodič: [spec.md](../spec.md)
Blokované: [01](01-i18n-infrastructure.md)

## Čo postaviť

- `message` a `error` vo form actions a load funkciách `scandmclabel/+page.server.ts` (~60 riadkov) prekladať podľa `event.locals.locale`.
- Hlášky z `$lib/server/operatorLabelAccess.ts`, ktoré sa zobrazia na Assembly scan.
- Zod validácie v `$lib/utils/zod`, ktoré používa Assembly scan (napr. „Množstvo musí byť kladné číslo.“, „DMC kód je povinný“). Pozor: ak tú istú schému používa aj admin, správanie adminu sa nesmie zmeniť. Zvoľ riešenie (napr. schéma ako funkcia jazyka alebo preklad chyby podľa kódu) a navrhni ho pred implementáciou.
- Hlášky s parametrami (`barcode`, `holderName`, `label.code`) cez parametre `t()`, nie skladaním reťazcov.

## Akceptačné kritériá

- [x] V EN režime sú všetky hlášky po skenovaní, uložení a pri chybe validácie anglicky.
- [x] V SK režime sú hlášky rovnaké ako dnes (zjednotené na vykanie).
- [x] Hlášky v admine sa nezmenili.
- [x] Testy prekladu aspoň pre jednu action s parametrom a jednu Zod chybu v oboch jazykoch, s mockovaným Prisma klientom.
- [x] `npm run check` a testy prejdú.
