# 04 – Popisy scrap codes v SK a EN z view

Status: done
Rodič: [spec.md](../spec.md)
Blokované: [01](01-i18n-infrastructure.md)

Stav view (2. 12. 2026): 902 kódov, `Reason_Description_SK` (s diakritikou) aj `_EN` chýbajú iba pri 3 kódoch a žiadny z nich nie je použitý v part groups. Kódy vo view sú unikátne. Najdlhší EN popis má 38 znakov.

## Čo postaviť

### Zdroj

- Preklady sú vo view `vScrapCodes` (`Reason_Description_SK`, `Reason_Description_EN`), dodáva ich vedúci. Žiadny JSON s popismi v repe, Claude preklady negeneruje.
- `schema.prisma` už stĺpce obsahuje (necommitnutá zmena používateľa). Pred nasadením over, že ich view v DB má (pozri Riziká v [spec.md](../spec.md)).

### Logika

- Server pri načítaní Assembly scan (labely zo scanu, quantity scrap labely) a Histórie dohľadá vo `vScrapCodes` popisy pre použité `Reason_Code` jedným dotazom (`findMany` so `select` a `where: { Reason_Code: { in } }`).
- Čistá funkcia na výber popisu: `(popisy z view | undefined, uložená kópia, jazyk) → text`.
  - `sk`: `Reason_Description_SK`, inak uložená kópia.
  - `en`: `Reason_Description_EN`, inak SK podľa pravidla vyššie.
  - Prázdny reťazec alebo iba medzery = chýbajúci.
- Klient dostane oba popisy (SK aj EN), aby prepnutie jazyka bez reloadu len zmenilo zobrazený text bez ďalšieho dotazu. Pripraviť to tak, aby pridanie ďalšieho jazyka (tiket 06) bolo rozšírenie, nie prepis.
- Do `ScrapRecord.scrapCodeDescription` sa ukladá popis ako dnes, nie preklad.

### Zobrazenie

Preložený popis všade na Assembly scan: combobox dôvodu (scrap, rebuild, quantity scrap), príčina other component, potvrdzovací dialóg a História. Kód scrap code zostáva viditeľný. Admin, Dashboard a Scrap records sa nemenia.

### Vyhľadávanie

Combobox dôvodu hľadá v kóde, v aktívnom preklade aj v SK popise (použi existujúci `Combobox` a `fuzzyPattern`, ak sa hodí).

## Akceptačné kritériá

- [x] SK režim zobrazuje `Reason_Description_SK`. Ak chýba, uloženú kópiu.
- [x] EN režim zobrazuje `Reason_Description_EN`. Ak chýba, SK popis a nič nespadne.
- [x] Kód, ktorý vo view vôbec nie je, zobrazí uloženú kópiu.
- [x] Prepnutie jazyka zmení popisy bez reloadu.
- [x] V EN režime combobox nájde dôvod podľa anglického slova, slovenského slova aj kódu.
- [x] Dlhší preklad sa v comboboxe, dialógu aj Histórii zobrazí čitateľne.
- [x] Popisy sa načítajú jedným dotazom na view, nie dotazom na každý kód.
- [x] Ukladanie scrap recordov sa nezmenilo (`scrapCodeDescription`).
- [x] Testy funkcie výberu popisu (všetky fallbacky) a load funkcie s mockovaným Prisma klientom v `tests/`.
- [x] `npm run check` a testy prejdú.
