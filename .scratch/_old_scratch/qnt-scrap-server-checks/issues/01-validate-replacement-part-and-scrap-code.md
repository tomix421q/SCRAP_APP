# Kontrola replacement part a scrap code pri uložení quantity scrapu

Status: done (2026-12-12; testy v `tests/quantity-scrap-checks.test.ts`)

## Problém

Pri uložení scrapu a rebuildu server kontroluje, či `replacementPartMaterial` patrí do `materials` part group a či zvolený scrap code patrí do `scrapCodes` part group (`Scrapify/src/routes/(Client)/scandmclabel/+page.server.ts`, akcia pre scrap/rebuild).

Akcia `saveQuantityScrap` kontroluje iba quantity scrap label, allowed label operatora a to, či part group patrí pod label. Do `ScrapRecord` potom zapíše `replacementPartMaterial`, `scrapCode` a `scrapCodeDescription` tak, ako prišli z formulára, bez porovnania s part group.

Chybu nespôsobuje zavedenie cross-project part number, existuje už dnes. Našla sa pri analýze dopadu cross-project part number.

## Riešenie

V `saveQuantityScrap` pred `createMany` doplniť pre každý riadok `scrapPayload` rovnaké kontroly ako pri scrape:

- `replacementPartMaterial` musí byť v `materials` part group riadku, inak 400 s `server.invalidReplacementMaterial`.
- `selectedScrapCode` musí byť v `scrapCodes` part group riadku, inak 400 s `server.scrapCodeNotAssigned`.
- Popis scrap codu (`scrapCodeDescription`) sa berie z DB (`PartGroupScrapCodes.description`), nie z formulára.

Načítanie labelu už `materials` aj `scrapCodes` obsahuje, nový dotaz do DB netreba.

## Akceptačné kritériá

- [x] Quantity scrap s part numberom, ktorý nie je v part group riadku, vráti 400 a nič sa neuloží.
- [x] Quantity scrap so scrap codom, ktorý nie je v part group riadku, vráti 400 a nič sa neuloží.
- [x] Platný quantity scrap sa uloží ako doteraz; `scrapCodeDescription` pochádza z DB.
- [x] Testy s mockovaným Prisma klientom v `tests/` (žiadny zápis do produkčnej DB).
