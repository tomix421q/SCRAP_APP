# 01 – Oprava: other variant je main reason pri rebuilde

Status: done
Rodič: [spec.md](../spec.md)
Blokované: —

## Čo postaviť

- `ScrapManager.svelte.ts`: main reason pri rebuilde je rebuild riadok so `selectedScrapCode` **alebo** `isOtherVariant`.
  - `syncRebuildBigComponents`: `causeGroupId` aj pri other variant, takže sa ostatné rebuild riadky automaticky označia ako other component.
  - `causeRows` (rebuild): main reason riadok aj s other variant.
  - Scrap mód sa nemení.
- `ConfirmPayloadDialog.svelte`: `isMainReason` zahŕňa other variant (main reason ide prvý).
- `saveScrapSchema` (`$lib/utils/zod`): v rebuilde (`isRebuild`) je platná príčina aj riadok s `isOtherVariant` bez `selectedScrapCode`. V scrape ostáva dnešné pravidlo.
- Server (`+page.server.ts`) inak bez zmeny: príčina musí mať other component scrap code a nesmie byť `cannotBeMainReason`.

## Akceptačné kritériá

- [x] Rebuild s other variant automaticky označí ostatné rebuild part groups ako other component.
- [x] Uloženie zapíše ich záznamy so scrap code = other component scrap code part group s other variant.
- [x] Prepnutie main reason zo scrap code na other variant (a späť) správne preznačí other component riadky.
- [x] Scrap mód s other variant sa správa ako doteraz (príčinou nemôže byť).
- [x] Testy zod schémy: rebuild príčina s other variant prejde, scrap príčina s other variant neprejde.
- [x] `npm run check` prejde.

## Comments

- 2026-11-30: Implementované. `ScrapManager.isMainReason()` je jediný zdroj pravdy pre main reason (používa ho aj `ConfirmPayloadDialog`). Nová main reason (scrap code aj other variant) vyčistí dôvod ostatných rebuild riadkov (`clearOtherRebuildReasons`), takže prepínanie medzi skupinami nezávisí od poradia riadkov. Server bez zmeny. Testy: nový `tests/save-scrap-schema.test.ts`, doplnené `tests/scrap-manager-other-component.svelte.test.ts` a `tests/scrap-other-component-code.test.ts`.
