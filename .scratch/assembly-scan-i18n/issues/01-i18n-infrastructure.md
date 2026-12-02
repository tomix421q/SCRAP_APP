# 01 – Infraštruktúra jazykov a prepínač vlajkami

Status: done
Rodič: [spec.md](../spec.md)
Blokované: —

## Čo postaviť

- Najprv skontroluj `$lib/utils`, či tam niečo podobné už nie je.
- Zoznam jazykov ako jeden zdroj pravdy: `sk` (predvolený), `en`. Typ `Locale` sa z neho odvodí. Pridanie `ne`/`uk` má byť zmena v jednom zozname a pridanie súborov.
- Slovníky `sk.json` a `en.json`. Typ slovníka sa odvodí zo `sk.json`. Ak `en.json` nemá všetky kľúče, `npm run check` zlyhá.
- Čistá, generická funkcia `t(dictionary, key, params?)` s dosadzovaním parametrov (`{barcode}`). Neznámy parameter ani chýbajúci kľúč nespadne: vráti kľúč alebo SK text.
- `hooks.server.ts`: načítanie jazyka z cookie do `event.locals.locale` (neplatná alebo chýbajúca hodnota → `sk`). Doplniť typ do `app.d.ts`.
- Jazyk sa dostane do klienta cez layout load Assembly scan. Klient ho drží v reaktívnom stave (Svelte 5 runy), takže prepnutie sa prejaví bez reloadu.
- Prepínač: SVG vlajky (SK, britská pre EN) so skratkou pod vlajkou v karte operátora vpravo hore. Zobrazí sa **v oboch stavoch** karty: pred prihlásením kartou (`OperatorLogin`) aj po ňom. Klik zapíše cookie (dlhá platnosť, `path=/`) a prepne jazyk.
- Aktívny jazyk je zvýraznený sémantickými tokenmi (žiadne priame farby). Tlačidlá musia mať dostatočnú veľkosť pre dotykovú obrazovku.
- `<html lang>` zodpovedá aktívnemu jazyku na Assembly scan.

## Akceptačné kritériá

- [x] Bez cookie je jazyk `sk`. Neplatná hodnota v cookie → `sk`.
- [x] Po kliknutí na vlajku sa jazyk prepne bez reloadu a po obnovení stránky ostane.
- [x] Odhlásenie a prihlásenie iného operátora jazyk nemení.
- [x] Vlajky sú viditeľné pred prihlásením aj po ňom. Na Windows sa zobrazia ako obrázok, nie ako písmená.
- [x] Chýbajúci kľúč v `en.json` zachytí `npm run check`.
- [x] Testy `t()` (parametre, chýbajúci kľúč) a parsovania jazyka z cookie v `tests/` (import cez `$lib/...`).
- [x] `npm run check` a testy prejdú.

## Poznámky

- Bez novej závislosti (rozhodnutie: vlastný `t()` namiesto Paraglide, kvôli rozsahu jednej obrazovky).
- Tento tiket ešte neprekladá žiadne texty, stačí jeden ukážkový kľúč na overenie toku.
