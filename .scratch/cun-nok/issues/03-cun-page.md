# 03 – Stránka /cun: sken, kroky, uloženie NOK dielu

Status: done
Rodič: [spec.md](../spec.md)
Blokované: [01](01-catalog.md), [02](02-prisma-models.md) (na beh proti DB aj `db push` od používateľa)

## Čo postaviť

Celý zápis od prihlásenia po uložený diel, podľa sekcií Prihlásenie, Sken, Kroky, Ukladanie, Jazyky a Menu v spec. Všetko v `Scrapify/src/routes/(Client)/cun/` a `Scrapify/src/lib/cun/`.

### Route
- `cun/+layout.server.ts` a `cun/+layout.svelte`: `provideI18n` ako v `scandmclabel/` (vlastná kópia, nie zdieľaná zmena).
- `cun/+page.svelte` + `cun/_components/` (kroky ako malé komponenty) + stav v `cun/_components/CunNokDraft.svelte.ts` (trieda s `$state` / `$derived`, bez `$effect` na synchronizáciu).
- `cun/+page.server.ts`: jedna form action `save`.

### UI
- Prihlásenie: existujúci `OperatorLogin` (+ `LanguageSwitcher`, ktorý už obsahuje). Bez karty je sken zablokovaný.
- Sken: input so zameraním po načítaní a po uložení; PN cez `extractPartNumber` a `findCunPart`. Neznámy PN → hláška `cun.unknownLabel`, nič sa nezačne. Po skene sa zobrazí PN, project a materiál.
- Kroky: Cavita (● / ●●) → Sekcia (foto dielu s plochami L / M / R podľa `CUN_SECTIONS`) → Group (mriežka 5 × 2) → Detail (len ak group má detaily). Group bez detailu pridá chybu hneď.
- Po pridaní chyby: zoznam pridaných chýb navrchu (sekcia + názov chyby, „×“ odoberie) a tlačidlá **Ďalšia chyba** (späť na Sekcia, cavita ostáva) a **Uložiť**.
- **Späť** na každom kroku o krok späť.
- Tá istá chyba (sekcia + kľúč) sa nedá pridať dvakrát (tlačidlo je neaktívne alebo hláška).
- Nový sken počas rozpracovaného dielu: rozpracovaný diel sa ticho zahodí (bez uloženia) a začne sa nový (platný PN). Neznámy PN rozpracovaný diel nezahodí.
- Po uložení toast `cun.saved` a návrat na sken.
- Veľké dotykové plochy (min. cca 64 px, ovládanie v rukaviciach), sémantické tokeny témy (`bg-card`, `text-muted-foreground`, …), žiadne priame farby okrem farieb sekcií z katalógu (inline štýl z `CUN_SECTIONS`). Generiká a pretypovania iba v `<script lang="ts">`.
- Foto dielu: `static/cun/cun-dielec-foto.png` (zdroj `.scratch/cun-nok/assets/cun-dielec-foto.png`, pred skopírovaním zmenšiť na rozumnú veľkosť, originál má 1,1 MB).

### Uloženie (`save`)
- Zod schéma v `src/lib/cun/saveSchema.ts`: `scan` (neprázdny, max 128), `operator` (číslo karty), `cavity` 1 | 2, `defects` (JSON pole, min 1) s `section` ∈ L | M | R a `defectKey` ∈ `CUN_DEFECT_KEYS`; duplicita (sekcia + kľúč) je chyba.
- PN, project a materiál server určí znova z `scan` cez `findCunPart`; neznámy PN → 400.
- `prismaClient.cunNokPart.create` s vnorenými `defects.create` (jedna transakcia). Chyba DB → 500 s preloženou hláškou, bez polovičného zápisu.
- `createdBy` = číslo karty z formulára (rovnako ako Assembly scan).

### Jazyky a menu
- Texty UI ako `cun.*` kľúče v `sk.json`, `en.json`, `ne.json`, `uk.json` (typ `MessageKey` vynúti všetky jazyky).
- `hooks.server.ts`: `<html lang>` aj pre `/cun` (rozšíriť podmienku `isAssemblyScan`).
- `navConst.ts`: položka **CUN NOK** (`url: '/cun'`), viditeľná pre všetkých.

## Akceptačné kritériá

- [x] Bez prihlásenej karty sa nedá skenovať.
- [x] Neznámy PN ukáže hlášku a nezačne diel.
- [x] Flow sken → cavita → sekcia → group → (detail) → uložiť funguje; viac chýb na diel; „×“ odoberie chybu; „Späť“ funguje na každom kroku. (Po `db push` overené aj uloženie a export, 2026-12-09.)
- [x] Duplicitnú chybu nejde pridať.
- [x] Server action: test s mockovaným Prisma klientom (`tests/cun/save-action.test.ts`, prior art `tests/save-scrap-schema.test.ts`, `tests/scandmclabel-server-messages.test.ts`): platný zápis zavolá `create` s defects; neznámy PN, cavita 3, prázdne defects, neplatný kľúč, `bubble` bez detailu a duplicita → 400 bez `create`.
- [x] Test stavu `CunNokDraft` (`tests/cun/draft.svelte.test.ts`): kroky, Ďalšia chyba ponechá cavitu, odobratie chyby, duplicita.
- [x] Prepínač jazyka mení texty aj názvy chýb.
- [x] Vizuálna kontrola v prehliadači (dev server, Playwright zatvoriť po kontrole). Uloženie proti DB až po `db push` používateľom.
- [x] `cd Scrapify && npm run check`, `npm run test` a `npm run lint` prejdú. (`npm run lint` padá na ~114 starších chybách v nezmenených súboroch; zmenené súbory sú čisté.)

## Komentáre

- 2026-12-09 (používateľ): nový sken počas rozpracovaného dielu ho ticho zahodí, bez dialógu.
- 2026-12-09 (Claude): `OperatorLogin` dostal voliteľný prop `redirectTo` (default `/scandmclabel`), inak by po prihlásení na `/cun` presmeroval do Assembly scan. Po review: neskorá odpoveď uloženia nezahodí ďalší naskenovaný diel (`draft.id`), chyba uloženia patrí jednému dielu, po odhlásení sa diel skryje (`draft.operator`). Prihlásenie ako modal používateľ zamietol (netreba).
- 2026-12-09 (Claude): po `db push` overené uloženie dielu s 2 chybami. Scan a operátor vedľa seba ako v Assembly scan. Uloženie overí kartu v registri (`findCardHolder`, inak 403) ako Assembly scan.
