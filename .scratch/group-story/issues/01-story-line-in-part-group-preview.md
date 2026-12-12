# 01: Písanie a čítanie stories v náhľade part group

**What to build:** Ktorýkoľvek prihlásený user otvorí náhľad part group (aj cudzej zamknutej) a na konci vidí jej story line: najnovšia story hore, pri každej meno autora (alebo „neznámy“) a dátum a čas, zachované zalomenie riadkov, pri prázdnej story line krátky prázdny stav. Nad zoznamom je pole, do ktorého napíše story (najviac 255 znakov, počítadlo zostávajúcich znakov) a odošle ju tlačidlom. Nová story sa hneď objaví hore a pole sa vyprázdni. Pri chybe uloženia sa zobrazí zrozumiteľná správa a text ostane v poli.

Tiket zakladá celý základ podľa specu `.scratch/group-story/spec.md`: tabuľku `GroupStory` (pre part group aj label, vrátane polí na úpravu a mäkké zmazanie, aj keď ich využijú až ďalšie tikety), pravidlo `canWriteStory`, serverový modul story line, endpointy `GET` a `POST` pod `/api/group-stories` (prijímajú `partGroupId` aj `labelGroupId`) a spoločný komponent story line. Formulár vytvárania a úprav part group sa nemení.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] `schema.prisma` obsahuje model `GroupStory` presne podľa specu a opačné strany relácií v `PartGroup`, `LabelGroup` a `User`. Agent nespúšťa `db push` ani `migrate`, iba `prisma generate`, a zmenu schémy predloží používateľovi na schválenie.
- [ ] `canWriteStory` vráti `true` pre USER, ENGINEER, MODERATOR aj ADMIN bez ohľadu na zámok položky. Pravidlo je čistá funkcia pri ostatných pravidlách prístupu.
- [ ] `GET` vráti story line položky bez zmazaných stories, najnovšie hore, s menom autora (`null`, ak autor neexistuje). Neexistujúca položka vráti 404.
- [ ] `POST` bez session vráti 401. Text sa orezáva (`trim`) a musí mať 1 až 255 znakov. Musí byť zadané práve jedno z `partGroupId` a `labelGroupId`, inak 400. Neexistujúca položka vráti 404. Story do zamknutej položky sa uloží. Autor sa berie zo session, nie z požiadavky.
- [ ] Komponent story line je v náhľade part group ako posledná sekcia. Používa `inputNormalize`, sémantické farebné tokeny a funguje v light aj dark režime.
- [ ] `GLOSSARY.md` obsahuje pojmy **Story** a **Story line** podľa specu.
- [ ] Testy s mockovaným Prisma klientom: pravidlo `canWriteStory` a endpointy `GET` a `POST` (401, 400, 404, zápis do zamknutej položky, poradie a filter zmazaných).
- [ ] `cd Scrapify && npm run check` a `cd Scrapify && npm run test` prechádzajú.
