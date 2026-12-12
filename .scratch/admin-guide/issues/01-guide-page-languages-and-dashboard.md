# 01: Stránka Guide, jazyky, postup pre nový project a úprava dashboardu

**What to build:** User s ľubovoľnou rolou klikne na dashboarde administrácie na tlačidlo **Guide** a otvorí sa stránka návodu. Návod sa vždy otvorí v **slovenčine** (náročné informácie človek najlepšie pochopí v rodnom jazyku), bez ohľadu na jazyk počítača. Prepínačom SK/EN si ho user prepne do angličtiny. Prepínač mení iba parameter `?lang=` v adrese, nikdy cookie `locale`, takže jazyk Assembly scan na počítači ostane nezmenený. Stránka má päť kapitol so stálymi kotvami (`#flow`, `#new-project`, `#mask`, `#part-group-settings`, `#qad-identity`) a krátky obsah na skok na kapitolu. Kapitola **Postup pre nový project** je hotová celá: kroky part groups → labely → allowed labels pre operatorov, pri každom kroku odkaz na obrazovku. Ostatné štyri kapitoly majú nadpis a jednu vetu „pripravujeme“, obsah dodajú tikety 02 až 04.

Na dashboarde sa „Create zone“ premenuje na **Setup** (aj popis karty). Scrap codes a Parts (tlačidlá aj dlaždice s počtom) budú pod medzititulkom **From company DB · read-only**. Názvy tlačidiel, ich ciele a počty sa nemenia.

Tiket zakladá štruktúru podľa specu `.scratch/admin-guide/spec.md` tak, aby tikety 02 až 04 mohli bežať paralelne bez zásahu do rovnakých súborov: **každá kapitola má vlastný komponent a vlastnú časť slovníka** (sk aj en), ktoré stránka a celkový slovník návodu iba poskladajú.

Vzhľad a texty podľa schváleného návrhu (odkaz a zoznam rozdielov v sekcii „Schválený návrh“ specu); kroky postupu odkazujú aj na kapitolu 4 (part groups) a kapitolu 3 (labely).

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Rúta `/admin/guide` je za existujúcim layoutom administrácie; neprihlásený user je presmerovaný na prihlásenie, každá rola (USER, ENGINEER, MODERATOR, ADMIN) stránku otvorí. Stránka nečíta ani nezapisuje DB.
- [ ] Čistá funkcia určí jazyk návodu iba z parametra `lang`: `en` → `en`, čokoľvek iné alebo chýbajúci parameter → `sk`. Cookie `locale` sa nečíta.
- [ ] Slovník návodu je samostatný (nie `sk.json`/`en.json` Assembly scan). Slovenčina je zdroj, anglický slovník je typovaný tak, že chýbajúci kľúč zlyhá v `npm run check`. Texty sa dosadzujú existujúcou funkciou `t`. Pojmy z `GLOSSARY.md` ostávajú v oboch jazykoch anglicky.
- [ ] Každá z piatich kapitol má vlastný komponent a vlastnú časť slovníka; pridanie obsahu kapitoly nevyžaduje meniť stránku ani súbory iných kapitol.
- [ ] Prepínač SK/EN zachová aktuálnu kotvu kapitoly a nezapisuje cookie `locale`.
- [ ] Kapitola Postup pre nový project: tri kroky s odkazmi na Part groups, Label multi part a Register operator; pri part groups poznámka, že part numbers a scrap codes musia byť najprv vo firemnej DB (spravuje IT); pri allowed labels, že operator bez obmedzenia smie všetky labely.
- [ ] Dashboard: tlačidlo Guide v hlavičkovej karte, „Setup“ namiesto „Create zone“, medzititulok „From company DB · read-only“ nad Scrap codes a Parts.
- [ ] Dizajn: `cardNormalize`, sémantické farebné tokeny, funguje v light aj dark režime a na užšom monitore.
- [ ] Testy: výber jazyka (`sk`, `en`, neplatný a chýbajúci `lang`), zhoda kľúčov sk/en slovníka návodu a žiadny prázdny text, a v `tests/admin-access.test.ts` prístup každej roly na `/admin/guide`.
- [ ] Commity podľa `CLAUDE.md`: zmena viditeľná pre usera bez prefixu, technické zmeny s `chore:`.
- [ ] `cd Scrapify && npm run check` a `cd Scrapify && npm run test` prechádzajú.
