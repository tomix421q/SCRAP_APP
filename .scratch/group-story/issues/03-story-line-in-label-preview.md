# 03: Stories v náhľade labelu

**What to build:** V náhľade labelu na Label multi part je na konci tá istá story line ako pri part group: každý prihlásený user ju číta a píše do nej, aj keď je label zamknutý. Komponent dostane informáciu, či je aktuálny user owner labelu, aby po tikete 02 správne ukázal tlačidlo zmazania.

**Blocked by:** 01 (Písanie a čítanie stories v náhľade part group)

**Status:** ready-for-agent

- [ ] Náhľad labelu obsahuje komponent story line ako poslednú sekciu. Formulár vytvárania a úprav labelu sa nemení.
- [ ] Story napísaná v náhľade labelu sa uloží s `labelGroupId` a zobrazí sa iba pri tom labeli, nie pri jeho part groups.
- [ ] Komponent dostane typ položky, jej ID a informáciu, či je user owner, rovnakým spôsobom ako v náhľade part group (žiadna druhá verzia komponentu).
- [ ] Testy endpointov z tiketu 01 pokrývajú aj variant s `labelGroupId` (čítanie, zápis, neexistujúci label 404).
- [ ] `cd Scrapify && npm run check` a `cd Scrapify && npm run test` prechádzajú.
