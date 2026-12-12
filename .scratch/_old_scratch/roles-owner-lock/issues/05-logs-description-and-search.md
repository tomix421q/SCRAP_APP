# 05: Logy: popis, nové záznamy a vyhľadávanie

**What to build:** Každý nový log nesie čitateľný popis položky v čase akcie. Okrem zmazaní sa logujú aj vytvorenia a úpravy part groups, labelov a operátorov. V hlavičke karty Activity na `/admin` je vyhľadávacie pole medzi nadpisom a „Total Logs“. Hľadá podľa mena a card ID usera aj operátora a podľa popisu, so stránkovaním.

**Blocked by:** 04

**Status:** done (2026-12-10, review OK po opravách; commit 7c5fb63)

- [x] `writeToLogger` prijíma voliteľný `description`. Typy akcií obsahujú aj `LOCK`, `UNLOCK` a `OWNER_CHANGE` (zatiaľ sa nepoužívajú, použijú ich 06 až 08).
- [x] `CREATE`, `EDIT` a `DELETE` pre `PartGroup` a `LabelGroup` sa logujú s popisom `názov (project)`. Pre `Operator` s popisom `meno (card ID)`.
- [x] Riadok logu v Activity zobrazí popis, ak existuje. Staré logy bez popisu sa zobrazia ako dnes.
- [x] Parameter vyhľadávania je v URL a filtruje cez `OR` na meno a `cardId` usera, meno a `cardId` operátora a na `description`. Porovnanie `cardId` sa použije iba pre číselný výraz. Počet strán aj „Total Logs“ sa počítajú z filtrovaného výsledku.
- [x] Testy s mockovaným Prisma: zápis logu s popisom pri vytvorení a úprave part group, vyhľadávanie (text, číslo, prázdny výraz) a stránkovanie.
- [x] `npm run check` a `npm run test` prejdú.
- [ ] Vizuálna kontrola v prehliadači po nasadení.
