# 05: Logy: popis, nové záznamy a vyhľadávanie

**What to build:** Každý nový log nesie čitateľný popis položky v čase akcie. Okrem zmazaní sa logujú aj vytvorenia a úpravy part groups, labelov a operátorov. V hlavičke karty Activity na `/admin` je vyhľadávacie pole medzi nadpisom a „Total Logs“. Hľadá podľa mena a card ID usera aj operátora a podľa popisu, so stránkovaním.

**Blocked by:** 04

**Status:** done (2026-12-10, review OK po opravách; necommitnuté)

- [ ] `writeToLogger` prijíma voliteľný `description`. Typy akcií obsahujú aj `LOCK`, `UNLOCK` a `OWNER_CHANGE` (zatiaľ sa nepoužívajú, použijú ich 06 až 08).
- [ ] `CREATE`, `EDIT` a `DELETE` pre `PartGroup` a `LabelGroup` sa logujú s popisom `názov (project)`. Pre `Operator` s popisom `meno (card ID)`.
- [ ] Riadok logu v Activity zobrazí popis, ak existuje. Staré logy bez popisu sa zobrazia ako dnes.
- [ ] Parameter vyhľadávania je v URL a filtruje cez `OR` na meno a `cardId` usera, meno a `cardId` operátora a na `description`. Porovnanie `cardId` sa použije iba pre číselný výraz. Počet strán aj „Total Logs“ sa počítajú z filtrovaného výsledku.
- [ ] Testy s mockovaným Prisma: zápis logu s popisom pri vytvorení a úprave part group, vyhľadávanie (text, číslo, prázdny výraz) a stránkovanie.
- [ ] `npm run check` a `npm run test` prejdú, vizuálna kontrola v prehliadači.
