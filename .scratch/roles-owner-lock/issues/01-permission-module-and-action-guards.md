# 01: Modul práv a kontrola rolí vo všetkých admin akciách

**What to build:** Práva rolí sú definované na jednom mieste v kóde (matica v spec.md, bez riadkov o vlastníkovi a zámku, tie prídu v tiketoch 06 až 08). Každá form action v administrácii a mazanie scrap records ich na serveri vynucujú. Do administrácie sa dostane každá prihlásená rola. USER smie spravovať operátorov, ENGINEER navyše part groups a labely (zatiaľ bez zámku) a mazanie scrap records. `/admin/users` smie iba MODERATOR a ADMIN. Nahrádza zmazaný tiket `admin-action-guards`.

**Blocked by:** None (can start immediately).

**Status:** done (2026-12-10, review OK po opravách; commit 7c5fb63)

- [x] Čistý modul práv (bez Prisma) rozširuje dnešný modul prístupu do administrácie. Obsahuje zoznam akcií s povolenými rolami a popisy akcií pre budúci prehľad práv.
- [x] Layout guard administrácie púšťa USER, ENGINEER, MODERATOR aj ADMIN. Na `/admin/users` presmeruje USER a ENGINEER. Neprihláseného presmeruje ako dnes.
- [x] Odkaz do administrácie v menu vidí každý prihlásený.
- [x] Každá akcia v `partgroups`, `label-part`, `operatorregister`, `users` a na `/admin` volá `requireRole` s rolami z modulu ako prvý krok: 401 bez prihlásenia, 403 pri nepovolenej role.
- [x] `partgroups` a `label-part`: vytvorenie, úprava a zmazanie pre ENGINEER a vyššie. `operatorregister`: USER a vyššie. Kontrola prekladov: USER a vyššie. `users`: zatiaľ iba ADMIN, ako dnes (pravidlá MODERATOR-a sú v 02).
- [x] Mazanie scrap records na Scrap records berie roly z modulu (ENGINEER a vyššie).
- [x] `hasRoleServer` a ručné porovnávanie rolí sú preč.
- [x] Zakomentované form actions v `newpart` a `newscrapcode` sú zmazané. Stránky ďalej iba čítajú pohľady.
- [x] Testy: matica modulu (prior art `admin-access.test.ts`) a aspoň jedna akcia každej routy s 401 a 403 pri mockovanom Prisma.
- [x] `cd Scrapify && npm run check` a `npm run test` prejdú.
