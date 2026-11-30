# 04 – Skenovacia stránka: invisible part group sa nevykreslí, ale zapíše

Status: done
Rodič: [spec.md](../spec.md)
Blokované: 01, 02

## Čo postaviť

- Scan payload (`+page.server.ts`, načítanie groups) posiela `invisibleInRebuild`.
- `ScrapManager.svelte.ts`:
  - nový `renderedRows` = `visibleRows` bez invisible part groups v rebuild móde (v iných módoch rovnaké ako `visibleRows`),
  - `visibleRows` a `relevantPayload` ostávajú vrátane invisible, takže `syncRebuildBigComponents` ich automaticky označí ako other component a odošlú sa,
  - `emptyRebuildMessage` sa počíta z `renderedRows`.
- `Rebuild.svelte`, `ActionPanel.svelte` (hlášky) a `ConfirmPayloadDialog.svelte` používajú `renderedRows` / iba vykreslené riadky. Invisible sa v dialógu neukáže ani v zozname, ani v počte.
- Hidden in rebuild for side má prednosť automaticky: skrytý riadok nie je vo `visibleRows`.
- Server bez zmeny.

## Akceptačné kritériá

- [x] Operator invisible part group v rebuilde nevidí (karta, hlášky, potvrdzovací dialóg).
- [x] Rebuild s main reason (scrap code aj other variant) zapíše invisible part group ako other component so scrap code príčiny.
- [x] Rebuild bez main reason ju nezapíše.
- [x] DMC so stranou hidden in rebuild for side ju nezapíše.
- [x] Ak sú v rebuilde iba invisible part groups, zobrazí sa hláška o prázdnom zozname.
- [x] Testy logiky `ScrapManager` (renderedRows, automatické označenie invisible).
- [x] `npm run check` prejde.

## Comments

- Server sa nemenil: `include` pri načítaní groups vracia všetky polia, `invisibleInRebuild` teda prichádza automaticky.
- Pre dialóg pribudol `renderedPayload` = `relevantPayload` bez invisible riadkov (zoznam aj počet „scrap records“). Odosiela sa naďalej celý `relevantPayload`.
