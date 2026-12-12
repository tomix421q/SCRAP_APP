# Návod v administrácii (Guide)

Status: ready-for-agent

Pojmy podľa `GLOSSARY.md`. Súvisí s `.scratch/_old_scratch/assembly-scan-i18n/` (spôsob prekladov), `.scratch/_old_scratch/roles-owner-lock/` (prístup rolí do administrácie) a s pomocníkom pri maske labelu (pomocník „?“ pri poli Label code).

## Problém

- Inžinierov v administrácii pribúda a nerozumejú, ako aplikácia funguje. Hovoria, že vyplniť part group a label (Label multi part) je ťažké.
- Nevedia, že **Scrap code** a **Part view** sú iba prehľady dát z firemnej DB, ktorú spravuje IT. Tlačidlá sú v časti „Create zone“, takže to vyzerá, že sa tam niečo vytvára.
- Nevidia súvislosti medzi firemnou DB, part group, labelom, skenom operatora, scrap recordom a QAD exportom.
- Nerozumejú nastaveniam part group (Rebuild group, Cannot be reason, Invisible, Hide in rebuild for side, Hide in scrap mode, other component scrap code, QAD identity) ani pravidlám masky DMC.
- Vysvetlenia dnes existujú iba roztrúsene: v `GLOSSARY.md` (inžinieri ho nevidia) a v pomocníkovi „?“ pri maske labelu (iba po slovensky).

## Riešenie

- Nová stránka **Guide** v administrácii s návodom predvolene v **slovenčine**, s možnosťou prepnúť do **angličtiny**. Text je krátky a statický, logiku vysvetľujú hlavne animácie.
- Návod nemá **žiadne políčka, prepínače ani skúšobné formuláre**. Inžinier sa iba pozerá a nesmie nadobudnúť pocit, že niečo nastavuje. Animácie sa prehrajú samé a sú zreteľne označené ako príklad.
- Kapitoly:
  1. **Mapa toku dát**: firemná DB (IT) → part group → label → sken operatora → scrap record → QAD export. Klik na blok ukáže krátke vysvetlenie a odkaz na príslušnú obrazovku.
  2. **Postup pre nový project**: part groups → labely → allowed labels pre operatorov.
  3. **Maska DMC**: čo je maska a jej pravidlá (`*`, `{SIDE}`, `QNT-SCRAP-`), s animáciou, ako sa naskenovaný DMC porovná s maskou (✓ / ✗).
  4. **Nastavenia part group**: ku každému nastaveniu jedna malá animácia, čo uvidí operator.
  5. **QAD identity**: na čo slúži a čo robiť, keď chýba.
- Pri formulároch Part groups a Label multi part pribudnú odkazy „?“ na príslušnú kapitolu návodu.
- Dashboard administrácie: tlačidlo **Guide** v hlavičke, „Create zone“ sa premenuje na **Setup** a Scrap codes a Parts budú oddelené medzititulkom **From company DB · read-only**.

## Schválený návrh

Používateľ schválil návrh 2026-12-12: artifact „Scrapify admin guide – návrh“ (https://claude.ai/artifact/1AnCoit5gvSben7zrMwZTn, plocha „Guide page (EN / SK)“ a „Admin dashboard“). Pri implementácii je **záväzný vzhľad aj texty** z tohto návrhu (slovenské aj anglické); kde sa spec a návrh líšia, platí návrh. Oproti pôvodnému specu návrh pridáva:

- **Kapitola 1**: pri každom bloku mapy štítok roly (spravuje IT / nastavuje inžinier / vykonáva operator / automaticky · IT job) a pod mapou panel podľa vybraného bloku:
  - firemná DB, part group, label: screenshot dashboardu so zvýrazneným tlačidlom alebo dlaždicou,
  - sken operatora: screenshoty Register operator a Edit operator › Permissions a pravidlá priradenia (masky podľa projektu, Vybrať všetky, nič nevybrané = všetky labely),
  - scrap record: screenshot Assembly scan, tri karty režimov (Re-Build, Scrap, Quantity scrap) s tým, čo sa uloží, a dokončenie tlačidlom Vytvoriť scrap,
  - QAD export: beží sám, IT job každých pár hodín prenesie scrap records do QAD.
- **Kapitola 2**: kroky odkazujú aj na príslušnú kapitolu (krok part groups → kapitola 4, krok labely → kapitola 3).
- **Kapitola 4** sa volá **Vytvorenie part group** / **Creating a part group**: dva screenshoty formulára Create new component group s očíslovaným vysvetlením polí (project, part numbers, scrap codes, názvy, možnosti pre rebuild a scrap mód, fotka, QAD identity) a pod nimi animované karty nastavení.
- **Screenshoty** sú skutočné snímky aplikácie uložené ako statické obrázky (sk aj en verzia stránky používa tie isté). Snímky z návrhu sa dajú použiť; snímku dashboardu treba urobiť znova až po premenovaní „Create zone“ na „Setup“.

## User stories

### Prístup a jazyk

1. Ako user chcem na dashboarde administrácie tlačidlo Guide, aby som návod našiel bez hľadania.
2. Ako user s ľubovoľnou rolou (USER, ENGINEER, MODERATOR, ADMIN) chcem návod otvoriť, lebo nastavenia v administrácii potrebujem pochopiť bez ohľadu na rolu.
3. Ako neprihlásený návštevník nesmiem návod otvoriť; presmeruje ma na prihlásenie ako zvyšok administrácie.
4. Ako user chcem návod v slovenčine alebo angličtine a chcem medzi nimi prepínať jedným klikom.
5. Ako user chcem, aby sa návod vždy otvoril v slovenčine, lebo ide o náročné informácie a najlepšie ich pochopím v rodnom jazyku.
6. Ako user, ktorý preferuje angličtinu, si chcem návod prepnúť do angličtiny.
7. Ako user chcem, aby prepnutie jazyka v návode nezmenilo jazyk Assembly scan na tomto počítači, lebo ten patrí linke, nie mne.
8. Ako user chcem, aby pojmy z glosára (part group, label, scrap code, rebuild, other component…) ostali v oboch jazykoch anglicky, rovnako ako na obrazovke Assembly scan a vo formulároch.
9. Ako user chcem poslať kolegovi odkaz priamo na kapitolu v zvolenom jazyku.

### Mapa toku dát

10. Ako user chcem na jednej obrazovke vidieť celý tok od firemnej DB po QAD export, aby som pochopil, ako veci súvisia.
11. Ako user chcem animované spojnice medzi blokmi, ktoré ukazujú smer toku dát.
12. Ako user chcem po kliknutí na blok vidieť krátke vysvetlenie, čo to je a kde sa to v aplikácii upravuje.
13. Ako user chcem pri bloku firemnej DB vidieť, že part numbers (`vParts`) aj scrap codes (`vScrapCodes`) spravuje IT a v Scrapify sa iba prezerajú.
14. Ako user chcem vedieť, na koho sa obrátiť, keď part number alebo scrap code vo firemnej DB chýba (IT).
15. Ako user chcem z bloku part group, labelu, operatora a firemnej DB prejsť priamo na príslušnú obrazovku administrácie.
16. Ako user chcem z mapy pochopiť, že label určuje, ktoré part groups operator po naskenovaní uvidí.
17. Ako user chcem z mapy pochopiť, že part group určuje, ktoré part numbers a scrap codes sú pre ňu povolené.
18. Ako user chcem vidieť, že scrap record sa neskôr prenesie do QAD (QAD export).

### Postup pre nový project

19. Ako ENGINEER chcem krátky postup v správnom poradí (part groups → labely → allowed labels pre operatorov), aby som pri novom projekte nič nevynechal.
20. Ako ENGINEER chcem pri každom kroku odkaz na príslušnú obrazovku.
21. Ako ENGINEER chcem pri kroku part groups vedieť, že najprv musia byť part numbers a scrap codes vo firemnej DB.
22. Ako user chcem pri kroku allowed labels vedieť, že operator bez obmedzenia smie všetky labely a operator s obmedzením iba svoje.

### Maska DMC

23. Ako ENGINEER chcem vedieť, čo je maska DMC: vzor, s ktorým sa porovná celý naskenovaný DMC.
24. Ako ENGINEER chcem vedieť, že na veľkosti písmen nezáleží.
25. Ako ENGINEER chcem vedieť, že `*` znamená jedno a viac písmen alebo číslic, nezastúpi pomlčku ani medzeru a na počte `*` nezáleží.
26. Ako ENGINEER chcem vedieť, že `{SIDE}` kdekoľvek v maske znamená, že DMC musí obsahovať FR, FL, RR alebo RL.
27. Ako ENGINEER chcem vedieť, že `QNT-SCRAP-…` nie je maska DMC, ale quantity scrap label, ktorý operator vyberie tlačidlom Quantity scrap.
28. Ako ENGINEER chcem animáciu, ktorá prikladá príkladový DMC k maske znak po znaku a skončí ✓ alebo ✗, aby som pravidlá videl, nie len čítal.
29. Ako ENGINEER chcem vidieť aj príklady, ktoré nevyhovujú (chýba strana, pomlčka namiesto znaku, iná predpona), lebo práve tie sú v praxi časté.

### Nastavenia part group

30. Ako ENGINEER chcem pochopiť rozdiel medzi Group name a Interface name (operator vidí Interface name).
31. Ako ENGINEER chcem pochopiť, čo znamená Rebuild group a že rebuild part groups sa operatorovi zobrazia v rebuild móde.
32. Ako ENGINEER chcem animáciou vidieť, že Hide in scrap mode skryje part group v scrap móde a rebuild ani quantity scrap neovplyvní.
33. Ako ENGINEER chcem animáciou vidieť, že Hide in rebuild for side skryje part group v rebuilde iba pre DMC s jednou zvolenou stranou.
34. Ako ENGINEER chcem animáciou vidieť, že Cannot be reason znamená, že part group sa nedá zvoliť ako main reason, ale stále sa zapíše ako other component.
35. Ako ENGINEER chcem animáciou vidieť, že Invisible (invisible in rebuild) part group operator nevidí, ale do rebuild payloadu s main reason sa zapíše ako other component.
36. Ako ENGINEER chcem pochopiť other component scrap code: kód, ktorý dostanú ostatné part groups, keď je táto part group ich príčinou, a že ho každá rebuild part group, ktorá môže byť main reason, musí mať.
37. Ako ENGINEER chcem vedieť, že part group s cross-project part number nemá QAD identity, a preto je iba pre quantity scrap.
38. Ako ENGINEER chcem, aby bola každá animácia zreteľne označená ako príklad, aby som ju nepovažoval za skutočné nastavenie.

### QAD identity

39. Ako ENGINEER chcem vedieť, že QAD identity je identifikátor pre databázu WSW, podľa ktorého sa objednávka (DMC) spáruje so správnym dielom.
40. Ako ENGINEER chcem vedieť, že part group bez QAD identity sa zobrazí iba pre quantity scrap, nie v scrap ani rebuild móde.
41. Ako ENGINEER chcem vedieť, že zoznam hodnôt QAD identity pridáva správca aplikácie a ak hodnota chýba, mám sa obrátiť na neho.

### Odkazy „?“ z formulárov

42. Ako ENGINEER chcem pri formulári Part groups odkaz „?“, ktorý otvorí kapitolu Nastavenia part group.
43. Ako ENGINEER chcem pri poli Label code odkaz na kapitolu Maska DMC, popri existujúcom pomocníkovi.
44. Ako ENGINEER chcem pri poli QAD identity odkaz na kapitolu QAD identity.
45. Ako ENGINEER chcem, aby sa návod z formulára otvoril na novej karte, aby som nestratil rozpísaný formulár.

### Dashboard

46. Ako user chcem, aby sa časť „Create zone“ volala „Setup“, lebo nie všetko v nej sa vytvára.
47. Ako user chcem, aby boli Scrap codes a Parts oddelené medzititulkom „From company DB · read-only“, aby bolo jasné, že ich v Scrapify nemením.
48. Ako user chcem, aby počty a odkazy na dashboarde fungovali ako doteraz.

### Pohodlie a prístupnosť

49. Ako user s nastaveným obmedzením pohybu (reduced motion) chcem namiesto animácií vidieť statický stav, aby ma pohyb nerušil.
50. Ako user chcem, aby návod vyzeral dobre v light aj dark režime.
51. Ako user chcem návod čitateľný aj na užšom monitore; mapa sa môže preskupiť zhora nadol.
52. Ako user chcem, aby animácie nebežali donekonečna rýchlo a nerozptyľovali; pokojné tempo, prípadne prehranie po zobrazení kapitoly.

## Rozhodnutia o implementácii

- **Stránka**: nová rúta v administrácii (`/admin/guide`). Prístup rieši existujúci layout administrácie a pravidlá presmerovania podľa role; návod je dostupný pre všetky roly, ktoré administráciu otvoria. Stránka nič nečíta z DB ani nezapisuje.
- **Screenshoty**: statické obrázky v projekte (nie načítané za behu), s popisom `alt` v jazyku stránky. Zvýraznenie miesta na screenshote dashboardu je absolútne umiestnený rámik v percentách nad obrázkom.
- **Bez nových závislostí.** Mapa toku dát je obyčajné SVG s CSS animáciou spojníc (žiadne Svelte Flow ani iná knižnica). Animácie nastavení part group a masky DMC sú CSS/Svelte prechody nad jednoduchými makety.
- **Makety** obrazovky operatora sú zjednodušené statické kresby (bloky s textom), nie skutočné komponenty Assembly scan, a nemajú žiadne ovládacie prvky. Každá je označená štítkom „Example“ / „Príklad“.
- **Preklady**: samostatný slovník návodu pre `en` a `sk`, nie existujúce `sk.json`/`en.json` obrazovky Assembly scan (tie vyžadujú všetky štyri jazyky). Slovenčina je zdrojový slovník a anglický je typovaný tak, aby chýbajúci kľúč zlyhal v `npm run check`, rovnako ako dnes `dictionaries.ts`. Na dosadzovanie textov sa použije existujúca funkcia `t`.
- **Výber jazyka**: predvolene vždy slovenčina, bez ohľadu na jazyk počítača (cookie `locale` sa nečíta). Angličtina sa zapne parametrom `?lang=en`; čistá funkcia vráti `en` iba pre platný `en`, inak `sk`. Prepínač jazyka mení iba tento parameter v URL, nikdy cookie `locale`.
- **Kapitoly** majú stále kotvy (napr. `#flow`, `#new-project`, `#mask`, `#part-group-settings`, `#qad-identity`), aby na ne mohli odkazovať formuláre aj kolegovia.
- **Obsah** vychádza z `GLOSSARY.md` a nesmie mu protirečiť; pojmy z glosára ostávajú v oboch jazykoch anglicky. Text je čo najkratší, jedna až dve vety na blok. Pravidlá masky sa zhodujú so správaním funkcie, ktorá masku vyhodnocuje (a s existujúcim pomocníkom pri Label code).
- **Formuláre**: k existujúcim pomocníkom „?“ (Label code, QAD identity) a k nadpisu nastavení part group sa pridá odkaz na kapitolu, ktorý sa otvorí na novej karte. Existujúci obsah tooltipov sa nemení.
- **Dashboard**: tlačidlo Guide v hlavičkovej karte; „Create zone“ → „Setup“ (aj jej popis); Scrap codes a Parts (tlačidlá aj dlaždice s počtom) pod medzititulkom „From company DB · read-only“. Názvy tlačidiel a ich ciele sa nemenia.
- **Dizajn**: sémantické tokeny témy, `cardNormalize` na karty, `prefers-reduced-motion` vypína animácie. Žiadne nové univerzálne komponenty v `atoms/`; ak by sa niektorý ukázal potrebný, najprv sa navrhne v chate.

## Rozhodnutia o testovaní

- Testuje sa iba vonkajšie správanie: čo funkcia vráti pre daný vstup, nie ako je napísaná. Animácie a vzhľad sa netestujú automaticky; overí ich používateľ v prehliadači.
- **Výber jazyka návodu**: unit testy čistej funkcie pre `sk`, `en`, neplatný a chýbajúci parameter `lang`. Vzor: `tests/i18n.test.ts`.
- **Slovník návodu**: test, že slovenský a anglický slovník majú rovnaké kľúče a žiadny text nie je prázdny (chýbajúci kľúč chytí už `npm run check`, test chytí prázdne texty). Vzor: `tests/i18n.test.ts`.
- **Prístup**: doplniť do `tests/admin-access.test.ts`, že každá rola otvorí `/admin/guide` bez presmerovania.
- Kontroly: `cd Scrapify && npm run check` a `cd Scrapify && npm run test`.

## Mimo rozsahu

- Skúšobné plochy, políčka a prepínače, ktoré by napodobňovali skutočné nastavenie (skúška masky, prepínače part group).
- Kapitoly o rolách, vlastníkoch a zámkoch, o registrácii operatorov a userov; môžu prísť neskôr.
- Návod pre operatorov a preklad návodu do nepálčiny a ukrajinčiny.
- Preklad zvyšku administrácie (ostáva v angličtine).
- Úprava obsahu existujúcich tooltipov (preklad pomocníka pri Label code).
- Interaktívne prehliadky „krok za krokom“ priamo nad formulármi (tour).
- Zmeny dát vo firemnej DB a zoznamu hodnôt QAD identity.

## Ďalšie poznámky

- Obsah návodu sa podľa používateľa nebude meniť často, preto statický text v kóde stačí.
- Zoznam hodnôt QAD identity je dnes zadaný v kóde a dopĺňa ho správca aplikácie; návod to má povedať bez mena konkrétnej osoby („správca aplikácie“).
- Ak sa niektoré nastavenie part group zmení, treba spolu s glosárom upraviť aj príslušnú kapitolu návodu.

## Comments

2026-12-12, po implementácii tiketov 01 až 05:

- Používateľ zmenil medzititulok na dashboarde na **External DB · read-only** a blok mapy na „Scrap code & Part view“ / „External IT DB“ / „dáta z hlavnej DB“. Odkaz späť je v oboch jazykoch anglicky („Back to admin panel“), prepínač jazyka má vlajky.
- Opravené texty, kde návrh protirečil kódu: operator bez „Všetky masky“ a bez vybranej masky nesmie nič (nie „všetky labely“); scrap mód other components pozná; Rebuild group neskrýva part group v scrap móde; QAD identity páruje diel v databáze WSW.
- Kapitola 3 má navyše príklad „DMC dlhší než maska“. Odkazy na návod sú aj v náhľade part group iba na čítanie.
- Snímka dashboardu v kapitole 1 je iba karta Setup (bez hlavičky a karty User zone); bloky firemnej DB, part group a label na nej zvýraznia svoje tlačidlá a dlaždice.
- Chýba: vizuálna kontrola v prehliadači.
