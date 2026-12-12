# 05: Story lines na profile

**What to build:** Na profile je sekcia „Story lines“ so zoznamom part groups a labelov, ktorých je prihlásený user owner a ktoré majú aspoň jednu story. Položky bez stories a cudzie položky sa nezobrazujú. Pri každej položke je typ (part group alebo label), názov alebo kód, project, počet stories a čas a autor poslednej story. Zoznam je zoradený podľa poslednej story, najnovšie hore. Klik na položku otvorí stránku Part groups alebo Label multi part a na nej rovno náhľad tejto položky. Pri prázdnom zozname sa zobrazí krátky prázdny stav.

**Blocked by:** 01 (Písanie a čítanie stories v náhľade part group), 03 (Stories v náhľade labelu)

**Status:** ready-for-agent

- [ ] `load` profilu vráti iba položky, kde je user owner a ktoré majú aspoň jednu nezmazanú story, zoradené podľa poslednej nezmazanej story zostupne. Počet a posledná story ignorujú zmazané stories.
- [ ] Sekcia je postavená na `cardNormalize`, používa sémantické farebné tokeny a funguje v light aj dark režime.
- [ ] Stránky Part groups a Label multi part po načítaní otvoria náhľad položky podľa parametra v URL (napr. `?preview=<id>`). Neexistujúce alebo neplatné ID náhľad neotvorí a nespôsobí chybu.
- [ ] Klik na položku na profile vedie na správnu stránku s týmto parametrom.
- [ ] Testy s mockovaným Prisma klientom: `load` profilu (iba vlastné položky, iba so stories, poradie, ignorovanie zmazaných).
- [ ] `cd Scrapify && npm run check` a `cd Scrapify && npm run test` prechádzajú.
