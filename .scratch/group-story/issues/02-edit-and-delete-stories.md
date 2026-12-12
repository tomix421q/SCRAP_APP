# 02: Úprava a mazanie stories

**What to build:** Autor si v story line opraví svoju story: pri jeho story je tlačidlo úpravy, text sa upraví na mieste s rovnakým limitom 255 znakov, úprava sa dá zrušiť a upravená story nesie označenie „upravené“. Owner položky, MODERATOR alebo ADMIN story zmaže po potvrdení. Zmazaná story zmizne zo zoznamu, v DB ostane (mäkké zmazanie s časom a ID toho, kto mazal) a zmazanie sa zapíše do `ActivityLogs`. Kto akciu nesmie, nevidí jej tlačidlo.

**Blocked by:** 01 (Písanie a čítanie stories v náhľade part group)

**Status:** ready-for-agent

- [ ] `canEditStory(actor, story)` dovolí úpravu iba autorovi. Story bez autora nikto neupravuje.
- [ ] `canDeleteStory(actor, item)` dovolí zmazanie ownerovi položky, MODERATOR a ADMIN. Autor, ktorý nie je owner, story nezmaže.
- [ ] `PATCH /api/group-stories/[id]` zmení text a nastaví `editedAt`. Bez session 401, cudzia story 403, neexistujúca alebo už zmazaná story 404, neplatný text 400.
- [ ] `DELETE /api/group-stories/[id]` nastaví `deletedAt` a `deletedById`, riadok nezmaže. Bez session 401, bez práva 403, neexistujúca alebo už zmazaná story 404. Práva sa vyhodnocujú podľa ownerov položky v DB, nie podľa údajov z požiadavky.
- [ ] Zmazanie zapíše do `ActivityLogs` riadok s `entityType` `PartGroup` alebo `LabelGroup` a `description` s názvom položky, projectom a začiatkom textu story. Pridanie a úprava sa nelogujú.
- [ ] Komponent story line ukáže tlačidlo úpravy iba autorovi a tlačidlo zmazania iba tomu, kto smie mazať. Rozhoduje to rovnakými funkciami ako server. Mazanie vyžaduje potvrdenie.
- [ ] Testy s mockovaným Prisma klientom: pravidlá `canEditStory` a `canDeleteStory` a endpointy `PATCH` a `DELETE` vrátane zápisu logu.
- [ ] `cd Scrapify && npm run check` a `cd Scrapify && npm run test` prechádzajú.
