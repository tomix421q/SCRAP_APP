# 03: Operátori: tabuľka a vyhľadávanie

**What to build:** Operator register ukazuje operátorov v kompaktnej tabuľke namiesto mriežky kariet, s vyhľadávaním podľa mena a card ID. Formulár na nového operátora je nad tabuľkou a je kompaktnejší. Správanie akcií (vytvorenie, úprava, zmazanie, allowed labels) sa nemení.

**Blocked by:** None (can start immediately).

**Status:** done (2026-12-10, review OK po opravách; necommitnuté; navyše hľadanie podľa autora a filter podľa masky)

- [ ] Tabuľka (existujúci `ui/table`): meno, card ID, allowed labels ako `Badge`, kto a kedy vytvoril, akcie (existujúci edit dialóg a mazanie).
- [ ] Vyhľadávanie podľa mena a card ID, stav v URL.
- [ ] Kompaktný formulár nad tabuľkou s triedami `inputNormalize` a `cardNormalize`.
- [ ] Iba sémantické tokeny témy, žiadne gradientové nadpisy ani priame farby.
- [ ] Nemení form actions ani modul prístupu (to robí 01).
- [ ] Ak sa vyhľadáva na serveri, test load funkcie s mockovaným Prisma.
- [ ] `npm run check` a `npm run test` prejdú, vizuálna kontrola v prehliadači.
