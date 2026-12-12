# Stories pri part group a labeli

Status: ready-for-agent

Nadväzuje na `.scratch/_old_scratch/roles-owner-lock/` (roly, vlastníci, zámok) a `.scratch/_old_scratch/read-only-preview/` (náhľad iba na čítanie).

## Problém

- Inžinieri si nemajú kde k part group alebo labelu zapísať, čo sa s ním dialo: že sa diel vyradil, prečo sa zmenil scrap code, že na labeli chýba part group a podobne. Takéto informácie ostávajú v hlavách, mailoch alebo v Teams a pri skupine ich nikto nenájde.
- `ActivityLogs` zachytáva iba technické zmeny (kto čo upravil), nie dôvod ani súvislosti. Ľudský popis histórie v aplikácii chýba.
- Pole s popisom by tento problém nevyriešilo: dvaja ľudia by si navzájom prepisovali text, nebolo by vidno autora ani čas a zmazaný text by sa nedal vrátiť.

## Riešenie

- **Story** je krátka poznámka (najviac 255 znakov), ktorú ktorýkoľvek prihlásený user napíše k part group alebo labelu. Autora a čas doplní aplikácia. Zoznam stories pri položke tvorí jej **story line**, najnovšia je hore.
- Stories sa píšu a čítajú v **náhľade iba na čítanie** part group a labelu. Formulár vytvárania a úprav sa nemení.
- Písať sa dá aj do **zamknutej** položky. Zámok chráni nastavenie položky, nie story line.
- Story môže upraviť iba jej autor. Zmazať ju môže owner položky, MODERATOR alebo ADMIN. Zmazanie je mäkké: story sa skryje, ale v DB ostane, aby ju admin vedel obnoviť, keby ju zmazal záškodník.
- V tabuľkách Part groups a Label multi part je pri položke so stories **odznak s počtom stories** na konci riadku.
- Na **profile** usera je zoznam part groups a labelov, ktorých je owner a ktoré majú aspoň jednu story. Klik otvorí náhľad položky.

## User stories

### Čítanie story line

1. Ako user chcem v náhľade part group vidieť jej story line, aby som vedel, čo sa s ňou dialo.
2. Ako user chcem v náhľade labelu vidieť jeho story line, z rovnakého dôvodu.
3. Ako user chcem, aby bola najnovšia story hore, aby som videl najprv aktuálny stav.
4. Ako user chcem pri každej story vidieť meno autora a dátum a čas, aby som vedel, koho sa spýtať a kedy sa to stalo.
5. Ako user chcem pri upravenej story vidieť označenie „upravené“, aby som vedel, že text nie je pôvodný.
6. Ako user chcem pri story autora, ktorý už v aplikácii nie je, vidieť „neznámy“ namiesto chyby alebo prázdneho miesta.
7. Ako user chcem, aby story zachovala zalomenie riadkov, ako ho autor napísal.
8. Ako user chcem pri položke bez stories vidieť krátky prázdny stav (napr. „Zatiaľ žiadna story“), aby som vedel, že sa nič nenačítava.
9. Ako user chcem, aby sa story line načítala aj pri cudzej zamknutej položke, lebo náhľad vidí každý.

### Písanie

10. Ako USER chcem napísať story k part group, aj keď ju nemôžem upravovať, aby som mohol zaznamenať, čo viem.
11. Ako ENGINEER chcem napísať story k cudzej zamknutej part group alebo labelu, lebo zámok sa story line netýka.
12. Ako user chcem pole na písanie nad zoznamom stories, aby som nemusel rolovať.
13. Ako user chcem story odoslať tlačidlom, aby sa omylom neodoslala nedopísaná. Nový riadok v texte sa dá urobiť.
14. Ako user chcem vidieť, koľko znakov mi ostáva z 255, aby ma limit neprekvapil.
15. Ako user chcem, aby sa prázdna story alebo story iba z medzier nedala odoslať.
16. Ako user chcem, aby sa nová story po odoslaní hneď objavila hore v zozname a pole sa vyprázdnilo.
17. Ako user chcem pri chybe uloženia vidieť zrozumiteľnú správu a nestratiť napísaný text.
18. Ako operator nechcem stories vôbec vidieť ani písať: operator nemá prístup do administrácie a story line nie je súčasťou skenovania.

### Úprava

19. Ako autor chcem svoju story opraviť (preklep, doplnenie), aby som nemusel písať novú.
20. Ako user nechcem vidieť možnosť úpravy pri cudzej story, aby som ju omylom nemenil.
21. Ako autor chcem úpravu zrušiť bez uloženia.
22. Pri úprave platí rovnaký limit 255 znakov a zákaz prázdneho textu ako pri písaní.

### Mazanie

23. Ako owner part group alebo labelu chcem zmazať story, ktorá je nesprávna alebo neaktuálna.
24. Ako MODERATOR alebo ADMIN chcem zmazať story pri akejkoľvek položke, aby som vedel upratať po záškodníkovi.
25. Ako user, ktorý nie je owner, MODERATOR ani ADMIN, nechcem vidieť tlačidlo na zmazanie.
26. Ako ten, kto maže, chcem mazanie potvrdiť, aby som story nezmazal omylom.
27. Ako ADMIN chcem, aby zmazaná story ostala v DB s časom a autorom zmazania, aby som ju vedel obnoviť priamo v DB.
28. Ako ADMIN chcem zmazanie story vidieť v logoch (`ActivityLogs`) s názvom položky a začiatkom textu, aby som našiel záškodníka.
29. Ako user chcem, aby zmazaná story zmizla zo zoznamu, z odznaku s počtom aj zo zoznamu na profile.

### Odznak v tabuľkách

30. Ako user chcem v tabuľke Part groups pri part group so stories vidieť na konci riadku odznak s počtom stories, aby som vedel, že je čo čítať.
31. Ako user chcem to isté v tabuľke Label multi part pri labeli.
32. Ako user nechcem odznak pri položke bez stories, aby tabuľka ostala tichá.
33. Ako user chcem, aby klik na odznak otvoril náhľad položky.
34. Ako user chcem, aby sa počet na odznaku po pridaní alebo zmazaní story aktualizoval najneskôr po zavretí náhľadu.

### Profil

35. Ako owner chcem na profile vidieť zoznam svojich part groups a labelov, ktoré majú aspoň jednu story, aby som vedel, čo sa deje s položkami, za ktoré zodpovedám.
36. Ako user nechcem na profile vidieť položky, ktorých nie som owner, ani svoje položky bez stories, aby zoznam ostal krátky.
37. Ako user chcem pri každej položke v zozname vidieť typ (part group alebo label), názov alebo kód, project, počet stories a čas a autora poslednej story.
38. Ako user chcem, aby boli položky zoradené podľa poslednej story, najnovšie hore.
39. Ako user chcem klikom na položku otvoriť jej náhľad so story line.
40. Ako user chcem pri prázdnom zozname vidieť krátky prázdny stav (napr. „Žiadna z tvojich položiek zatiaľ nemá story“).

### Zmazanie položky alebo usera

41. Ako engineer chcem, aby sa pri zmazaní part group alebo labelu zmazali aj jeho stories, aby na profile neostali odkazy na neexistujúcu položku.
42. Ako user chcem, aby po zmazaní usera jeho stories ostali a ako autor sa zobrazil „neznámy“.

## Implementačné rozhodnutia

### Schéma

Nová tabuľka pre obe položky. Pri každej story je vyplnené práve jedno z `partGroupId` a `labelGroupId`. Prisma na SQL Server CHECK obmedzenie nepodporuje, preto pravidlo stráži zod na serveri.

```prisma
/// Short note a user wrote to a part group or a label (exactly one of the two is set).
model GroupStory {
  id           Int         @id @default(autoincrement())
  partGroupId  Int?
  labelGroupId Int?
  authorId     String?
  text         String      @db.NVarChar(255)
  createdAt    DateTime    @default(dbgenerated("GETDATE()"))
  editedAt     DateTime?
  /// Soft delete: hidden everywhere, kept for restoring.
  deletedAt    DateTime?
  /// Plain id without a relation: a second cascading FK to User is rejected by SQL Server.
  deletedById  String?
  partGroup    PartGroup?  @relation(fields: [partGroupId], references: [id], onDelete: Cascade)
  labelGroup   LabelGroup? @relation(fields: [labelGroupId], references: [id], onDelete: Cascade)
  author       User?       @relation(fields: [authorId], references: [id], onDelete: SetNull)

  @@index([partGroupId])
  @@index([labelGroupId])
  @@index([createdAt])
}
```

- `PartGroup`, `LabelGroup` a `User` dostanú opačnú stranu relácie (`stories`). Existujúce polia sa nemenia.
- Schému upraví agent iba v `schema.prisma`. `db push` spustí používateľ po zálohe produkčnej DB.

### Pravidlá

- Pravidlá patria k ostatným pravidlám prístupu (single source of truth pre role a ownera):
  - `canWriteStory(actor)`: každý prihlásený user (USER, ENGINEER, MODERATOR, ADMIN). Zámok položky sa neberie do úvahy.
  - `canEditStory(actor, story)`: iba autor (`story.authorId === actor.userId`). Story bez autora nikto neupravuje.
  - `canDeleteStory(actor, item)`: owner položky, MODERATOR alebo ADMIN. Autor, ktorý nie je owner, story nezmaže.
- Pravidlá sú čisté funkcie bez prístupu k DB. Rovnaké funkcie používa server (rozhoduje) aj UI (skrýva tlačidlá).
- Prehľad oprávnení v administrácii (ak číta tabuľku akcií) má nové akcie zobraziť.

### Server

- Jeden modul servera pre story line, ktorý používajú obe položky:
  - čítanie story line položky (bez zmazaných, najnovšie hore, s menom autora),
  - pridanie, úprava a mäkké zmazanie story,
  - počty stories pre zoznam položiek (pre odznaky),
  - zoznam položiek so stories pre profil: iba položky, ktorých je user owner, s aspoň jednou nezmazanou story.
- **API:** nová skupina endpointov pod `/api/group-stories`, lebo náhľad part group sa načítava z API (`/api/partgroup-preview/[id]`) a náhľad labelu z dát stránky. Spoločné API pokryje oba prípady jedným komponentom.
  - `GET` so zadanou položkou (`partGroupId` alebo `labelGroupId`): story line.
  - `POST`: nová story (`partGroupId` alebo `labelGroupId`, `text`).
  - `PATCH /[id]`: úprava textu.
  - `DELETE /[id]`: mäkké zmazanie.
- Všetky endpointy vyžadujú prihláseného usera (session). Zápisy kontrolujú pravidlá na serveri podľa stavu v DB, nie podľa údajov od klienta.
- Vstup validuje zod: text po `trim` 1 až 255 znakov, práve jedno z ID položky, kladné celé čísla.
- Neexistujúca položka alebo story vráti 404. Story zmazaná medzičasom vráti 404 pri úprave aj mazaní. Zakázaná akcia vráti 403.
- `ActivityLogs`: zapisuje sa iba zmazanie story (`entityType` `PartGroup` alebo `LabelGroup`, `description` s názvom položky, projectom a začiatkom textu story). Pridanie a úprava sa nelogujú, story line je sama osebe história.

### UI

- Jeden spoločný komponent **story line** (zoznam, pole na písanie, úprava, mazanie s potvrdením). Dostane typ a ID položky a informáciu, či je aktuálny user owner. Načíta sa sám cez API.
- Komponent sa vloží do náhľadu part group aj do náhľadu labelu ako posledná sekcia. Formulár úprav sa nemení.
- Pole na písanie používa `inputNormalize`, zoznam farby iba zo sémantických tokenov témy. Žiadne nové univerzálne atómy. Ak by bol potrebný (napr. všeobecný textarea), agent ho najprv navrhne.
- **Odznak:** v tabuľke Part groups aj Label multi part na konci riadku, iba pri počte > 0. Počty dodá `load` stránky (počet bez zmazaných). Klik otvorí náhľad. Po zavretí náhľadu, v ktorom sa story line zmenila, sa dáta stránky obnovia.
- **Profil:** nová sekcia „Story lines“ s `cardNormalize`. Dáta dodá `load` profilu. Klik na položku vedie na stránku Part groups alebo Label multi part s parametrom v URL, ktorý po načítaní otvorí náhľad danej položky (napr. `?preview=<id>`). Obe stránky tento parameter dnes nepoznajú, treba ho doplniť.

### Pojmy

- Do `GLOSSARY.md` pribudnú pojmy **Story** a **Story line** (čo sú, kto ich píše, upravuje a maže, že zámok ich neovplyvňuje). _Avoid_: komentár, poznámka, description, história (bez upresnenia).

## Rozhodnutia o testovaní

- Testuje sa iba vonkajšie správanie: čo pravidlo dovolí, čo endpoint vráti a čo zapíše do (mockovanej) DB. Nie vnútorné volania alebo tvar dotazov, okrem podmienok, ktoré tvoria pravidlo (napr. že sa číta iba `deletedAt: null`).
- Prisma klient je v testoch vždy plne mockovaný. Testy nikdy nesiahajú na produkčnú DB.
- **Švy (seams):**
  1. **Pravidlá** (`canWriteStory`, `canEditStory`, `canDeleteStory`) ako čisté funkcie. Prior art: `tests/item-ownership-rules.test.ts`.
  2. **Endpointy `/api/group-stories`** s mockovanou Prisma a session. Pokrývajú validáciu, 401/403/404, zápis do zamknutej položky, mäkké zmazanie a log zmazania. Prior art: `tests/partgroup-owner-lock.test.ts`, `tests/admin-action-guards.test.ts`.
  3. **`load` profilu a tabuliek** iba v rozsahu nových dát (počty, zoznam vlastných položiek so stories, poradie). Prior art: `tests/scrap-records-load.test.ts`.
- UI komponent sa netestuje automaticky. Overí sa ručne v aplikácii (písanie, úprava, mazanie, odznak, profil, light a dark režim).
- Kontroly: `cd Scrapify && npm run check` a `cd Scrapify && npm run test`.

## Mimo rozsah

- Pripnutá story (vždy navrchu).
- Zobrazenie stories operátorovi pri skenovaní.
- Story line vo formulári vytvárania a úprav part group alebo labelu.
- Kategórie, štítky, prílohy, obrázky, formátovanie textu, zmienky (@meno).
- Notifikácie a označenie neprečítaných stories.
- UI na obnovu zmazanej story (obnovuje sa priamo v DB).
- Stories pri scrap codes, operátoroch alebo scrap records.
- Filter alebo vyhľadávanie v zozname na profile.

## Ďalšie poznámky

- Do administrácie majú po novom prístup všetci prihlásení useri vrátane roly USER, preto môže story písať ktokoľvek z nich bez zmeny prístupu k stránkam.
- Používateľ nečaká veľa stories (skôr jednotky za rok na položku). Story line sa preto načítava celá, bez stránkovania.
- Otvorený bod: autor, ktorý nie je owner, svoju story zmazať nemôže, iba ju upraviť. Ak sa to v praxi ukáže ako nepohodlné, stačí rozšíriť `canDeleteStory`.
