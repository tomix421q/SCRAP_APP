# 08: Zmena vlastníka a odomknutie pri zmazaní usera

**What to build:** MODERATOR a ADMIN v úprave part group aj labelu zmenia vlastníka na iného usera s rolou ENGINEER, MODERATOR alebo ADMIN a môžu odomknúť cudziu položku. Zámok pri zmene vlastníka ostane. Keď sa zmaže user, jeho part groups a labely ostanú bez vlastníka a odomknú sa.

**Blocked by:** 02, 07

**Status:** done (2026-12-10, review OK po opravách; necommitnuté)

- [ ] Akcia **changeOwner** na part group aj labeli: iba MODERATOR a ADMIN. Cieľový user musí existovať a mať rolu ENGINEER, MODERATOR alebo ADMIN, inak 400 alebo 403. `isLocked` sa nemení. Zapíše log `OWNER_CHANGE` s popisom (položka a nový vlastník).
- [ ] Výber nového vlastníka cez existujúci `Combobox` v úprave položky, viditeľný iba MODERATOR-ovi a ADMIN-ovi.
- [ ] Zmazanie usera v jednej transakcii nastaví jeho part groups a labelom `ownerId = null` a `isLocked = false` a potom usera zmaže. Jeho logy ostanú (SetNull zo 04).
- [ ] Testy s mockovaným Prisma: changeOwner (povolené, zakázaná rola volajúceho, cieľ s rolou USER, zámok zachovaný) a zmazanie usera, ktoré vynuluje vlastníka a zámok.
- [ ] `npm run check` a `npm run test` prejdú, vizuálna kontrola v prehliadači.
