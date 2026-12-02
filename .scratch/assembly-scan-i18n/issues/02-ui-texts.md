# 02 – Preklad textov UI na Assembly scan

Status: done
Rodič: [spec.md](../spec.md)
Blokované: [01](01-i18n-infrastructure.md)

## Čo postaviť

Extrahovať všetky pevné texty v komponentoch Assembly scan do `sk.json` a doplniť `en.json`:

- `src/routes/(Client)/scandmclabel/+page.svelte`
- `_components/`: `Scan`, `ActionPanel`, `Scrap`, `Rebuild`, `QuantityScrap`, `OtherComponentCause`, `ConfirmPayloadDialog`, `OperatorHistory`, `GroupPhoto`
- `ScrapManager.svelte.ts` (texty, ktoré sa zobrazia operátorovi)
- `$lib/components/molecules/OperatorLogin.svelte` (karta operátora)

Patria sem aj `placeholder`, `title`, `aria-label`, prázdne stavy a texty tlačidiel (napr. „Vyberte správny diel“, „Zvoľte dôvod scrapu“, „Množstvo“, „Uložiť quantity scrap“, „Odhlásiť“, „História“, „Vyhľadaj part number“).

Pravidlá:

- Pojmy z glosára a technické skratky ostávajú anglicky (Scrap, Rebuild, Quantity scrap, Part number…). Viď spec, časť „Čo sa neprekladá“.
- SK texty zjednotiť na vykanie.
- Diakritika sa neprehľadáva automaticky. Prejsť komponenty ručne, aby nezostali texty bez diakritiky.
- Rozloženie musí zvládnuť dlhšie texty (EN, neskôr NE).

## Akceptačné kritériá

- [x] V uvedených súboroch nie je žiadny pevný text pre operátora (okrem pojmov z glosára, ak sú samostatne).
- [x] V SK režime sa texty zhodujú s dnešnými, s výnimkou zjednotenia na vykanie.
- [x] V EN režime je celá Assembly scan v angličtine (scrap, rebuild, quantity scrap, potvrdzovací dialóg, História, karta operátora).
- [x] Rozloženie sa v EN nerozbije (vizuálna kontrola).
- [x] `npm run check` a testy prejdú.
