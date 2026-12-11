# 02: Náhľad labelu na Label multi part

**What to build:** Na stránke Label multi part si každý otvorí náhľad labelu iba na čítanie. Otvorí sa klikom na bunku s kódom labelu alebo na ikonu oka v stĺpci Actions. Náhľad je modal v rozložení formulára labelu: kód, project, vlastníci a zámok a zoznam part groups (názov a UI názov). Part groups v ňom nie sú klikateľné.

Spec: `.scratch/read-only-preview/spec.md`.

**Blocked by:** None (can start immediately; súbory sa neprekrývajú s tiketom 01)

**Status:** ready-for-agent

- [ ] Komponent náhľadu labelu v molecules je postavený na existujúcom `ui/dialog`.
- [ ] Náhľad kopíruje rozloženie formulára labelu:
  - rovnaké poradie, nadpisy a popisy polí,
  - triedy `formNormalize`, `inputNormalize` a `cardNormalize`,
  - polia `disabled` alebo `readonly`,
  - comboboxy nahrádzajú zosivené polia s hodnotou,
  - vlastníci cez `OwnerBadge` bez editora,
  - prázdne hodnoty ako „—“,
  - iba sémantické tokeny témy.
- [ ] Zoznam part groups ukazuje názov aj UI názov. Ak ho zoznam labelov nenačítava, doplní sa do načítania stránky. Nový endpoint sa nerobí.
- [ ] Modal sa zavrie tlačidlom Close, klávesom Escape alebo klikom mimo neho. Žiadne Save ani Edit.
- [ ] Obsah bunky s kódom labelu je tlačidlo, ktoré otvorí náhľad (kurzor ruky, zvýraznenie pri prejdení myšou, `title` ostáva).
- [ ] Ikona oka je prvá v stĺpci Actions pre každú rolu a stĺpec je o jedno tlačidlo širší.
- [ ] Claim, zámok, ceruzka (aj neaktívna „Locked by …“) a kôš fungujú ako doteraz. Klik inde v riadku náhľad neotvorí.
- [ ] Formulár vytvárania a úprav labelu sa nemení.
- [ ] Ak sa mení načítanie stránky, existujúce testy načítania labelov prejdú a pokryjú UI názov part groups (mockovaný Prisma).
- [ ] `npm run check` a `npm run test` prejdú.
- [ ] Vizuálna kontrola: náhľad vedľa formulára úprav toho istého labelu v light aj dark režime, ako USER aj ako ENGINEER pri cudzom zamknutom labeli.
