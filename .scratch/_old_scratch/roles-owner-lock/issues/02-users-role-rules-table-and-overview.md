# 02: Users: pravidlá rolí, tabuľka a prehľad práv

**What to build:** MODERATOR na `/admin/users` prepína userov medzi USER a ENGINEER a maže USER a ENGINEER. ADMIN smie nastaviť aj MODERATOR a mazať aj MODERATOR-ov. ADMIN-a nemení ani nemaže nikto. Zoznam userov je kompaktná tabuľka s vyhľadávaním a filtrom roly. Nad ňou je zbaliteľný prehľad práv (akcie × roly) generovaný z modulu práv.

**Blocked by:** 01

**Status:** done (2026-12-10, review OK po opravách; commit 7c5fb63)

- [x] Modul práv rozhoduje, či user smie zmeniť rolu cieľa na danú rolu a či smie cieľa zmazať. Server to vynúti v akciách zmeny roly aj zmazania (403 pri porušení).
- [x] Ponuka rolí v dialógu zmeny roly a tlačidlo zmazania sa zobrazia iba tam, kde to modul povoľuje.
- [x] Tabuľka (existujúci `ui/table`): meno, e-mail, card ID, rola ako `Badge` so sémantickými tokenmi, dátum registrácie, akcie. Žiadne `bg-black`, `bg-gray-800` ani gradientové nadpisy.
- [x] Vyhľadávanie podľa mena, e-mailu a card ID a filter roly cez existujúci `Combobox`. Oboje sa drží v URL.
- [x] Zbaliteľný prehľad práv nad tabuľkou je vygenerovaný z modulu práv, nie napísaný ručne.
- [x] Testy: pravidlá zmeny roly a mazania v module aj v akciách (MODERATOR na USER/ENGINEER áno, na MODERATOR/ADMIN nie, nastaviť MODERATOR nie; ADMIN áno okrem ADMIN-a).
- [x] `npm run check` a `npm run test` prejdú.
- [ ] Vizuálna kontrola v prehliadači po nasadení.
