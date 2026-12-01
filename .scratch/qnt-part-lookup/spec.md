# Part lookup v quantity scrap

Status: open

## Problém

V quantity scrap móde operator vidí všetky part groups quantity scrap labelu ako karty. Musí nájsť správnu kartu a potom v comboboxe „Vyberte správny diel“ vybrať part number. Niektoré part groups (napr. middfield) majú až 30 part numbers, takže hľadanie trvá dlho.

## Riešenie

**Part lookup:** operator naskenuje (alebo napíše) part number komponentu do inputu. Aplikácia zobrazí iba part group, ktorá tento part number obsahuje, a part number v nej rovno vyberie. Množstvo a scrap code zadáva operator ručne ako doteraz.

Naskenovaný kód nie je label (DMC hotového výrobku), ale kód part number komponentu. Nikam sa neukladá. Scrap record sa ukladá ako doteraz: `dmc` = quantity scrap label, vybraný part number = `replacementPartMaterial`.

## Pravidlá

### Vytiahnutie part number zo skenu

- Formát skenu: `BL;MY0649539-9K21;[S22165786]`. Part number je úsek medzi 1. a 2. `;`, teda `MY0649539-9K21`.
- Bez druhej `;` sa berie všetko za prvou `;`.
- Bez `;` (ručne napísaný part number) sa berie celý text.
- Výsledok sa orezá o medzery. Prázdny výsledok = nič sa nehľadá.

### Hľadanie

- Presná zhoda part number s `PartGroupMaterial.material` bez ohľadu na veľké a malé písmená. Hodnota v DB je v tvare `MY0649539-9K21`.
- Hľadá sa iba medzi part groups aktuálneho quantity scrap labelu (riadky `scrapPayload`).
- Part number má byť iba v jednej part group. Ak je vo viacerých, zobrazia sa všetky zhodné karty a part number sa vyberie v každej. Nevyplnené karty sa neuložia, lebo nie sú kompletné.

### Výber part number v karte

- Karta bez part number alebo s rovnakým part number: part number sa vyberie a množstvo aj scrap code ostanú.
- Karta s **iným** part number: part number sa prepíše, množstvo sa nastaví na 0 a scrap code sa zruší. Žiadne upozornenie sa nezobrazí. Karta prejde z farby „complete“ na „started“.

### Zobrazenie kariet

- Bez aktívneho part lookup sa zobrazia všetky karty ako doteraz.
- Po úspešnom part lookup sa zobrazia **zhodné karty a všetky rozpracované karty** (started alebo complete).
- Filter mení iba zobrazenie. Skryté karty nestrácajú hodnoty a uloženie funguje ako doteraz (ukladajú sa všetky kompletné riadky, potvrdzovací dialóg ich ukáže).
- Nič sa nenašlo: zobrazí sa hláška „Žiadna part group s týmto dielom sa nenašla“ a iba rozpracované karty.

### Input

- Je nad mriežkou kariet, iba v quantity scrap móde, s placeholderom „Vyhľadaj diel“.
- Hľadá sa na Enter (skener posiela Enter) a tlačidlom **Hľadať**, nie priebežne počas písania.
- Tlačidlo **Vymazať** vyčistí input, zruší filter a hlášku a zobrazí všetky karty. Vyplnené hodnoty nemaže.
- Po hľadaní ostane fokus v inpute s označeným textom, takže ďalší sken text prepíše.
- Po uložení quantity scrap payloadu (a pri resete stránky) sa input aj filter vyčistia.

## Čo sa nemení

- Server, zod schéma a schéma DB.
- Scrap a rebuild mód.
- Ručný výber part number v comboboxe ostáva.

## Tikety

1. [01 – Čistá logika part lookup](issues/01-part-lookup-logic.md)
2. [02 – Part lookup v quantity scrap](issues/02-part-lookup-ui.md)
