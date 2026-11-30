# 03 – Admin: checkbox Invisible v part group

Status: done
Rodič: [spec.md](../spec.md)
Blokované: 02

## Čo postaviť

- `/admin/partgroups/+page.svelte`, sekcia **Re-build mode options**: checkbox **Invisible** (existujúci `$lib/components/ui/checkbox`, sémantické tokeny).
  - Neaktívny, kým nie je zaškrtnuté „Rebuild group“; zrušenie Rebuild group zruší aj Invisible.
  - Zapnutie zaškrtne a zamkne „Cannot be reason“ a „Hide in scrap mode“.
  - Vypnutie ich nechá zaškrtnuté a odomkne ich.
  - Edit dialóg načíta uloženú hodnotu, reset formulára ju vynuluje.
- `partGroupSchema` (`$lib/utils/zod`): pole `invisibleInRebuild`. Transform: `invisibleInRebuild = isRebuild && invisibleInRebuild`; pri `true` aj `cannotBeMainReason = true` a `hiddenInScrap = true`.
- `+page.server.ts` (create aj update): ukladá `invisibleInRebuild`.
- `NewGroupTable.svelte`: štítok **Invisible** pri part group.

## Akceptačné kritériá

- [x] Checkbox sa dá zakliknúť iba pri Rebuild group a správa sa podľa pravidiel zámku.
- [x] Hodnota sa uloží a pri úprave načíta.
- [x] Priamy POST s `invisibleInRebuild` bez `isRebuild` uloží `false`; s `isRebuild` vynúti `cannotBeMainReason` aj `hiddenInScrap`.
- [x] Invisible part group nepotrebuje other component scrap code (validácia prejde).
- [x] Tabuľka zobrazuje štítok Invisible.
- [x] Testy transformu `partGroupSchema`.
- [x] `npm run check` prejde.

## Comments

- 2026-11-30: Implementované (schéma, server create/update, admin checkbox so zámkom, štítok v tabuľke). Testy v `tests/partgroup-invisible-in-rebuild.test.ts`, celá sada (439) a `npm run check` prešli. UI kritériá (zámok checkboxov, načítanie v edite, štítok) čakajú na ručné overenie v prehliadači.
- 2026-11-30: Používateľ overil checkboxy v prehliadači, tiket uzavretý.
