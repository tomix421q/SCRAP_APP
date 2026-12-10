# 10: Viac vlastníkov na part group a labeli

**What to build:** Part group a label môžu mať viac vlastníkov (spoluvlastníkov), napr. dvaja inžinieri, ktorí robia na rovnakom projekte. Každý spoluvlastník môže zamknutú položku upraviť alebo zmazať a zamknúť ju či odomknúť. Ostatní ENGINEER-i ju vidia iba na čítanie, rovnako ako dnes pri jednom vlastníkovi.

**Blocked by:** None (nadväzuje na hotové tikety 01–09)

**Status:** needs-triage (nápad z 2026-12-10, zatiaľ sa nerobí)

## Dnešný stav

- Jeden vlastník: pole `ownerId` na `PartGroup` aj `LabelGroup`, zámok `isLocked`.
- Pravidlá sú v module oprávnení (`canEditItem`, `canLock`, `canUnlock`, `canChangeOwner`). Spoločná serverová logika je `createItemOwnership`, UI tvoria `OwnerBadge` / `OwnerChangeRow` a filter „Mine“.
- ADR 0001 zamietlo „zodpovedných inžinierov priradených moderátorom“, lebo moderátorovi by pribudla práca. Spoluvlastníci sú tomu blízko, preto treba rozhodnúť, kto ich pridáva, a ADR doplniť.

## Otvorené otázky (vyriešiť pred implementáciou)

- [ ] Kto pridáva spoluvlastníka: iba MODERATOR/ADMIN, alebo aj súčasný vlastník (pozve kolegu)?
- [ ] Sú si spoluvlastníci rovní, alebo existuje hlavný vlastník (napr. len on smie odobrať ostatných)?
- [ ] Môže hociktorý spoluvlastník odomknúť položku, ktorú zamkol iný spoluvlastník?
- [ ] Čo s položkou, keď sa zmaže jeden zo spoluvlastníkov a ďalší ostanú: ostane zamknutá?
- [ ] Je limit na počet spoluvlastníkov?

## Akceptačné kritériá (návrh, upraviť po vyriešení otázok)

- [ ] Schéma: väzobné tabuľky m:n (user ↔ part group, user ↔ label) namiesto `ownerId`. Migrácia prenesie súčasného vlastníka ako prvého spoluvlastníka. Schému schváli a `db push` spraví používateľ po zálohe.
- [ ] Modul oprávnení: „je vlastník“ znamená „je medzi spoluvlastníkmi“. Prepíšu sa a otestujú `canEditItem`, `canLock`, `canUnlock` a `canChangeOwner`.
- [ ] Optimistická súbežnosť ostane: zápis odmietne zmenu, ak sa medzitým zmenili spoluvlastníci alebo zámok (409).
- [ ] UI: odznak vlastníka ukáže všetkých spoluvlastníkov (alebo prvého a „+N“). Pridávanie a odoberanie ide cez existujúci `Combobox`; ak nepodporuje viacnásobný výber, najprv navrhnúť riešenie v chate.
- [ ] Filter „Mine“ ukáže položky, kde som medzi spoluvlastníkmi.
- [ ] Logy: `OWNER_CHANGE` zapíše pridanie aj odobratie spoluvlastníka s popisom.
- [ ] Zmazanie usera ho odoberie zo všetkých spoluvlastníctiev. Položka bez spoluvlastníkov sa odomkne (ako dnes).
- [ ] Testy s mockovaným Prisma pre pravidlá, akcie a zmazanie usera. Aktualizovať `GLOSSARY.md` (Owner) a ADR 0001.
