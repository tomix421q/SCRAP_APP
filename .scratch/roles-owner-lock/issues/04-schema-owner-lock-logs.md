# 04: Schéma: vlastník, zámok a logy

**What to build:** Schéma DB pozná vlastníka a zámok part group a labelu, popis v logu, index na čase logu a logy, ktoré prežijú zmazanie operátora alebo usera. Claude iba upraví `schema.prisma`, spustí `prisma generate` a ukáže SQL z `prisma migrate diff` (iba čítanie DB). `db push` spustí používateľ po zálohe.

**Blocked by:** None (can start immediately).

**Status:** done

- [x] `PartGroup` a `LabelGroup`: nullable `ownerId` (FK na `User`, `onDelete: NoAction`, `onUpdate: NoAction`), `isLocked Boolean @default(false)` a index na `ownerId`.
- [x] `User`: spätné relácie na vlastnené part groups a labely.
- [x] `ActivityLogs`:
  - nullable `description` (NVarChar, cca 200),
  - `@@index([timestamp])`,
  - relácie na `User` a `Operator` s `onDelete: SetNull`.
- [x] SQL z `migrate diff` obsahuje iba pridanie stĺpcov, indexov a výmenu FK, žiadny `DROP` stĺpca ani tabuľky.
- [x] Claude nespúšťa `db push`, `migrate` ani `db execute`.
- [x] `npm run check` a `npm run test` prejdú s vygenerovaným klientom (overí sa spolu s 01).
- [x] Používateľ potvrdil `db push` na produkčnej DB (2026-12-10, bez chýb).
