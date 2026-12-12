# 01: Náhľad part group na Part groups

**What to build:** Na stránke Part groups si každý (aj USER, aj inžinier pri cudzej zamknutej položke) otvorí náhľad part group iba na čítanie. Otvorí sa klikom na bunku Name / UI name alebo na ikonu oka v stĺpci Actions. Náhľad je modal, ktorý vizuálne verne kopíruje formulár vytvárania a úprav, má zosivené polia a ukazuje čo najviac detailov. Dáta načíta po otvorení z nového GET endpointu, ktorý neskôr použijú aj Scrap records (tiket 03).

Spec: `.scratch/read-only-preview/spec.md`.

**Blocked by:** None (can start immediately)

**Status:** done (2026-12-11; náhľad sa po vizuálnej kontrole odklonil od 1:1 kópie formulára: jedna os popisov, názov skupiny v hlavičke, hodnoty bez šípok)

- [x] Serverová funkcia na čítanie náhľadu part group podľa ID vráti:
  - ID, project, názov, UI názov, QAD identity a všetky príznaky (rebuild, cannot be main, invisible in rebuild, hidden in scrap, hidden in rebuild FR/FL/RR/RL),
  - vlastníkov s menami a zámok,
  - part numbers s popisom z `vParts` a príznakom diel z iného projektu,
  - scrap codes s popisom a príznakom other component,
  - labely (kód a project) zoradené podľa kódu,
  - verziu fotky alebo informáciu, že fotka nie je.
  Neexistujúca part group vráti „nenájdené“. Návratový typ je zdieľaný so zobrazením, bez `any`.
- [x] Nový GET endpoint pod `api` vráti náhľad ako JSON a pri neplatnom alebo neexistujúcom ID vráti 404. Má rovnaký prístup ako stránka Scrap records (bez prihlásenia) a iba číta.
- [x] Komponent náhľadu part group v molecules je postavený na existujúcom `ui/dialog`. Telo náhľadu ide vykresliť aj bez modalu (pre tiket 03).
- [x] Náhľad kopíruje rozloženie formulára úprav:
  - rovnaké stĺpce, poradie sekcií, nadpisy, popisy polí a `HelpTooltip`,
  - triedy `formNormalize`, `inputNormalize` a `cardNormalize`,
  - polia `disabled` alebo `readonly`,
  - comboboxy nahrádzajú zosivené polia s hodnotou v rovnakom tvare,
  - part numbers a scrap codes v tých istých slotoch ako vo formulári,
  - vlastníci cez `OwnerBadge` bez editora,
  - fotka cez existujúci endpoint fotky,
  - prázdne hodnoty ako „—“,
  - iba sémantické tokeny témy.
- [x] Modal má stav načítania, zrozumiteľnú chybu a hlášku pre zmazanú part group. Zavrie sa tlačidlom Close, klávesom Escape alebo klikom mimo neho. Žiadne Save ani Edit.
- [x] Obsah bunky Name / UI name je tlačidlo, ktoré otvorí náhľad (kurzor ruky, zvýraznenie pri prejdení myšou, `title` ostáva).
- [x] Ikona oka je prvá v stĺpci Actions pre každú rolu a stĺpec je o jedno tlačidlo širší.
- [x] Claim, zámok, ceruzka (aj neaktívna „Locked by …“) a kôš fungujú ako doteraz. Klik inde v riadku a hover karty (i) náhľad neotvoria.
- [x] Formulár vytvárania a úprav sa nemení.
- [x] Testy s mockovaným Prisma pre serverovú funkciu: všetky polia, diel s popisom aj bez neho, diel z iného projektu, other component, poradie labelov, s fotkou aj bez nej a neexistujúca part group. Prior art: `tests/partgroup-cross-project-load.test.ts`, `tests/partgroup-photo.test.ts`.
- [x] Testy endpointu: platné ID vráti JSON, neplatné alebo neexistujúce ID vráti 404, funguje bez prihlásenia.
- [x] `npm run check` a `npm run test` prejdú.
- [x] Vizuálna kontrola: náhľad vedľa formulára úprav tej istej part group v light aj dark režime, ako USER aj ako ENGINEER pri cudzej zamknutej položke.
