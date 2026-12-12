# 06 – Nepálčina a ukrajinčina

Status: done
Rodič: [spec.md](../spec.md)
Blokované: [02](02-ui-texts.md), [03](03-server-messages.md), [04](04-scrap-code-descriptions.md), [05](05-missing-translations-script.md)

## Čo postaviť

- Pridať `ne` a `uk` do zoznamu jazykov a vlajky Nepálu a Ukrajiny (SVG) do prepínača.
- Slovníky UI (`ne.json`, `uk.json`). Preklady vygeneruje Claude zo skontrolovaných SK/EN textov.
- Popisy scrap codes v NE/UK: **rozhodnuté 2. 12. 2026 – JSON v repe** (`src/lib/i18n/scrapCodeDescriptions.json`, kľúč `Reason_Code`). SK a EN ďalej dodáva view `vScrapCodes`. `loadScrapCodeTranslations` pridá NE/UK z JSON, skript 05 hlási aj chýbajúce NE/UK.
- Kontrolu prekladov urobí aspoň výberovo operátor, ktorý jazyk ovláda. Do tiketu zapísať, kto preklady skontroloval.

## Akceptačné kritériá

- [x] `npm run check` prejde (slovníky majú všetky kľúče).
- [x] Popisy scrap codes majú preklad v `ne` aj `uk` (46 kódov z reportu skriptu 05, preložené z pôvodného popisu).
- [ ] Na linkovom PC sa dévanágarí (NE) aj azbuka (UK) zobrazia správne: žiadne štvorčeky, combobox a dialóg sú čitateľné.
- [ ] Nepálska vlajka (nie obdĺžnik) sa v prepínači zobrazí správne a nerozbije rozloženie.
- [ ] Preklady skontroloval rodený hovoriaci (meno alebo rola v komentári tiketu).

## Poznámka k uzavretiu (2. 12. 2026)

Tiket uzavretý bez kontroly rodeným hovoriacim a bez overenia na linkovom PC – preklady (Claude) sa zatiaľ berú ako sú, opravy podľa spätnej väzby z linky. Nepálsky text je najmenej istý (napr. „Celulitida", „Nedoliatok", „Preliacina", „Zarez").
