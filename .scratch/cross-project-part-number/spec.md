# Cross-project part number v part group

Status: done

## Problém

Niektoré komponenty sú univerzálne, napríklad clipy. Firemná DB (`vParts`) ich vedie pod jediným projectom, napr. 205, a to sa zmeniť nedá. Ten istý clip sa však reálne používa aj na labeloch iných projectov (540, 214, 520).

Inžinier vytvára part group v projekte X540 a vo formulári vidí iba part numbers z `vParts` projektu X540, lebo combobox načíta part numbers iba podľa projectu part group. Clip vedený pod 205 tam preto nemá ako pridať. Pre quantity scrap clipov v X540 ho pritom potrebuje.

Zmena project part group nepomôže: project je po vytvorení zamknutý a scrap codes aj labely sa viažu na project part group.

## Riešenie

Vo formulári part group pribudne pod existujúci combobox part numbers **vyhľadávanie part numbers z iných projectov**:

- inžinier napíše časť part numbera alebo popisu a stlačí Search,
- aplikácia prehľadá celú `vParts` (približne 20 000 part numbers) a zobrazí zhody z ostatných projectov aj so zdrojovým projectom,
- vybraný part number sa pridá do part group ako **cross-project part number**.

Project part group sa nemení. Scrap codes aj labely ostávajú z projectu part group.

Part group s cross-project part numberom nesmie mať QAD identity. Platí to aj opačne: part group s QAD identity nesmie mať cross-project part number. Vďaka tomu je taká part group podľa existujúceho pravidla určená iba pre quantity scrap a operator ju pri scrape ani rebuilde nevidí.

## Pojmy

Pojmy sú v `GLOSSARY.md`:

- **Cross-project part number:** part number v part group, ktorý firemná DB vedie pod iným projectom než part group.
- **Part number:** v rámci jedného labelu patrí do jedinej part group, naprieč labelmi môže byť vo viacerých.
- **QAD identity:** part group bez nej je určená iba pre quantity scrap.

## User stories

1. Ako inžinier chcem v part group projektu X540 vyhľadať part number, ktorý je vo firemnej DB vedený pod iným projectom, aby som mohol do part group pridať univerzálny clip.
2. Ako inžinier chcem hľadať podľa časti part numbera, aby som nemusel poznať celé číslo.
3. Ako inžinier chcem hľadať aj podľa popisu, aby som clip našiel, aj keď nepoznám jeho part number.
4. Ako inžinier nechcem vedieť, pod ktorým projectom je clip vedený, aby som ho našiel bez toho, aby som prechádzal projekty jeden po druhom.
5. Ako inžinier chcem pri každom výsledku vidieť popis, side a zdrojový project, aby som vybral správnu variantu.
6. Ako inžinier chcem, aby sa vyhľadávanie spustilo až tlačidlom Search alebo Enterom, aby aplikácia nehľadala pri každom napísanom písmene.
7. Ako inžinier chcem, aby sa pri menej ako 3 znakoch nič nehľadalo, aby som nedostal tisíce nepoužiteľných výsledkov.
8. Ako inžinier chcem dostať najviac 50 výsledkov, aby bol zoznam prehľadný a stránka rýchla.
9. Ako inžinier nechcem vo výsledkoch vidieť part numbers projectu part group, lebo tie vyberám v existujúcom comboboxe.
10. Ako inžinier nechcem vo výsledkoch vidieť part numbers, ktoré už part group má, aby som jeden part number nepridal dvakrát.
11. Ako inžinier chcem, aby sa vybraný výsledok pridal ako nový riadok v zozname part numbers, aby som videl všetky part numbers part group na jednom mieste.
12. Ako inžinier chcem pri cross-project part numberi vidieť štítok so zdrojovým projectom (napr. `205`), aby som ho odlíšil od part numbers projectu part group.
13. Ako inžinier chcem cross-project part number odstrániť tlačidlom X ako ktorýkoľvek iný part number.
14. Ako inžinier chcem, aby sa cross-project part number nedal prepnúť cez combobox na part number projectu part group, aby som omylom nezmenil diel. Ak chcem iný, odstránim ho a vyhľadám znova.
15. Ako inžinier chcem pri edite part group vidieť cross-project part numbers aj s popisom a projectom, nie prázdne „Select part“, aby som vedel, čo part group obsahuje.
16. Ako inžinier chcem, aby sa pri uložení editu cross-project part numbers zachovali, ak som ich neodstránil.
17. Ako inžinier chcem, aby bolo pole QAD identity vypnuté a prázdne, keď má part group aspoň jeden cross-project part number, aby som nevytvoril scrap alebo rebuild part group s dielom iného projectu.
18. Ako inžinier chcem, aby bol Search vypnutý, keď je vyplnená QAD identity, a pri ňom krátka poznámka prečo, aby som vedel, že najprv musím QAD identity vymazať.
19. Ako inžinier chcem, aby server odmietol uloženie part group s QAD identity a cross-project part numberom a uviedol konkrétne part numbers, aby sa pravidlo nedalo obísť ani pri edite.
20. Ako inžinier chcem, aby part number, ktorý medzičasom zmizol z `vParts`, nezablokoval uloženie starej part group.
21. Ako inžinier chcem, aby scrap codes part group ostali z jej projectu aj pri cross-project part numberi, aby sa nemenila logika dôvodov.
22. Ako inžinier chcem part group s cross-project part numberom pridať iba na label jej projectu, ako doteraz.
23. Ako operator chcem v quantity scrape vidieť cross-project part number ako bežný part number part group, aby som nemusel nič nové riešiť.
24. Ako operator chcem cross-project part number nájsť cez part lookup (sken alebo napísanie part numbera), rovnako ako ostatné part numbers.
25. Ako operator nechcem part group s cross-project part numberom vidieť v scrap ani rebuild móde, lebo je určená iba pre quantity scrap.
26. Ako používateľ scrap records chcem, aby sa scrap record s cross-project part numberom rátal pod projectom part group (X540), nie pod zdrojovým projectom (205), aby štatistiky a filtre ostali podľa projektu výroby.
27. Ako user s rolou, ktorá part groups spravovať nesmie, nechcem mať prístup k vyhľadávaniu, rovnako ako k ostatným akciám part groups.

## Rozhodnutia o implementácii

### Bez zmeny schémy

- Zdrojový project cross-project part numbera sa **neukladá**. `PartGroupMaterial` ostáva bez zmeny a ukladá iba `material`.
- Project sa vždy odvodí z `vParts` podľa `Material`, ktorý je tam unikátny.
- Part number, ktorý vo `vParts` chýba, sa nepovažuje za cross-project part number.

### Vyhľadávanie: nová form action `searchParts` na stránke part groups

- Je to form action, nie samostatný API endpoint. Má rovnakú kontrolu roly ako ostatné actions part groups (`ADMIN`, `MODERATOR`).
- **Vstup:** hľadaný text a project part group.
- **Pravidlá:**
  - text sa orezá o medzery a pri menej ako 3 znakoch action vráti prázdny výsledok bez dotazu do DB,
  - hľadá sa v `vParts.Material` aj `vParts.Description` rovnakým fuzzy vzorom ako inde v aplikácii (`toFuzzyPattern`),
  - vylúčia sa záznamy s `Project` rovným projectu part group,
  - vráti sa najviac 50 záznamov zoradených podľa `Material`.
- **Výstup** (jeden riadok):

  | Pole | Obsah |
  |---|---|
  | `id` | part number |
  | `Material` | part number |
  | `Description` | popis z `vParts` |
  | `Side` | side z `vParts` |
  | `Project` | zdrojový project |
  | `name` | text na zobrazenie: `part number - popis - side [project]` |

- Vyradenie part numbers, ktoré už part group má, robí klient (`$derived` nad výsledkami a vybranými part numbers), rovnako ako dnes pri comboboxe.

### Načítanie stránky (`load`)

- Okrem part numbers projectu part group vráti `load` aj údaje cross-project part numbers part groups na aktuálnej stránke: `Material`, `Description`, `Side`, `Project` z `vParts`.
- Ide o part numbers z `materials` týchto part groups, ktoré sú vo `vParts` vedené pod iným projectom. Stačí na to jeden dotaz `vParts` s `Material in [...]`.
- Formulár ich pri edite použije na zobrazenie riadku so štítkom projectu.

### Uloženie (`createPartGroup`, `editGroup`)

- Nová serverová kontrola: ak je vyplnená QAD identity, žiadny part number part group nesmie byť vo `vParts` vedený pod iným projectom než part group.
  - Porušenie: 400 s chybou pri poli QAD identity, ktorá vymenuje dotknuté part numbers a ich projecty. Nič sa nezapíše a fotka sa neuloží.
  - Part number chýbajúci vo `vParts` kontrolu prejde.
- Žiadna iná kontrola part numbers voči `vParts` sa nepridáva. Server ani naďalej nekontroluje, či part number existuje.
- Scrap codes sa ďalej dohľadávajú iba v projecte part group.
- Zámok projectu part group ostáva bez zmeny.

### Formulár part group

- Existujúci combobox part numbers projectu part group ostáva bez zmeny.
- Pod zoznam part numbers pribudne vyhľadávacie pole s tlačidlom Search (spúšťa sa aj Enterom) a zoznam výsledkov. Výber výsledku pridá nový riadok do zoznamu part numbers.
- Riadok cross-project part numbera:
  - zobrazuje `part number - popis - side`, štítok so zdrojovým projectom a tlačidlo X,
  - nemá combobox,
  - posiela sa na server v rovnakom zozname `partNumbers` ako ostatné part numbers.
- Pole QAD identity je vypnuté a prázdne, kým je v zozname aspoň jeden cross-project part number.
- Search je vypnutý, kým je vyplnená QAD identity, a pri ňom je krátka poznámka prečo.
- Používajú sa existujúce komponenty a sémantické tokeny projektu. Presný dizajn vyhľadávania a štítku sa ešte upresní.

### Bez zmeny

- **Assembly scan** (scrap, rebuild, quantity scrap), payloady, part lookup, scrap records, filtre a export.
- Analýza ukázala, že project sa na part numbere v týchto miestach nekontroluje. Replacement part sa porovnáva iba s `materials` part group a project scrap recordu sa berie z part group.
- Uloženie labelu ďalej vyžaduje part groups z rovnakého projectu ako label.

## Rozhodnutia o testovaní

- **Čo testujeme:** iba vonkajšie správanie actions a `load`, teda návratovú hodnotu, status a to, či sa niečo zapísalo do DB. Netestujeme tvar Prisma dotazov.
- **Prisma klient je vždy mockovaný.** Testy nikdy nesiahnu na produkčnú DB.
- Testy patria do `tests/`. Prior art: `tests/partgroup-project-lock.test.ts`, `tests/partgroup-invisible-in-rebuild.test.ts`, `tests/partgroup-hidden-in-scrap.test.ts` (actions part group s mockom Prisma a auth).

**Seam 1: `createPartGroup` a `editGroup`**
- Vyplnená QAD identity a part number vo `vParts` pod iným projectom: 400, chyba obsahuje part number a project, `create` ani `update` sa nezavolá.
- Prázdna QAD identity a cross-project part number: uloží sa.
- Vyplnená QAD identity a part number chýbajúci vo `vParts`: uloží sa.
- Vyplnená QAD identity a iba part numbers projectu part group: uloží sa ako doteraz.

**Seam 2: `searchParts`**
- Menej ako 3 znaky (aj po orezaní medzier): prázdny výsledok a `vParts` sa nedotazuje.
- Výsledky obsahujú zdrojový project a `name` v tvare `part number - popis - side [project]`.
- Výsledok má najviac 50 riadkov.
- Bez povolenej roly: forbidden ako pri ostatných actions.

**Seam 3: `load`**
- Part group na stránke s cross-project part numberom: `load` vráti jeho `Description`, `Side` a `Project`.
- Part group bez cross-project part numbers: zoznam cross-project part numbers je prázdny.

UI (štítok projektu, vypnuté pole QAD identity, vypnutý Search) sa testami nepokrýva, overí sa ručne v prehliadači.

## Akceptačné kritériá

- [ ] Inžinier v part group projektu X540 nájde cez Search clip vedený pod 205 a pridá ho.
- [ ] Výsledky Searchu neobsahujú part numbers projectu part group ani part numbers, ktoré už part group má, a je ich najviac 50.
- [ ] Pri menej ako 3 znakoch sa nič nehľadá.
- [ ] Cross-project part number má vo formulári štítok so zdrojovým projectom a pri edite sa zobrazí s popisom, nie ako prázdne „Select part“.
- [ ] S cross-project part numberom sa QAD identity nedá zadať a s QAD identity sa nedá použiť Search.
- [ ] Server odmietne part group s QAD identity a cross-project part numberom.
- [ ] Part group s cross-project part numberom sa v Assembly scan zobrazí iba v quantity scrape a part lookup v nej nájde cross-project part number.
- [ ] Scrap record s cross-project part numberom sa vo filtroch a exporte ráta pod projectom part group.
- [ ] `cd Scrapify && npm run check` aj testy prejdú.

## Mimo rozsahu

- Ukladanie zdrojového projectu cross-project part numbera v DB (zmena schémy).
- Kontrola existencie part numbera vo `vParts` pri uložení part group.
- Blokácia rovnakého part numbera vo dvoch part groups na jednom labeli.
- Cross-project scrap codes a pridanie part group na label iného projectu.
- Zobrazenie cross-project part numbers v tabuľke part groups alebo v Assembly scan.
- Chýbajúca kontrola replacement part a scrap code pri uložení quantity scrapu. Má samostatný tiket: `.scratch/qnt-scrap-server-checks/issues/01-validate-replacement-part-and-scrap-code.md`.

## Ďalšie poznámky

- „Inžinier“ v tomto specu je user s rolou `ADMIN` alebo `MODERATOR`, teda s rolami, ktoré dnes môžu spravovať part groups.
- Clipy a podobné univerzálne diely sa zadávajú iba cez quantity scrap labely. Pravidlo QAD identity to vynucuje aj v aplikácii, nielen tým, ako sú labely poskladané.
- Dizajn vyhľadávacieho poľa, zoznamu výsledkov a štítku projektu sa ešte upresní pred implementáciou UI.
