# 01 – Statický katalóg CUN: chyby, PN, zmeny

Status: done
Rodič: [spec.md](../spec.md)
Blokované: —

## Čo postaviť

Nový súbor `Scrapify/src/lib/cun/catalog.ts` (bez závislosti na Prisma a SvelteKit, aby ho mohol importovať klient aj server). Obsah podľa sekcií Katalóg, PN a Zmena v spec:

- **Katalóg chýb `CUN_DEFECT_GROUPS`:** 10 groups v poradí zo spec. Group má `key`, názov pre `sk | en | ne | uk` a voliteľné `details`. Detail má `key`, názov pre 4 jazyky a voliteľné `image?: string` (súbor v `static/cun/defects/`, v MVP prázdne). Group bez detailov tiež má voliteľné `image`.
  - SK názvy podľa stĺpca SK v spec (napr. detail „Bublina pozdĺž švu“), EN pravopisne správne (Pressmark, Open wrapped edges, Interrupted cycle, Vertical surface, Contamination under skin). NE a UK preklad pripraví agent, v komentári poznámka „to be verified by operators“.
- **Kľúč chyby:** `<group>` alebo `<group>.<detail>` (napr. `bubble.alongSeam`, `orangeSkin`). Odvodený typ `CunDefectKey` (union literálov) a zoznam `CUN_DEFECT_KEYS`.
- **PN `CUN_PART_NUMBERS`:** 4 známe PN (W520, X540 × SOFTORINO, NAPPA). V530 zatiaľ chýba: komentár `// TODO: V530 part numbers (vParts / BOM)`, žiadne zástupné hodnoty.
- **Sekcie `CUN_SECTIONS`:** `L | M | R` s farbou plochy (červená, modrá, žltá) a hranicami v % šírky (L 0–17, M 17–84, R 84–100).
- **Zmeny `CUN_SHIFTS`:** ranná 06–14, poobedná 14–22, nočná 22–06.

Čisté funkcie (typovo bezpečné, bez `any`):

- `findCunPart(partNumber)` → `{ partNumber, project, material } | null`, presná zhoda bez ohľadu na veľkosť písmen a medzery na okrajoch.
- `parseDefectKey(key)` → `{ group, detail } | null` (neplatný kľúč = `null`), `defectGroupOf(key)`.
- `defectLabel(key, locale)` → „Group – Detail“ / názov group v danom jazyku.
- `shiftOf(date)` → `{ shift, shiftDate }`; nočná zmena patrí k dátumu svojho začiatku (02:00 dňa D → nočná, `shiftDate` D−1).
- `shiftRange(shiftDate, shift)` → `{ from, to }` pre filter v DB.

**Čas v DB:** `createdAt` má `@default(dbgenerated("GETDATE()"))`, teda lokálny čas uložený bez časovej zóny; Prisma ho vráti ako `Date`, kde lokálny čas je v UTC poliach. `shiftOf` a `shiftRange` preto pracujú s UTC poľami (`getUTCHours`, `Date.UTC`). Pred implementáciou over, ako to rieši existujúci kód (filtre Scrap records / dashboard), a drž sa toho istého pravidla.

Pred písaním logiky skontroluj `@/utils` (`partLookup.ts`, `index.ts`).

## Akceptačné kritériá

- [x] `findCunPart('my0617711-9l41 ')` → X540 / SOFTORINO; neznámy PN → `null`.
- [x] Každý kľúč v `CUN_DEFECT_KEYS` prejde `parseDefectKey`; `bubble`, `orangeSkin.x`, `foo` → `null` (group s detailmi sa nedá uložiť bez detailu).
- [x] Každá group aj detail má neprázdny názov vo všetkých 4 jazykoch (test).
- [x] `shiftOf`: 05:59 → nočná predošlého dňa, 06:00 → ranná, 13:59 → ranná, 14:00 → poobedná, 22:00 → nočná toho dňa, 23:59 → nočná toho dňa.
- [x] `shiftRange` nočnej zmeny: D 22:00 až D+1 06:00 (koniec exkluzívne).
- [x] Testy v `Scrapify/tests/cun/catalog.test.ts`, import cez `@/cun/catalog`.
- [x] `cd Scrapify && npm run check` a `npm run test` prejdú.

## Komentáre

- 2026-12-09 (Claude): názvy detailov sú krátke vo všetkých jazykoch (SK „Pozdĺž švu“, EN „Along the seam“), celý názov skladá `defectLabel` („Bublina – Pozdĺž švu“). Plný SK názov zo spec ako názov detailu by dal „Bublina – Bublina pozdĺž švu“. `shiftDate` je reťazec `YYYY-MM-DD`, `shiftRange` pri neplatnom dátume hodí `RangeError`.
- 2026-12-09 (Claude): PN doplnené a opravené podľa view `vParts`: W520 a X540 boli v spec prehodené (MY0575474, MY0605504 = X540; MY0617711, MY0619668 = W520), V530 = MY1200623-9K21 / -7R67 / -3D16 / -1C88, len NAPPA. Čaká na potvrdenie Rastom.
