# 03 – Vyhľadávanie part numbers z iných projectov

Status: done
Rodič: [spec.md](../spec.md)
Blokované: [02](02-load-and-edit-display.md) (riadok cross-project part numbera)

## Čo postaviť

**Server: nová form action `searchParts` na stránke part groups:**
- Rovnaká kontrola roly ako ostatné actions part groups (`ADMIN`, `MODERATOR`).
- Vstup: hľadaný text a project part group.
- Text sa orezá o medzery. Pri menej ako 3 znakoch action vráti prázdny výsledok bez dotazu do DB.
- Hľadá sa v `vParts.Material` aj `vParts.Description` cez `toFuzzyPattern`.
- Vylúčia sa záznamy s `Project` rovným projectu part group.
- Najviac 50 záznamov zoradených podľa `Material`.
- Výstup na riadok: `id` (part number), `Material`, `Description`, `Side`, `Project` a `name` v tvare `part number - popis - side [project]`.

**Formulár part group:**
- Pod zoznam part numbers pribudne vyhľadávacie pole s tlačidlom Search, spúšťa sa aj Enterom, nie pri každom písmene.
- Zoznam výsledkov. Klient cez `$derived` vyradí part numbers, ktoré už part group má.
- Výber výsledku pridá nový riadok cross-project part numbera (z tiketu 02).
- Ak je vyplnená QAD identity, Search je vypnutý a pri ňom je krátka poznámka prečo.
- Stav načítania a prázdny výsledok („nič sa nenašlo“) sú viditeľné.
- Iba existujúce komponenty a sémantické tokeny. Ak by bol potrebný nový univerzálny komponent, najprv ho navrhni v chate.

Dizajn vyhľadávacieho poľa a zoznamu výsledkov sa ešte upresní. Pred UI časťou sa opýtaj.

## Akceptačné kritériá

- [x] Menej ako 3 znaky (aj po orezaní): prázdny výsledok, `vParts` sa nedotazuje.
- [x] Výsledky obsahujú zdrojový project a `name` v tvare `part number - popis - side [project]`.
- [x] Výsledkov je najviac 50.
- [x] Bez povolenej roly: forbidden ako pri ostatných actions.
- [x] Vo formulári sa neponúkajú part numbers, ktoré už part group má.
- [x] Vybraný výsledok sa pridá ako riadok so štítkom projectu.
- [x] S vyplnenou QAD identity je Search vypnutý s poznámkou.
- [x] Testy action v `tests/` s mockovaným Prisma klientom.
- [x] UI overené ručne v prehliadači (Playwright zatvoriť po overení).
- [x] `cd Scrapify && npm run check` a testy prejdú.

## Poznámky

- Výsledky zahŕňajú aj part numbers bez projectu (v `name` ako `[No project]`), v súlade s pravidlom z tiketu 01.
- Vyhľadávanie je v zbaliteľnej sekcii „Cross-project part number“ (`<details>`), ktorá sa po výbere výsledku zbalí. Výsledky sú v `Combobox`; po vypnutí vyhľadávania sa text výsledkov vynuluje.
- Hľadanie part numbera z vlastného projectu vráti „No part numbers found“ (overené v prehliadači).
- Test: `tests/partgroup-search-parts.test.ts`.
