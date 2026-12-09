# 02 – Prisma modely CunNokPart a CunNokDefect

Status: done
Rodič: [spec.md](../spec.md)
Blokované: —

## Čo postaviť

Do `Scrapify/prisma/schema.prisma` pridať na koniec súboru, v samostatnom bloku s komentárom `// --- CUN NOK module (temporary, remove together with src/lib/cun and src/routes/(Client)/cun) ---`, dva modely presne podľa sekcie „Schéma DB“ v spec: `CunNokPart` a `CunNokDefect`.

- Žiadny existujúci model sa nemení (žiadne relácie na `User`, `ScrapRecord`, `PartGroup`).
- `npx prisma format` a `npx prisma generate` sú povolené (nesiahajú na DB).
- **`prisma db push`, `migrate` ani `db execute` agent NESPÚŠŤA.** `db push` robí používateľ po zálohe.

## Akceptačné kritériá

- [x] Modely sú v `schema.prisma` v označenom bloku, `prisma format` nič nemení.
- [x] `prisma generate` prejde a klient má `cunNokPart` a `cunNokDefect`.
- [x] `cd Scrapify && npm run check` prejde.
- [x] Odovzdanie obsahuje diff schémy a vetu pre používateľa: „Schéma čaká na `db push` po zálohe.“

## Komentáre

- 2026-12-09 (Claude): modely pridané, `format` bez zmien, `generate` prešiel. Schéma čaká na `db push` po zálohe.
