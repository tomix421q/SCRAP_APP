# 10: Viac vlastníkov na part group a labeli

**What to build:** Part group a label môžu mať viac vlastníkov, napr. dvaja inžinieri, ktorí robia na rovnakom projekte. Každý vlastník môže zamknutú položku upraviť alebo zmazať a zamknúť ju či odomknúť. Ostatní ENGINEER-i ju vidia iba na čítanie, rovnako ako dnes pri jednom vlastníkovi.

**Blocked by:** None (nadväzuje na hotové tikety 01–09)

**Status:** done (2026-12-10; schéma pushnutá, 18 pôvodných vlastníkov part groups obnovených SQL skriptom, zámky ostali)

## Dnešný stav

- Jeden vlastník: pole `ownerId` na `PartGroup` aj `LabelGroup`, zámok `isLocked`.
- Pravidlá sú v module oprávnení (`canEditItem`, `canLock`, `canUnlock`, `canChangeOwner`). Spoločná serverová logika je `createItemOwnership`, UI tvoria `OwnerBadge` / `OwnerChangeRow` a filter „Mine“.

## Rozhodnutia

- Kto pridáva a odoberá vlastníka: ktorýkoľvek súčasný vlastník, MODERATOR a ADMIN. ENGINEER sa na cudziu položku nepridá sám (claim ostáva iba pre položku bez vlastníka). MODERATOR a ADMIN sa môžu pridať kamkoľvek.
- Vlastníci sú si rovní, hlavný vlastník neexistuje. Ktorýkoľvek vlastník smie odobrať iného aj seba.
- Zámok patrí položke (`isLocked`), odomknúť ho môže ktorýkoľvek vlastník.
- Keď sa zmaže jeden z vlastníkov a ďalší ostanú, položka ostane zamknutá. Odomkne sa až vtedy, keď nezostane žiadny vlastník (zmazanie usera alebo posledný vlastník odoberie sám seba; v UI s potvrdením).
- Počet vlastníkov nemá limit.
- Súčasné `ownerId` sa neprenáša: v produkcii ho skúšal jeden človek a odklikne si ho znova. Schéma sa mení v jednom kroku.
- Pridanie a odobratie sú okamžité samostatné akcie po jednom useri, idempotentné, bez 409.
- Kto vytvorí položku, je jej jediným vlastníkom. Filter „Mine“ = som medzi vlastníkmi.
- UI: odznak „Owners: prvý +N“. Popover: zoznam vlastníkov s tichým ✕, pod ním existujúci jednovýberový `Combobox` „Add owner“ (iba ešte nie vlastníci) a [+]. `Combobox` sa nerozširuje. Kto nesmie meniť vlastníkov, vidí iba zoznam.

## Akceptačné kritériá

- [x] Schéma: väzobné modely `PartGroupOwner` a `LabelGroupOwner` (user ↔ položka) namiesto `ownerId`. Schému schváli a `db push` spraví používateľ po zálohe, spolu s nasadením novej verzie.
- [x] Modul oprávnení: „je vlastník“ znamená „je medzi vlastníkmi“. Prepíšu sa a otestujú `canEditItem`, `canClaim`, `canLock`, `canUnlock` a pravidlá pridania a odobratia vlastníka.
- [x] Optimistická súbežnosť ostane pre úpravu, zmazanie a zámok: zápis odmietne zmenu, ak sa medzitým zmenili vlastníci alebo zámok (409).
- [x] UI podľa rozhodnutí vyššie, nahrádza `OwnerChangeRow`.
- [x] Filter „Mine“ ukáže položky, kde som medzi vlastníkmi.
- [x] Logy: `OWNER_CHANGE` zapíše pridanie aj odobratie vlastníka s menom.
- [x] Zmazanie usera ho odoberie zo všetkých položiek. Položka bez vlastníkov sa odomkne.
- [x] Testy s mockovaným Prisma pre pravidlá, akcie a zmazanie usera.
- [x] Aktualizovať `GLOSSARY.md` (Owner, Lock) a ADR 0001.
