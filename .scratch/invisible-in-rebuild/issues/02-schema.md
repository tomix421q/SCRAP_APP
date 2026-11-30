# 02 – Schéma: invisibleInRebuild na PartGroup

Status: done
Rodič: [spec.md](../spec.md)
Blokované: —

## Čo postaviť

- `Scrapify/prisma/schema.prisma`, model `PartGroup`: `invisibleInRebuild Boolean @default(false)`.
- `npx prisma generate` (lokálne, bez zápisu do DB).
- **Žiadny `db push`.** Zmenu odovzdať používateľovi, `db push` spustí sám po zálohe.

## Akceptačné kritériá

- [x] Schéma obsahuje `invisibleInRebuild` s defaultom `false`.
- [x] `prisma validate` a `prisma generate` prejdú.
- [x] `npm run check` prejde.
- [x] Používateľ potvrdil `db push`.

## Comments

- 2026-11-30: Pole pridané do `schema.prisma`, `prisma validate` a `prisma generate` prešli, `npm run check` bez chýb. Testová fixture v `scrap-manager-other-component.svelte.test.ts` doplnená o `invisibleInRebuild: false`. Čaká sa na `db push` od používateľa (po zálohe).
- 2026-11-30: Používateľ spustil `db push`, tiket uzavretý.
