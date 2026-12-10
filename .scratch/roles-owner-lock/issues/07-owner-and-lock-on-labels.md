# 07: Vlastník a zámok na labeloch

**What to build:** Na Label multi part platí rovnaký vlastník, zámok a prepínač **Moje** ako pri part groups (06). Väzbu label ↔ part groups riadi iba zámok labelu: cudziu zamknutú part group si ktokoľvek môže pridať na svoj nezamknutý label.

**Blocked by:** 06

**Status:** done (2026-12-10, review OK po opravách; necommitnuté; zdieľaný kód zlúčený v 08)

- [ ] `createLabel` nastaví `ownerId`. Akcie claim, lock a unlock fungujú s rovnakými pravidlami a logmi ako v 06.
- [ ] Úprava (vrátane väzby na part groups) a zmazanie zamknutého labelu vrátia 403 cudziemu ENGINEER-ovi.
- [ ] Zámok part group nebráni pridať ju na label ani ju z labelu odobrať.
- [ ] Zoznam: ikona zámku, meno vlastníka, prepínač **Moje** filtrovaný na serveri, tlačidlá podľa modulu práv. UI zo 06 sa znovu použije, nekopíruje.
- [ ] Testy s mockovaným Prisma: tie isté prípady ako v 06 pre labely a pridanie cudzej zamknutej part group na vlastný label.
- [ ] `npm run check` a `npm run test` prejdú, vizuálna kontrola v prehliadači.

## Comments

Dizajn ikon, neaktívnych tlačidiel a prepínača „All | Mine“ je rovnaký ako v 06, pozri komentár tam.
