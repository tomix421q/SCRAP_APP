# 04: Odznak s počtom stories v tabuľkách

**What to build:** V tabuľke Part groups aj Label multi part je pri položke so stories na konci riadku odznak s počtom stories. Pri položke bez stories odznak nie je. Klik na odznak otvorí náhľad položky. Keď user v náhľade story pridá alebo zmaže, počet sa po zavretí náhľadu obnoví.

**Blocked by:** 01 (Písanie a čítanie stories v náhľade part group), 03 (Stories v náhľade labelu)

**Status:** ready-for-agent

- [ ] `load` stránky Part groups aj Label multi part vráti pri každej položke počet nezmazaných stories.
- [ ] Odznak sa zobrazí iba pri počte väčšom ako 0. Je na konci riadku, používa sémantické farebné tokeny a existujúce UI prvky projektu (žiadny nový univerzálny atóm bez návrhu v chate).
- [ ] Klik na odznak otvorí náhľad položky, rovnako ako klik na názov alebo ikonu oka.
- [ ] Po zavretí náhľadu, v ktorom sa story line zmenila, sa dáta stránky obnovia a odznak ukáže aktuálny počet.
- [ ] Testy s mockovaným Prisma klientom: `load` oboch stránok vracia počty a nepočíta zmazané stories.
- [ ] `cd Scrapify && npm run check` a `cd Scrapify && npm run test` prechádzajú.
