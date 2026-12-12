# 05 – Kontrolný skript chýbajúcich popisov

Status: done
Rodič: [spec.md](../spec.md)
Blokované: [04](04-scrap-code-descriptions.md)

## Čo postaviť

- Ručne spúšťaný skript (`npm run i18n:check-scrap-codes` alebo podobne), ktorý **iba číta** `PartGroupScrapCodes` a `vScrapCodes`.
- Vypíše scrap codes používané v part groups, ktoré vo view:
  - nemajú vyplnený `Reason_Description_SK` alebo `Reason_Description_EN`,
  - alebo vo view vôbec nie sú.
- Ku každému kódu pridá kontext: pôvodný `Reason_Description`, `Reason_Process_EN` a part groups, kde sa používa.
- Výstup musí byť čitateľný v termináli a dať sa poslať vedúcemu ako zoznam na doplnenie.
- Nespúšťa sa v `npm run check`, builde ani testoch.
- NE/UK zatiaľ nerieši (rozhodnutie v tikete [06](06-ne-uk-languages.md)).

## Akceptačné kritériá

- [x] Skript v DB nič nezapisuje (iba `findMany`).
- [x] Pri kompletne vyplnenom view hlási 0 chýbajúcich.
- [x] Logika porovnania (použité kódy vs. riadky view) je čistá funkcia otestovaná v `tests/` bez DB.
- [x] Postup (kedy skript spustiť a komu poslať výstup) je stručne opísaný v komentári skriptu alebo v `spec.md`.
