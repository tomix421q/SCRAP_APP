# Viacjazyčný Assembly scan

Status: open

## Problém

Na linke pracujú aj operátori, ktorí nevedia po slovensky (časom aj nepálski a ukrajinskí). Assembly scan je dnes iba v slovenčine. Najdôležitejšie je, aby operátor pri zadávaní scrapu rozumel **popisu scrap code**, teda vedel, čo chyba znamená.

Linkové PC nemajú internet, takže preklad v prehliadači (Google Translate) nepripadá do úvahy. Preklady preto budú pripravené vopred a pribalené v aplikácii.

## Riešenie

Assembly scan dostane prepínač jazyka (vlajky v karte operátora). Preklady textov UI a hlášok zo servera sú v JSON súboroch v repe. Popisy scrap codes v SK a EN dodáva DB view `vScrapCodes` (stĺpce `Reason_Description_SK`, `Reason_Description_EN`, spravuje ich vedúci). Zmena tabuliek aplikácie nie je potrebná.

## Rozsah

- Viacjazyčná je **iba Assembly scan** (`/scandmclabel`): komponenty, hlášky z form actions, Zod validácie, ktoré tam operátor vidí, a karta operátora (`OperatorLogin`).
- Dashboard, Scrap records, login, register a admin ostávajú bez zmeny (anglicky alebo po slovensky ako dnes).
- Jazyky: **SK** (predvolený) a **EN** v prvej dodávke. **NE** (nepálčina) a **UK** (ukrajinčina) pribudnú neskôr. Architektúra s nimi počíta od začiatku.

## Pravidlá

### Čo sa neprekladá

- Pojmy z [GLOSSARY.md](../../GLOSSARY.md) ostávajú anglicky v každom jazyku: Scrap, Rebuild, Quantity scrap, Label, DMC, Part number, Part group, Scrap code, Other component, Payload.
- Technické skratky a názvy komponentov: MC, MF, PH/GH, BIM, Ecocore, PVC, TPO, ASQ, B/C Pillar, Reinf a pod.
- Mená operátorov, kódy, part numbers a ostatné dáta z DB okrem popisov scrap codes.

### Voľba jazyka

- Uloží sa do **cookie** (per PC na linke). Odhlásenie operátora ju nemení.
- Bez cookie platí slovenčina.
- Server číta jazyk z cookie (`hooks.server.ts` → `event.locals`), aby prekladal aj hlášky z form actions.
- Prepínač tvoria **SVG vlajky so skratkou** (SK / EN, neskôr NE / UK) v karte operátora vpravo hore. Vidno ich aj **pred prihlásením** kartou. Windows nezobrazuje emoji vlajky, preto sú vlajky pribalené SVG súbory. EN = britská vlajka.

### Texty UI

- Vlastná funkcia `t()` v `$lib/utils`, bez novej závislosti. Slovník je typovaný podľa `sk.json`, takže chýbajúci kľúč v inom jazyku zachytí `npm run check`.
- Slovenské texty sa pri extrakcii zjednotia na **vykanie** („Vyberte“, „Skúste“, „Prihláste sa“).
- Hlášky so vstupmi (`Kód "${barcode}" zodpovedá viacerým projektom`) majú parametre, nie skladanie reťazcov.

### Popisy scrap codes

- Zdroj prekladov je **DB view `vScrapCodes`**: `Reason_Description_SK` a `Reason_Description_EN` (oba `VarChar(50)`). Preklady dodáva a opravuje vedúci priamo v DB. V repe nie je JSON s popismi pre SK ani EN a Claude ich negeneruje.
- Assembly scan dnes zobrazuje kópiu popisu z `PartGroupScrapCodes.description` (uloží ju admin) a História z `ScrapRecord.scrapCodeDescription` (uloží sa so záznamom). Preložený popis sa preto **načíta živo z view podľa `Reason_Code`** pri načítaní Assembly scan a Histórie. Uložené kópie sa nemenia.
- SK režim: `Reason_Description_SK`. Ak je prázdny, uložená kópia (`description` / `scrapCodeDescription`).
- EN režim: `Reason_Description_EN`. Ak je prázdny, SK popis podľa pravidla vyššie. Kód scrap code je viditeľný vždy.
- Preložený popis sa zobrazuje všade na Assembly scan: combobox dôvodu (scrap, rebuild, quantity scrap), príčina other component, potvrdzovací dialóg pred uložením a História.
- Vyhľadávanie v comboboxe dôvodu hľadá v kóde, v aktívnom preklade aj v SK popise.
- Do `ScrapRecord.scrapCodeDescription` sa naďalej ukladá popis ako dnes (nie preklad), aby sa Dashboard a Scrap records nezmenili.
- `Reason_Process_EN` je názov procesu, nie preklad popisu. Neprekladá sa.
- NE a UK: zdroj zatiaľ nerozhodnutý (JSON v repe podľa `Reason_Code`, alebo nové stĺpce vo view). Rozhodne sa v tikete 06.

### Kontrolný skript

- Ručne spúšťaný skript (`npm run …`), ktorý z DB **iba číta** a vypíše scrap codes používané v part groups (`PartGroupScrapCodes`), ktoré vo view nemajú vyplnený `Reason_Description_SK` alebo `Reason_Description_EN`. Výstup slúži ako zoznam pre vedúceho na doplnenie.
- Nie je súčasťou `npm run check`, buildu ani testov.

## Čo sa nemení

- Tabuľky aplikácie (`PartGroupScrapCodes`, `ScrapRecord` a ďalšie). V `schema.prisma` pribudnú iba stĺpce view `vScrapCodes`, ktoré spravuje vedúci.
- Ukladanie scrap recordov.
- Admin, Dashboard, Scrap records.

## Riziká

- Dévanágarí (NE) a azbuka (UK) sa zobrazujú cez systémový fallback font (Windows: Nirmala UI, Segoe UI). Treba overiť na linkovom PC.
- **Závislosť na view:** `schema.prisma` počíta so stĺpcami `Reason_Description_SK` / `_EN`. Keby ich view stratil, `vScrapCodes.findMany` bez `select` (admin `partgroups`, `newscrapcode`, `scrapRecords`) spadne na „Invalid column name“. Od 2. 12. 2026 ich produkčný view má.
- Anglický text býva dlhší ako slovenský. UI musí dlhší popis zvládnuť (combobox, dialóg, História).

## Tikety

1. [01 – Infraštruktúra jazykov a prepínač vlajkami](issues/01-i18n-infrastructure.md)
2. [02 – Preklad textov UI na Assembly scan](issues/02-ui-texts.md)
3. [03 – Preklad hlášok zo servera a validácií](issues/03-server-messages.md)
4. [04 – Popisy scrap codes v SK a EN z view](issues/04-scrap-code-descriptions.md)
5. [05 – Kontrolný skript chýbajúcich prekladov](issues/05-missing-translations-script.md)
6. [06 – Nepálčina a ukrajinčina](issues/06-ne-uk-languages.md)
