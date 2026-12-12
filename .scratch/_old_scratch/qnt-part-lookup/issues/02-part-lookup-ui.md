# 02 – Part lookup v quantity scrap

Status: done
Rodič: [spec.md](../spec.md)
Blokované: [01](01-part-lookup-logic.md)

## Čo postaviť

- `ScrapManager.svelte.ts`:
  - stav part lookup: zhodné `groupId`, príznak „nič sa nenašlo“ (`$state`). Zobrazené qnt riadky cez `$derived`, nie manuálnu synchronizáciu v `$effect`.
  - metóda `lookupPart(scan)`: zavolá `extractPartNumber` a `findGroupsByPartNumber` a v zhodných riadkoch vyberie part number (pravidlo nižšie).
  - pri inom part number v riadku: prepíše `replacementPartMaterial`, `quantity = 0`, zruší `selectedScrapCode`. Pri rovnakom alebo prázdnom iba vyberie part number.
  - `clearPartLookup()`: zruší filter a hlášku, nemaže hodnoty riadkov.
  - reset po uložení payloadu a pri resete stránky vyčistí aj part lookup.
  - zobrazené karty pri aktívnom part lookup: zhodné + `isQntRowStarted`. Bez part lookup: všetky.
  - `relevantPayload` a uloženie sa nemenia (ukladajú sa aj skryté kompletné riadky).
- `QuantityScrap.svelte`:
  - nad mriežkou input (existujúci `ui/input`, placeholder „Vyhľadaj diel“) a tlačidlá **Hľadať** a **Vymazať** (existujúci `ui/button`, sémantické tokeny).
  - Enter v inpute alebo Hľadať spustí `lookupPart`. Potom ostane fokus v inpute s označeným textom.
  - Vymazať vyčistí input a zavolá `clearPartLookup`.
  - hláška „Žiadna part group s týmto dielom sa nenašla“ (`text-muted-foreground` alebo `text-destructive`).
  - mriežka iteruje zobrazené riadky namiesto celého `scrapPayload`.

## Akceptačné kritériá

- [x] Sken `BL;MY0649539-9K21;[S22165786]` + Enter zobrazí iba part group s týmto part number a part number je v comboboxe vybraný.
- [x] Rozpracované karty ostanú viditeľné aj po skene iného dielu.
- [x] Sken iného part number tej istej part group prepíše part number a vynuluje množstvo aj scrap code. Rovnaký part number nič nezmení.
- [x] Neznámy part number zobrazí hlášku a iba rozpracované karty.
- [x] Vymazať zobrazí všetky karty a hodnoty ostanú.
- [x] Uloženie uloží všetky kompletné riadky, aj skryté. Potom sa input aj filter vyčistia.
- [x] Scrap a rebuild mód bez zmeny.
- [x] Testy `ScrapManager` (part lookup, pravidlo prepísania, reset) v `tests/`.
- [x] `npm run check` a testy prejdú.

## Comments

- Logika v `ScrapManager.svelte.ts` (`lookupPart`, `clearPartLookup`, `displayedQntRows`), UI v `QuantityScrap.svelte`, testy v `tests/scrap-manager-part-lookup.svelte.test.ts`.
- Vizuálne v prehliadači neoverené (iba testy a `npm run check`).
