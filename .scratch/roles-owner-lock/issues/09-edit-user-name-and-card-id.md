# 09: Úprava mena a card ID usera

**What to build:** Na `/admin/users` sa dá upraviť meno a card ID usera v dialógu, ktorý otvára ikona v stĺpci Actions vedľa zmeny roly. MODERATOR upravuje userov s rolou USER a ENGINEER, ADMIN aj MODERATOR-ov a ADMIN-a z UI neupravuje nikto. Platí to isté pravidlo ako pri mazaní. E-mail sa nemení.

**Blocked by:** 02

**Status:** done (2026-12-10, review OK po opravách; commit 7c5fb63, dialógy a toasty doladené v 450fbe1)

- [x] Nová form action `editUser` (meno, card ID):
  - Ako prvý krok volá `requireRole` s rolami `manageUsers`.
  - Cieľ a jeho rolu načíta z DB a povolenie overí rovnakým pravidlom ako mazanie (`canDeleteUser`). Pri porušení vráti 403.
  - Rolu cieľa dá do `where` zápisu. Ak sa rola medzitým zmenila (P2025), vráti 409 ako pri zmene roly.
- [x] Validácia:
  - Meno nesmie byť prázdne a orežú sa mu medzery.
  - Card ID je kladné celé číslo.
  - Card ID, ktoré už má iný user, vráti 409 s hláškou „This card ID already belongs to another user“.
  - Neznámy cieľ vráti 404.
- [x] Úspešná úprava zapíše log `EDIT` / `User` s popisom `meno (card ID)` po zmene.
- [x] Dialóg má predvyplnené súčasné hodnoty. Pod poľom card ID je upozornenie, že scrap records, ktoré user doteraz zaznamenal, sa zobrazujú podľa starého card ID a po zmene pri nich jeho meno nebude.
- [x] Ikona úpravy sa zobrazí iba tam, kde to pravidlo povoľuje. UI zodpovedá dizajnu stránky Users: ghost ikonové tlačidlo s tooltipom, rovnako ako pri zmene roly.
- [x] Testy s mockovaným Prisma:
  - povolené kombinácie (MODERATOR → USER/ENGINEER, ADMIN → MODERATOR),
  - zamietnuté kombinácie (MODERATOR → MODERATOR/ADMIN, kto koľvek → ADMIN),
  - duplicitné card ID (409),
  - neplatné vstupy (400),
  - konflikt roly (409),
  - log s popisom.
- [x] `npm run check` a `npm run test` prejdú. UI pred uzavretím skontroluje dizajnová session.

## Comments

Rozhodnutia používateľa (2026-12-10): rovnaké pravidlo ako pri mazaní. Zmenu card ID povoliť s upozornením, lebo typický prípad je stratená karta. E-mail sa nemení. Úprava sa loguje ako `EDIT User`.
