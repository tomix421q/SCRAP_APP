# 02 – Zobrazenie cross-project part numbers pri edite

Status: done
Rodič: [spec.md](../spec.md)
Blokované: —

## Čo postaviť

**Server (`load` stránky part groups):**
- Okrem part numbers projectu part group vráti `load` aj zoznam cross-project part numbers part groups na aktuálnej stránke: `Material`, `Description`, `Side`, `Project` z `vParts`.
- Ide o part numbers z `materials` načítaných part groups, ktoré sú vo `vParts` vedené pod iným projectom než ich part group. Stačí jeden dotaz `vParts` s `Material in [...]`.

**Formulár part group:**
- Riadok cross-project part numbera v zozname part numbers:
  - zobrazuje `part number - popis - side`, štítok so zdrojovým projectom (napr. `205`) a tlačidlo X,
  - nemá combobox,
  - posiela sa v rovnakom zozname `partNumbers` ako ostatné part numbers.
- Pri edite sa cross-project part numbers zobrazia takto, nie ako prázdne „Select part“. Dnes ich combobox nenájde v `dataBox`.
- Ak má part group aspoň jeden cross-project part number, pole QAD identity je vypnuté a prázdne.
- Rozlíšenie riadkov a stav QAD identity riešiť cez `$derived`, nie cez synchronizáciu v `$effect`.
- Iba existujúce komponenty a sémantické tokeny. Ak by bol potrebný nový univerzálny komponent (napr. štítok), najprv ho navrhni v chate.

Dizajn štítku projektu sa ešte upresní. Pred UI časťou sa opýtaj.

## Akceptačné kritériá

- [x] `load` vráti `Description`, `Side` a `Project` cross-project part numbers part groups na stránke; part group bez nich nepridá nič.
- [x] Edit part group s cross-project part numberom ho zobrazí so štítkom projectu a popisom.
- [x] Uloženie editu bez zmeny cross-project part numbers zachová.
- [x] Tlačidlo X cross-project part number odstráni.
- [x] S cross-project part numberom je QAD identity vypnutá a prázdna.
- [x] Test `load` v `tests/` s mockovaným Prisma klientom.
- [x] UI overené ručne v prehliadači (Playwright zatvoriť po overení).
- [x] `cd Scrapify && npm run check` a testy prejdú.

## Poznámky

- Riadok cross-project part numbera používa `Combobox` v novom režime iba na čítanie (`readonlyText` + snippet `trailing`), nie nový komponent. Štítok projectu je `Badge` vo farbe quantity scrap (`chart-2`), bez projectu „No project“.
- Doplnené po špecifikácii: ak má part group cross-project part number, voľby re-build a scrap mode sú pod prekryvom a neklikateľné (`inert`) a pri uložení sa posielajú ako vypnuté.
- Overenie v prehliadači prebehlo bez zápisu do produkčnej DB: zápisy boli zachytené a dáta part group podvrhnuté v odpovedi `load`. Správanie skenu Assembly s takou part group sa v praxi neoverilo.
- Test: `tests/partgroup-cross-project-load.test.ts`.
