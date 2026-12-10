# CUN NOK zber chýb

Status: open

Tikety si vypracuje agent v `.scratch/cun-nok/issues/` v Scrapify. Kópia spec je v gitmemory `20-notes/work/cun/cun-nok-spec.md`.

## Problém

Na linke CUN (cover underneath) sa po rozobratí formy proces ladí odznova. AME a PE potrebujú presne vedieť, aké chyby vznikajú: podľa projektu, materiálu, cavity, sekcie dielu a druhu chyby. Dnes sa NOK diely zapisujú na papierový zberný list (`Zberny_list_chyb_REWORKA4.xlsx`), z ktorého sa Pareto robí ručne. Po každej zmene sa Pareto reportuje vyššiemu manažmentu.

## Riešenie

Samostatný modul v Scrapify na stránke `/cun`. Operátor sa prihlási kartou, naskenuje štítok NOK dielu a niekoľkými ťuknutiami na dotykovom paneli zaradí jednu alebo viac chýb. Na konci diel uloží (iba NOK, rework sa nerátal). Inžinier si stiahne dáta za zmenu do xlsx (dáta + Pareto) a v appke vidí jednoduché Pareto.

Modul nepoužíva scrap records, part groups, scrap codes ani labely Scrapify. Používa iba login operátora, preklady, `extractPartNumber`, `buildXlsx` a `buildPareto`.

## Životnosť

Očakávaná životnosť 2–3 mesiace (kým sa CUN odladí). Preto:
- katalóg chýb a mapovanie PN sú statické v kóde (`src/lib/cun/catalog.ts`), žiadny admin,
- iba dve nové tabuľky,
- celý modul sa dá odstrániť zmazaním `src/lib/cun/`, `src/routes/(Client)/cun/`, dvoch modelov a položky v menu.

Úplný zoznam na odstránenie (doplnený pri tiketoch): `src/lib/cun/`, `src/routes/(Client)/cun/`, `static/cun/`, `tests/cun/`, blok CUN v `prisma/schema.prisma` (+ `db push`), položka v `navConst.ts`, kľúče `cun.*` v `sk.json`, `en.json`, `ne.json`, `uk.json`, podmienka `/cun` v `hooks.server.ts`, `'CunNokPart'` v `LoggerEntityType` (`utils/types/index.ts`). `buildXlsxSheets` v `xlsx.server.ts` je generická a môže ostať.

## Pojmy (len pre tento modul, GLOSSARY.md sa nemení)

- **CUN štítok:** štítok polotovaru CUN, obsahuje iba part number (napr. `MY0617711-9L41`). Nie je to label (DMC hotového výrobku) a neidentifikuje konkrétny kus.
- **CUN NOK diel:** jeden zapísaný diel (jeden sken), má project, materiál a cavitu.
- **CUN chyba:** jedna chyba na CUN NOK diele: sekcia + group + detail. Diel má jednu alebo viac chýb.
- **Sekcia:** časť dielu L (ľavá), M (stred), R (pravá).
- **Cavita:** 1 alebo 2, na spodnej strane dielu označená jednou alebo dvoma bodkami.

## Pravidlá

### Prihlásenie
- Rovnaké ako v Assembly scan: `OperatorLogin` a `/api/operators`, karta v `localStorage` (`operatorId`). Bez prihlásenia sa skenovať nedá. Operator card login má celá firma, operátori CUN sú v registri.
- `createdBy` = číslo karty, rovnako ako `ScrapRecord.createdBy`.

### Sken
- Part number sa vytiahne cez `extractPartNumber` (funguje aj pre čistý PN bez `;`).
- PN sa hľadá v statickej tabuľke `CUN_PART_NUMBERS` (presná zhoda bez ohľadu na veľkosť písmen) → project + materiál.
- Neznámy PN: hláška „Neznámy štítok“, nič sa nezačne.
- Nový sken počas rozpracovaného dielu: rozpracovaný diel sa ticho zahodí (bez uloženia) a začne sa nový. (Rozhodnuté 2026-12-09.)
- Opakovaný sken toho istého kusu sa spoznať nedá (štítok má len PN).

### Kroky
1. **Cavita:** dve veľké tlačidlá s piktogramom bodiek ● / ●●.
2. **Sekcia:** foto dielu (`cun-dielec-foto.png`) s tromi klikateľnými plochami L / M / R podľa `cun-sekcie-l-m-r.png` (farby červená, modrá, žltá). Hranice približne podľa šírky dielu: L 0–17 %, M 17–84 %, R 84–100 %.
3. **Group:** 10 tlačidiel.
4. **Detail:** iba ak group má detaily. Group bez detailu pridá chybu hneď po ťuknutí.
- Po pridaní chyby: zoznam pridaných chýb (sekcia + group + detail, s „×“ na odobratie), otázka **Má tento diel ešte ďalšiu chybu?** a tlačidlá **Áno, pridať chybu** a **Nie, uložiť diel**. Pri výbere chyby (sekcia, druh, detail) je zoznam na širokej obrazovke vpravo vedľa kroku, aby sa stránka nepredlžovala; pri otázke je pod tlačidlami na celú šírku.
- Otázka namiesto pôvodného „Ďalšia chyba“ (2026-12-10): Rasto pri tlačidle nevedel, či pridá chybu k tomuto dielu alebo začne nový diel.
- **Áno, pridať chybu** vráti na krok Sekcia, cavita ostáva (Rasto: operátor znova vyberie zónu, group a defekt).
- Na Full HD (aj okno prehliadača s lištou, ~937 px) sa každý krok zmestí bez scrollovania; fotka dielu v kroku Sekcia zaberá len zvyšnú výšku okna.
- **Späť** na každom kroku vráti o krok späť. Po uložení sa záznam neupravuje.
- Tá istá chyba (sekcia + detail) sa na jednom diele nedá pridať dvakrát.
- Po uložení: toast „Uložené“ a stránka čaká na ďalší sken.

### Ukladanie
- Jedna form action, zod validácia: PN je v `CUN_PART_NUMBERS`, cavita 1|2, aspoň jedna chyba, každá chyba má platnú sekciu a platný kľúč detailu z katalógu.
- Project a materiál sa určia na serveri znova z PN (klientovi sa neverí).
- Diel aj chyby sa uložia v jednej transakcii.

### Zmena
- Zmena sa ráta zo `createdAt` podľa konštanty `CUN_SHIFTS`: ranná 06–14, poobedná 14–22, nočná 22–06.
- Nočná zmena patrí k dátumu svojho začiatku.

### Export xlsx
- Na stránke `/cun/report`: výber dátumu a zmeny (ranná / poobedná / nočná / celý deň), tlačidlo **Export xlsx**. Rozsah dátumov neskôr. Stránka aj export bez prihlásenia (ako export Scrap records).
- Hárok **Data**, jeden riadok na chybu: dátum, zmena, čas, operátor (meno, ak ho nájde `findCardHolder`, inak karta), PN, project, materiál, cavita, sekcia, group, detail.
- Hárok **Pareto**: detail chyby, počet, %, kumulatívne %.
- Excel je hlavný výstup pre report manažmentu, ďalšie filtre si tím spraví v Exceli.
- `buildXlsx` vie dnes jeden hárok. Doplní sa generická `buildXlsxSheets(sheets)`, `buildXlsx` ostane navonok ako je (schválené 2026-12-09).

### Pareto v appke (čaká na odpoveď Rasta, možno stačí xlsx)
- Na `/cun/report` pod exportom: Pareto chýb pre zvolený dátum a zmenu cez `buildPareto` (počet chýb ako `scrap`, `rebuild` = 0), filtre project, materiál, cavita, sekcia. Rozloženie podľa ukážky z 2026-12-09 (`cun-nok-pareto-ukazka.png`, zdroj `.html` v gitmemory `20-notes/work/cun/`): filtre (dátum, zmena), KPI (NOK diely, chyby, najčastejšia chyba, najhoršia sekcia + cavita), Pareto graf s 80 % čiarou, mriežka sekcia × cavita, tabuľka projekt × materiál, tabuľka chýb.
- Pareto ráta chyby (`CunNokDefect`), nie diely.

### Jazyky
- Texty UI cez existujúce slovníky (`cun.*` kľúče v `sk.json`, `en.json`, `ne.json`, `uk.json`).
- Názvy groups a detailov sú v `catalog.ts` pre všetky 4 jazyky. EN pravopisne správne (Pressmark, Open wrapped edges, Interrupted cycle, Vertical surface, Contamination under skin).
- NE a UK preklady pripraví Claude, overí ich operátor (Rasto: ok).

### Fotky chýb
- Každá chyba v `catalog.ts` má voliteľné `image?: string` (súbor v `static/cun/defects/`). Ak je vyplnené, pri detaile chyby sa zobrazí náhľad. V MVP prázdne.

### Menu
- Položka **CUN NOK** v `navUrls`, zatiaľ viditeľná pre všetkých.
- Panel na CUN beží v kiosk režime rovno na `/cun`.

## Katalóg

| Group key | EN | Detail key | EN detail | SK |
|---|---|---|---|---|
| bubble | Bubble | alongSeam | Along the seam | Bublina pozdĺž švu |
| bubble | Bubble | edge | On the edge | Bublina na hrane |
| bubble | Bubble | surfaceA | On A surface | Bublina na povrchu A |
| bubble | Bubble | underneath | From underneath | Bublina odspodu |
| bubble | Bubble | other | Other | Bublina iná |
| pressmark | Pressmark | surfaceA | On A surface | Pressmark na povrchu A |
| pressmark | Pressmark | vertical | Vertical surface | Pressmark na zvislom povrchu |
| damaged | Damaged | surfaceA | On A surface | Poškodený na povrchu A |
| damaged | Damaged | edge | On the edge | Poškodený na hrane |
| damaged | Damaged | underneath | From underneath | Poškodený odspodu |
| nokSeam | NOK seam | deco | Deco seam | NOK deco šev |
| nokSeam | NOK seam | functional | Functional seam | NOK funkčný šev |
| orangeSkin | Orange skin | – | – | Orange skin |
| openWrappedEdges | Open wrapped edges | – | – | Otvorené zahnuté hrany |
| interruptedCycle | Interrupted cycle | – | – | Prerušený cyklus (porucha stroja) |
| glossySurface | Glossy surface | – | – | Lesklý povrch |
| shadowLine | Shadow line | – | – | Shadow line |
| contamination | Contamination under skin | – | – | Nečistota pod povrchom |

Kľúč chyby v DB: `<group>` alebo `<group>.<detail>` (napr. `bubble.alongSeam`, `orangeSkin`).

## PN

| PN | Project | Materiál |
|---|---|---|
| MY0575474-9L41 | X540 | SOFTORINO |
| MY0605504-7J20 | X540 | NAPPA |
| MY0617711-9L41 | W520 | SOFTORINO |
| MY0619668-9K21 | W520 | NAPPA |
| MY1200623-9K21 | V530 | NAPPA (Schwarz) |
| MY1200623-7R67 | V530 | NAPPA (Spacegrau) |
| MY1200623-3D16 | V530 | NAPPA (SL red) |
| MY1200623-1C88 | V530 | NAPPA (Racegelb) |

Projekty podľa view `vParts` (overené 2026-12-09). Zberný list mal W520 a X540 prehodené. V530 má vo `vParts` len NAPPA („ASM COVER UNDERNEATH LAM NAPPA“), SOFTORINO tam nie je. Čaká na potvrdenie Rastom.

## Schéma DB (návrh, `db push` robí používateľ po zálohe)

```prisma
model CunNokPart {
  id         Int            @id @default(autoincrement())
  scan       String         @db.NVarChar(128)
  partNumber String         @db.NVarChar(50)
  project    String         @db.VarChar(20)
  material   String         @db.VarChar(20) /// NAPPA | SOFTORINO
  cavity     Int            @db.TinyInt     /// 1 | 2
  createdBy  String                         /// operator card ID, same as ScrapRecord.createdBy
  createdAt  DateTime       @default(dbgenerated("GETDATE()"))
  defects    CunNokDefect[]

  @@index([createdAt])
  @@index([project])
}

model CunNokDefect {
  id        Int        @id @default(autoincrement())
  partId    Int
  section   String     @db.Char(1)      /// L | M | R
  defectKey String     @db.VarChar(60)  /// catalog key, e.g. bubble.alongSeam
  part      CunNokPart @relation(fields: [partId], references: [id], onDelete: Cascade, onUpdate: NoAction)

  @@unique([partId, section, defectKey])
  @@index([defectKey])
}
```

Group sa neukladá, odvodí sa z `defectKey` (časť pred bodkou).

## Čo sa nemení

- Assembly scan, scrap records, part groups, scrap codes, labely, dashboard.
- Existujúce tabuľky v DB.

## Otvorené

- Rasto: potvrdiť PN pre V530 (MY1200623, len NAPPA) a opravené projekty W520 / X540.
- Fotky chýb (ukážky jednotlivých chýb z ppt a issue catalogue): v MVP nie sú, katalóg má na ne pripravené voliteľné pole `image`.
- Rasto: Pareto aj na stránke? Ukážka poslaná 2026-12-09, čaká sa na odpoveď. Ak stačí xlsx, Pareto v appke vypadne.
- Rework: v MVP nie je (doteraz sa nerátal), dá sa doplniť stĺpcom `result`.
