# 01 – Čistá logika part lookup

Status: done
Rodič: [spec.md](../spec.md)
Blokované: —

## Čo postaviť

Čisté, generické a typovo bezpečné funkcie v `$lib/utils` (najprv skontroluj, či podobná logika už neexistuje):

- `extractPartNumber(scan: string): string`: úsek medzi 1. a 2. `;`. Bez druhej `;` všetko za prvou `;`, bez `;` celý text. Výsledok orezaný o medzery.
- `findGroupsByPartNumber(groups, partNumber)`: vráti part groups, ktorých `materials` obsahujú presnú zhodu `material` bez ohľadu na veľké a malé písmená. Generická nad tvarom `{ materials: { material: string }[] }`. Prázdny part number vráti prázdne pole.

## Akceptačné kritériá

- [x] `BL;MY0649539-9K21;[S22165786]` → `MY0649539-9K21`.
- [x] `MY0649539-9K21` (bez `;`) → `MY0649539-9K21`, ` my0649539-9k21 ` → orezané.
- [x] `BL;MY0649539-9K21` (iba jedna `;`) → `MY0649539-9K21`.
- [x] Prázdny vstup a `;;` → `''`.
- [x] Hľadanie: presná zhoda bez ohľadu na veľkosť písmen. `MY0649539` nenájde `MY0649539-9K21`.
- [x] Hľadanie: part number vo dvoch part groups vráti obe.
- [x] Testy v `tests/` (import cez alias `$lib/...`).
- [x] `npm run check` a testy prejdú.

## Comments

- Implementované v `Scrapify/src/lib/utils/partLookup.ts`, testy v `Scrapify/tests/part-lookup.test.ts`.
