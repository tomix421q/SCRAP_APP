# Roly, vlastník, zámok a logy

Status: done (2026-12-10; tikety 01–09 hotové, commity od 7c5fb63; tiket 10 je nápad na neskôr)

## Problém

- Inžinieri si pomýlili part groups a prepísali cudzie, namiesto toho, aby založili novú. Aplikácia nevie, komu part group alebo label patrí, a nič nebráni tomu, aby ich prepísal ktokoľvek s právom úprav.
- Roly sú zmätočné. Inžinieri majú v praxi rolu MODERATOR. Rola ENGINEER smie iba operator register. USER nesmie do administrácie vôbec.
- Akcie `label-part`, `newpart` a `newscrapcode` nekontrolujú rolu, takže priamy POST zapíše do DB aj bez prihlásenia.
- Z logov sa nedá zistiť, kto part group alebo label prepísal: logujú sa iba zmazania a riadok logu nesie iba ID, bez názvu položky. Logy sa nedajú prehľadávať. Zmazanie operátora alebo usera zmaže aj jeho logy.
- Zoznamy userov a operátorov sú mriežky veľkých kariet bez vyhľadávania. Users používajú napevno zadané farby a nikde nie je vidno, čo ktorá rola smie.

## Riešenie

- **Štyri roly s jasnými právami** definovanými na jednom mieste v kóde. Server ich vynucuje v každej admin akcii a z tej istej definície sa generuje prehľad práv v UI.
- **Owner (vlastník) a lock (zámok)** na part group aj labeli. Vlastník si položku môže dobrovoľne zamknúť. Zamknutú položku ostatní inžinieri vidia, ale nemôžu ju upraviť ani zmazať. Prepínač **Moje** ukáže moje položky.
- **Podrobnejšie logy:** zapisuje sa vytvorenie, úprava, zmazanie, zamknutie, odomknutie a zmena vlastníka, každý riadok s čitateľným popisom. Logy sa dajú prehľadávať a prežijú zmazanie operátora alebo usera.
- **Tabuľky userov a operátorov** s vyhľadávaním, pri useroch aj s filtrom podľa roly.

Rozhodnutie vlastník a zámok namiesto priradenia projektov: `docs/adr/0001-owner-lock-instead-of-project-assignment.md`.

## Matica práv

| Akcia | USER | ENGINEER | MODERATOR | ADMIN |
|---|---|---|---|---|
| Otvoriť administráciu a čítať part groups, labely, logy, Part view a Scrap code (pohľady z firemnej DB) | ✓ | ✓ | ✓ | ✓ |
| Vytvoriť, upraviť a zmazať operátora (vrátane allowed labels) | ✓ | ✓ | ✓ | ✓ |
| Spustiť kontrolu prekladov scrap codes (iba čítanie) | ✓ | ✓ | ✓ | ✓ |
| Vytvoriť part group alebo label | | ✓ | ✓ | ✓ |
| Upraviť a zmazať nezamknutú part group alebo label | | ✓ | ✓ | ✓ |
| Upraviť a zmazať zamknutú part group alebo label | | iba vlastník | ✓ | ✓ |
| Prevziať položku bez vlastníka | | ✓ | ✓ | ✓ |
| Zamknúť a odomknúť vlastnú položku | | ✓ | ✓ | ✓ |
| Odomknúť cudziu položku a zmeniť vlastníka | | | ✓ | ✓ |
| Mazať scrap records | | ✓ | ✓ | ✓ |
| Otvoriť `/admin/users` | | | ✓ | ✓ |
| Prepnúť rolu USER ↔ ENGINEER, zmazať USER a ENGINEER | | | ✓ | ✓ |
| Nastaviť rolu MODERATOR, zmazať MODERATOR | | | | ✓ |

ADMIN-a z UI nemení ani nemaže nikto (ako dnes).

## User stories

### Roly a prístup

1. Ako USER chcem po registrácii vidieť administráciu, aby som videl, ako sú nastavené part groups a labely, bez možnosti niečo pokaziť.
2. Ako USER chcem vytvárať, upravovať a mazať operátorov a ich allowed labels, aby som mohol spravovať ľudí na linke.
3. Ako USER chcem, aby tlačidlá úprav a mazania part groups a labelov boli pre mňa skryté alebo neaktívne, aby som nečakal, že niečo urobia.
4. Ako ENGINEER chcem vytvárať, upravovať a mazať part groups a labely, aby som sa staral o svoj project bez moderatora.
5. Ako ENGINEER chcem mazať scrap records, aby som mohol opraviť chybné záznamy z výroby.
6. Ako MODERATOR chcem upravovať všetko vrátane zamknutých položiek, aby som vyriešil spory a zastúpil neprítomného inžiniera.
7. Ako MODERATOR chcem prepínať userov medzi USER a ENGINEER, aby som mohol nováčikovi pridať práva, keď aplikáciu pozná.
8. Ako MODERATOR chcem mazať userov s rolou USER a ENGINEER, aby som odstránil ľudí, ktorí odišli.
9. Ako MODERATOR nechcem meniť ani mazať iných MODERATOR-ov a ADMIN-ov, aby som si nemohol pridať moc.
10. Ako ADMIN chcem nastaviť ľubovoľnú rolu okrem ADMIN a mazať aj MODERATOR-ov, aby som riadil, kto má plné práva.
11. Ako ADMIN chcem, aby každá admin akcia na serveri odmietla neprihláseného (401) a nepovolenú rolu (403), aby sa práva nedali obísť priamym POST.
12. Ako user chcem, aby sa odkaz do administrácie v menu zobrazoval každému prihlásenému, keďže do nej smie každá rola.

### Vlastník a zámok

13. Ako ENGINEER chcem, aby som sa po vytvorení part group alebo labelu automaticky stal vlastníkom, aby sa mi položka hneď ukázala v **Moje**.
14. Ako ENGINEER chcem prevziať part group alebo label bez vlastníka jedným klikom, aby som si mohol privlastniť položky spred tejto zmeny.
15. Ako ENGINEER chcem zamknúť svoju part group alebo label, aby ju iný inžinier omylom neprepísal ani nezmazal.
16. Ako ENGINEER chcem svoju položku odomknúť, aby som ju mohol dočasne sprístupniť kolegovi.
17. Ako ENGINEER nechcem zamknúť cudziu položku ani položku bez vlastníka, aby si nikto nemohol zamknúť veci iných.
18. Ako ENGINEER chcem cudziu zamknutú položku vidieť celú vrátane detailu, len ju nemôcť upraviť ani zmazať, aby som sa z nej mohol inšpirovať a overiť si nastavenie.
19. Ako ENGINEER chcem pri zamknutej položke vidieť ikonu zámku a meno vlastníka, aby som vedel, za kým ísť.
20. Ako ENGINEER chcem upravovať nezamknuté položky iných, ako doteraz, aby zámok nebol povinný a nebrzdil prácu.
21. Ako ENGINEER chcem prepínač **Moje** na Part groups aj na Label multi part, aby som videl iba položky, ktorých som vlastník.
22. Ako ENGINEER chcem pridať cudziu zamknutú part group na svoj nezamknutý label, keďže tým jej nastavenie nemením.
23. Ako vlastník zamknutého labelu chcem, aby mi nikto iný nemenil, ktoré part groups na ňom sú.
24. Ako MODERATOR chcem v úprave položky zmeniť vlastníka na iného usera s rolou ENGINEER, MODERATOR alebo ADMIN, aby som mohol odovzdať projekt po odchode alebo pri zmene zodpovednosti.
25. Ako MODERATOR chcem odomknúť cudziu položku, aby som ju mohol sprístupniť, keď je vlastník preč.
26. Ako MODERATOR chcem byť vlastníkom a zamknúť si vlastné položky ako inžinier, keďže sám spravujem projekty.
27. Ako MODERATOR chcem, aby sa po zmazaní usera jeho položky stali položkami bez vlastníka a odomkli sa, aby neostali zamknuté navždy.
28. Ako ENGINEER chcem, aby zámok platil aj pre fotku part group, materials, scrap codes a všetky príznaky, keďže sú súčasťou úpravy part group.
29. Ako vlastník chcem, aby zámok ostal zachovaný, keď MODERATOR zmení vlastníka, aby nový vlastník prevzal aj ochranu.

### Logy

30. Ako MODERATOR chcem v logoch vidieť vytvorenie, úpravu a zmazanie part group a labelu, aby som zistil, kto čo prepísal.
31. Ako MODERATOR chcem v logoch vidieť zamknutie, odomknutie, prevzatie a zmenu vlastníka, aby som vedel dohľadať spory o vlastníctvo.
32. Ako MODERATOR chcem pri každom logu čitateľný popis položky (napr. `middfield (X540)`, `operator Ján Novák (12345)`), aby log dával zmysel aj po zmazaní položky.
33. Ako MODERATOR chcem vyhľadávacie pole v hlavičke Activity, ktoré hľadá podľa mena a card ID usera aj operátora a podľa popisu položky, aby som rýchlo našiel, čo konkrétny človek robil.
34. Ako MODERATOR chcem, aby vyhľadávanie fungovalo so stránkovaním, aby som videl všetky výsledky, nielen prvú stránku.
35. Ako MODERATOR chcem, aby zmazanie operátora alebo usera nezmazalo jeho logy, aby sa história nestratila.
36. Ako ADMIN chcem, aby prehľad logov ostal rýchly aj pri veľkom počte riadkov.

### Users a operátori

37. Ako MODERATOR chcem userov v kompaktnej tabuľke (meno, e-mail, card ID, rola, dátum registrácie, akcie), aby som ich videl veľa naraz.
38. Ako MODERATOR chcem vyhľadávať userov podľa mena, e-mailu a card ID, aby som rýchlo našiel konkrétneho človeka.
39. Ako MODERATOR chcem filtrovať userov podľa roly, aby som videl napríklad všetkých ENGINEER-ov.
40. Ako MODERATOR chcem pri useroch vidieť iba akcie, ktoré smiem urobiť, aby som neskúšal nepovolené zmeny.
41. Ako MODERATOR chcem na `/admin/users` zbaliteľný prehľad práv (akcie × roly), aby som vedel vysvetliť, čo ktorá rola smie.
42. Ako ADMIN chcem, aby sa prehľad práv generoval z tej istej definície, akú používa server, aby sa nikdy nerozišiel so skutočnosťou.
43. Ako USER chcem operátorov v kompaktnej tabuľke (meno, card ID, allowed labels, kto a kedy vytvoril, akcie), aby som ich videl veľa naraz.
44. Ako USER chcem vyhľadávať operátorov podľa mena a card ID, aby som rýchlo našiel konkrétneho operátora.
45. Ako USER chcem kompaktný formulár na nového operátora nad tabuľkou, aby som nemusel rolovať.
46. Ako user chcem, aby farby rolí a odznakov používali sémantické tokeny témy, aby vzhľad sedel so zvyškom aplikácie v tmavom aj svetlom režime.

## Implementačné rozhodnutia

### Definícia práv

- Jeden hlboký modul práv rozšíri dnešný modul prístupu do administrácie. Obsahuje:
  - zoznam akcií (napr. `manageOperators`, `editPartGroups`, `deleteScrapRecords`, `manageUsers` …) a pre každú množinu povolených rolí,
  - rozhodnutie, či user smie upraviť alebo zmazať konkrétnu part group alebo label. Vstupom je rola, ID usera, vlastník a príznak zámku položky,
  - rozhodnutie, či user smie zmeniť rolu alebo zmazať iného usera. Vstupom je jeho rola, rola cieľa a cieľová rola,
  - popisy akcií pre prehľad práv v UI.
- Modul je čisto funkcionálny (bez Prisma), aby sa dal testovať samostatne a importovať aj do klienta.
- **Efektívny zámok** = `isLocked` a zároveň položka má vlastníka. Položka bez vlastníka sa vždy správa ako nezamknutá.
- Dnešné `hasRoleServer` a ručné kontroly roly (users, partgroups, scrapRecords) nahradí `requireRole` s množinou rolí z modulu práv. `hasRoleServer` sa zmaže.
- Layout guard administrácie púšťa každú rolu. Presmerovanie zostáva iba pre `/admin/users` pre roly bez prístupu. `newpart` (Part view) a `newscrapcode` (Scrap code) iba čítajú pohľady `vParts` a `vScrapCodes` z firemnej DB, takže ich vidí každá rola. Ich zakomentované form actions sa zmažú, aby v routách neostal mŕtvy kód. Odkaz do administrácie v menu sa zobrazí každému prihlásenému.
- Každá form action v administrácii volá kontrolu práv ako prvý krok: 401 bez prihlásenia, 403 pri nepovolenej role alebo zámku. Pri úprave a mazaní part group alebo labelu server načíta vlastníka a zámok z DB, nie z formulára.
- Nahrádza starý tiket `admin-action-guards` (zmazaný).

### Schéma (`db push` púšťa používateľ po zálohe)

- `PartGroup` a `LabelGroup`: nullable `ownerId` (FK na `User`, `onDelete: NoAction`, `onUpdate: NoAction`) a `isLocked Boolean @default(false)`. Index na `ownerId`. `NoAction` je zámerné: pri `SetNull` by SQL Server zamietol FK pre viacnásobné kaskádové cesty do implicitnej tabuľky label ↔ part group. Vlastníka preto nuluje aplikácia.
- Pred `db push` sa používateľovi ukáže SQL z `prisma migrate diff` (iba číta DB). Všetky zmeny sú aditívne, žiadne dáta sa nemažú.
- `User`: spätné relácie na vlastnené part groups a labely.
- `ActivityLogs`:
  - nový nullable textový stĺpec `description` (NVarChar, dĺžka cca 200),
  - index na `timestamp`,
  - relácie na `User` a `Operator` zmenené na `onDelete: SetNull`.
- Existujúce riadky: `ownerId = null`, `isLocked = false`, `description = null`. Žiadna migrácia dát.

### Vlastník a zámok

- `createPartGroup` a `createLabel` nastavia `ownerId` na prihláseného usera.
- Nové akcie na part group aj labeli:
  - **claim**: iba ak položka nemá vlastníka, ENGINEER a vyššie,
  - **lock** a **unlock**: lock smie iba vlastník, unlock vlastník, MODERATOR a ADMIN,
  - **changeOwner**: MODERATOR a ADMIN, cieľový user musí mať rolu ENGINEER, MODERATOR alebo ADMIN.
- Zmena vlastníka zachová `isLocked`.
- Zmazanie usera v jednej transakcii nastaví jeho položkám `ownerId = null` a `isLocked = false` a až potom ho zmaže.
- Kontrola zámku platí pre úpravu (všetky polia vrátane fotky, materials, scrap codes, príznakov a väzby label ↔ part groups) a zmazanie. Väzbu label ↔ part groups riadi iba zámok labelu.
- Zoznamy Part groups a Label multi part:
  - načítajú vlastníka (meno) a zámok,
  - prepínač **Moje** filtruje na serveri podľa `ownerId` prihláseného usera, stav je v URL,
  - pri zamknutej položke je ikona zámku a meno vlastníka,
  - tlačidlá úprav a mazania sa zobrazia podľa modulu práv.
- Výber nového vlastníka používa existujúci `Combobox`.

### Logy

- `writeToLogger` dostane voliteľný `description`.
- Nové typy akcií: `LOCK`, `UNLOCK`, `OWNER_CHANGE`. Prevzatie sa loguje ako `OWNER_CHANGE`.
- Logujú sa `CREATE`, `EDIT` a `DELETE` pre `PartGroup` aj `LabelGroup`, každý s popisom `názov (project)` v čase akcie. Operátori dostanú popis `meno (card ID)`.
- Načítanie logov na `/admin` prijme textový parameter vyhľadávania z URL. Filtruje cez `OR` (contains) na meno a `cardId` usera, meno a `cardId` operátora a na `description`. Číselné porovnanie `cardId` sa použije iba vtedy, keď je hľadaný výraz číslo. Počet strán sa počíta z filtrovaného počtu.
- Vyhľadávacie pole je v hlavičke karty Activity, medzi nadpisom a „Total Logs“.
- Čistenie logov sa nerobí.

### Users a operátori

- Obe stránky prejdú z mriežky kariet na existujúci `ui/table`, ako Scrap records.
- Users:
  - stĺpce meno, e-mail, card ID, rola ako `Badge` so sémantickými tokenmi, dátum registrácie, akcie,
  - vyhľadávanie (meno, e-mail, card ID) a filter roly cez `Combobox`, oboje v URL,
  - ponuka rolí v zmene roly a tlačidlo zmazania sa riadia modulom práv,
  - server rovnaké pravidlá vynúti.
- Prehľad práv: zbaliteľná tabuľka akcie × roly nad zoznamom userov, generovaná z modulu práv.
- Operátori: kompaktný formulár nad tabuľkou. Stĺpce meno, card ID, allowed labels ako `Badge`, kto a kedy vytvoril, akcie (existujúci edit dialóg). Vyhľadávanie podľa mena a card ID.
- Žiadne napevno zadané farby (`bg-black`, `bg-gray-800`, gradientové nadpisy). Používajú sa iba tokeny témy a triedy `cardNormalize` a `inputNormalize`.
- Nový univerzálny komponent sa nevytvára bez návrhu v chate.

## Rozhodnutia o testovaní

- Dobrý test overuje vonkajšie správanie: čo vráti funkcia práv pre danú rolu a položku, a čo form action zapíše do (mockovanej) DB a vráti v odpovedi. Netestujú sa interné volania.
- **Seam 1, modul práv** (čisté funkcie): celá matica rolí, rozhodnutie o úprave a zmazaní položky (vlastník, cudzí, bez vlastníka, zamknutá, nezamknutá) a pravidlá zmeny roly a mazania userov. Prior art: `tests/admin-access.test.ts`.
- **Seam 2, form actions a load funkcie s mockovaným Prisma:**
  - 401 a 403 pre každú admin routu,
  - zamknutá položka odmietnutá pre cudzieho ENGINEER-a a povolená pre vlastníka a MODERATOR-a,
  - claim, lock, unlock a changeOwner,
  - `ownerId` nastavený pri vytvorení,
  - zápis logov s popisom,
  - pravidlá zmeny roly a mazania userov, vrátane odomknutia položiek pri zmazaní,
  - vyhľadávanie v logoch a filter **Moje**.
  - Prior art: `tests/operator-register-actions.test.ts`, `tests/require-role.test.ts`, `tests/partgroup-*.test.ts`, `tests/scrap-records-load.test.ts`.
- UI tabuliek sa netestuje automaticky, iba vizuálnou kontrolou.
- Testy nikdy nesiahajú na reálnu DB, Prisma je vždy mockovaný.

## Mimo rozsah

- Priraďovanie inžinierov k projectom a pojem proces (predprocesy).
- Automatické zamykanie novej položky.
- Zámok na operátoroch.
- Čistenie a archivácia logov.
- Akékoľvek zmeny vzhľadu alebo obsahu stránok Part view (`newpart`) a Scrap code (`newscrapcode`) okrem zmazania zakomentovaných akcií.
- Migrácia rolí. Používateľ ju urobí ručne v `/admin/users`: dnešní ENGINEER-i budú USER, dnešní MODERATOR-i budú ENGINEER, okrem 1 až 2 ľudí.

## Ďalšie poznámky

- V kóde už existuje „project lock“: v úprave part group sa nedá meniť `vProject`. S týmto zámkom nesúvisí. Nové polia sa preto volajú `ownerId` a `isLocked`.
- Rola je v DB `String`, preto nové pravidlá nevyžadujú zmenu typu stĺpca.
- Pojmy: `GLOSSARY.md` (USER, ENGINEER, MODERATOR, ADMIN, Owner, Lock).
