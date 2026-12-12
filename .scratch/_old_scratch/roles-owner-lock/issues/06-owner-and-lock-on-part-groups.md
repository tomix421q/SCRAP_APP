# 06: Vlastník a zámok na part groups

**What to build:** Kto vytvorí part group, stane sa jej vlastníkom. ENGINEER alebo MODERATOR si môže prevziať part group bez vlastníka a vlastník si ju môže zamknúť a odomknúť. Zamknutú part group upraví a zmaže iba vlastník, MODERATOR a ADMIN, ostatní ju vidia celú iba na čítanie. Pri zamknutej part group je ikona zámku a meno vlastníka. Prepínač **Moje** ukáže iba moje part groups.

**Blocked by:** 01, 04, 05

**Status:** done (2026-12-10, review OK po opravách; commit 7c5fb63; zámok v prehliadači neoverený — ručný test na produkcii)

- [x] Modul práv rozhoduje o úprave a zmazaní položky z roly, ID usera, `ownerId` a `isLocked`. Položka bez vlastníka sa správa ako nezamknutá.
- [x] `createPartGroup` nastaví `ownerId` na prihláseného usera.
- [x] Nové akcie:
  - **claim**: iba bez vlastníka, ENGINEER a vyššie,
  - **lock**: iba vlastník,
  - **unlock**: vlastník, MODERATOR a ADMIN.
  - Každá zapíše log `OWNER_CHANGE`, `LOCK` alebo `UNLOCK` s popisom.
- [x] Úprava (všetky polia vrátane fotky, materials, scrap codes a príznakov) a zmazanie zamknutej part group vrátia 403 cudziemu ENGINEER-ovi. Vlastník a zámok sa čítajú z DB, nie z formulára.
- [x] Zoznam načíta meno vlastníka a zámok. **Moje** filtruje na serveri podľa `ownerId`, stav je v URL.
- [x] UI: ikona zámku s menom vlastníka, tlačidlá Prevziať, Zamknúť a Odomknúť podľa modulu práv, úprava a mazanie skryté alebo neaktívne, kde nie sú povolené.
- [x] Testy s mockovaným Prisma: vlastník pri vytvorení, claim, lock a unlock (povolené aj zamietnuté prípady), 403 pri úprave a zmazaní cudzej zamknutej, povolené pre vlastníka a MODERATOR-a, filter **Moje**. Prior art `partgroup-*.test.ts`.
- [x] `npm run check` a `npm run test` prejdú.
- [ ] Vizuálna kontrola v prehliadači po nasadení (zamknúť a odomknúť s dvoma účtami).

## Comments

**Dizajn schválený používateľom (cez dizajnovú session, 2026-12-10), platí aj pre 07:**
- **Bez stĺpca Owner.**
  - Malá ikona zámku (lucide `Lock`, `text-muted-foreground`) je pred názvom položky, iba ak je položka efektívne zamknutá.
  - Meno vlastníka je v tooltipe/`title`: „Locked by <meno>“.
  - Pri nezamknutej položke s vlastníkom je jeho meno v tooltipe bunky s názvom.
- **Ikony v stĺpci Actions** sú vedľa edit a delete a zobrazia sa iba vtedy, keď to modul práv povolí:
  - `Lock`/`LockOpen` pri vlastnej položke (unlock aj pre MODERATOR/ADMIN),
  - Claim (napr. `HandGrab` alebo `UserPlus`, `title="Claim"`) pri položke bez vlastníka.
- **Cudzia zamknutá položka pre ENGINEER-a:** edit a delete ostanú viditeľné, ale neaktívne (stlmené, bez hover efektu) s tooltipom „Locked by <meno>“. Neskrývať ich.
- **Prepínač Mine:**
  - Je v existujúcom riadku filtrov (snippet `filters` vedľa Comboboxu „All projects“ a inputu „Search name …“).
  - Vyzerá ako segmentový prepínač „All | Mine“: dve tlačidlá v jednom zaoblenom ráme, aktívne `bg-primary text-primary-foreground`, neaktívne `text-muted-foreground`.
  - Stav je v URL (`?mine=1`) a filtruje sa na serveri.
  - Postaví sa raz a použije sa v oboch tabuľkách. Ak by to vyžadovalo nový zdieľaný komponent v `atoms/`, najprv to navrhnúť v chate.
- Pred uzavretím tiketu poslať zmenené UI súbory dizajnovej session na vizuálnu kontrolu.
