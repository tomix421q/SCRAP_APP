# 01 – Serverové pravidlo: QAD identity vylučuje cross-project part number

Status: done
Rodič: [spec.md](../spec.md)
Blokované: —

## Čo postaviť

V actions `createPartGroup` a `editGroup` stránky part groups doplniť kontrolu:

- Ak je vyplnená QAD identity, žiadny part number z `partNumbers` nesmie byť vo `vParts` vedený pod iným projectom (`vParts.Project`) než project part group.
- Stačí jeden dotaz `vParts` s `Material in [partNumbers]`.
- Porušenie vráti 400 s chybou pri poli QAD identity, ktorá vymenuje dotknuté part numbers a ich projecty. Nič sa nezapíše a fotka sa neuloží. Kontrola beží pred stagingom fotky, rovnako ako validácia.
- Part number, ktorý vo `vParts` chýba, kontrolu prejde.
- Prázdna QAD identity: bez obmedzenia.

Žiadna iná kontrola part numbers voči `vParts` sa nepridáva. Scrap codes a zámok projectu sa nemenia.

Pred písaním logiky skontroluj `$lib/utils`. Ak ide o čistú funkciu (napr. nájdenie cross-project part numbers zo zoznamu `vParts` záznamov a projectu), napíš ju genericky a typovo bezpečne.

## Akceptačné kritériá

- [x] Vyplnená QAD identity a part number vo `vParts` pod iným projectom: 400, chyba obsahuje part number aj project, `create` ani `update` sa nezavolá (create aj edit).
- [x] Prázdna QAD identity a cross-project part number: uloží sa.
- [x] Vyplnená QAD identity a part number chýbajúci vo `vParts`: uloží sa.
- [x] Vyplnená QAD identity a iba part numbers projectu part group: uloží sa ako doteraz.
- [x] Testy v `tests/` s mockovaným Prisma klientom (prior art: `tests/partgroup-project-lock.test.ts`).
- [x] `cd Scrapify && npm run check` a testy prejdú.

## Poznámky

- Rozhodnutie po špecifikácii: part number vo `vParts` bez projectu (`Project` null) sa tiež počíta ako cross-project, takže pri vyplnenej QAD identity sa odmietne. Chyba ho uvedie ako „no project“. `GLOSSARY.md` je upravený.
- Porovnanie projectov ignoruje veľkosť písmen a medzery na okrajoch (v dátach je napr. `"Y413 "`).
- Čistá funkcia: `$lib/utils/crossProjectParts.ts` (`findCrossProjectParts`). Testy: `tests/partgroup-qad-identity-cross-project.test.ts`.
