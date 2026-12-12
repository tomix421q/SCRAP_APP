# 04: Nastavenia part group a QAD identity

**What to build:** V kapitole `#part-group-settings` ENGINEER pochopí nastavenia formulára Part groups. Ku každému nastaveniu je jedna až dve vety a malá animácia zjednodušenej obrazovky operatora, ktorá sa prehrá sama a je označená ako **príklad**:
- **Group name** vs. **Interface name**: operator vidí Interface name.
- **Rebuild group**: part group sa operatorovi ponúka v rebuild móde.
- **Hide in scrap mode**: v scrap móde part group zmizne; rebuild a quantity scrap sa nemenia.
- **Hide in rebuild for side**: v rebuilde zmizne iba pri DMC s jednou zvolenou stranou (napr. FR); DMC bez strany alebo s viacerými stranami neskrýva nič.
- **Cannot be reason**: part group sa nedá zvoliť ako main reason, ale zapíše sa ako other component.
- **Invisible** (invisible in rebuild): operator ju nevidí, ale do rebuild payloadu s main reason sa zapíše ako other component; hidden in rebuild for side má prednosť.
- **Other component scrap code**: kód, ktorý dostanú ostatné part groups, keď je táto part group ich príčinou; každá rebuild part group, ktorá môže byť main reason, ho musí mať.
- **Cross-project part number**: part group s takým part number nemá QAD identity, a preto je iba pre quantity scrap.

V kapitole `#qad-identity`: QAD identity je identifikátor pre databázu WSW, podľa ktorého sa objednávka (DMC) spáruje so správnym dielom. Part group bez QAD identity sa zobrazí iba pre quantity scrap. Zoznam hodnôt pridáva správca aplikácie; ak hodnota chýba, treba sa obrátiť na neho (bez mena konkrétnej osoby).

Makety sú statické kresby bez ovládacích prvkov, nie skutočné komponenty Assembly scan.

Podľa schváleného návrhu (sekcia „Schválený návrh“ specu) sa kapitola volá **Vytvorenie part group** / **Creating a part group** a nad animovanými kartami má dva screenshoty formulára Create new component group s očíslovaným vysvetlením polí: project, part numbers (+ cross-project part number), scrap codes (+ Is other component?), Group name a Interface name, možnosti pre rebuild a scrap mód, fotka, QAD identity.

**Blocked by:** 01 (Stránka Guide, jazyky, postup pre nový project a úprava dashboardu)

**Status:** ready-for-agent

- [ ] Obsah sa zhoduje s `GLOSSARY.md` a so správaním pravidiel viditeľnosti part group; nič mu neprotirečí.
- [ ] Screenshoty formulára a očíslované vysvetlenie polí zodpovedajú schválenému návrhu; screenshoty sú statické obrázky v projekte s `alt` v jazyku stránky.
- [ ] Každá animácia je označená štítkom Example / Príklad a nemá ovládacie prvky okrem prípadného „prehrať znova“.
- [ ] Názvy nastavení v návode sú presne také, ako ich ukazuje formulár Part groups.
- [ ] Pri `prefers-reduced-motion` sa zobrazí statický konečný stav každej animácie.
- [ ] Texty sú v sk aj en slovníku kapitol; menia sa iba komponenty a slovníky kapitol `#part-group-settings` a `#qad-identity`.
- [ ] Sémantické farebné tokeny, light aj dark režim, čitateľné na užšom monitore.
- [ ] Vizuálna kontrola v prehliadači (Playwright): screenshoty light/dark; prehliadač sa po kontrole zatvorí. O tom, či animácie vyhovujú, rozhoduje používateľ.
- [ ] Ak sa tiket nezmestí do jedného behu, rozdeliť ho na (a) nastavenia viditeľnosti a (b) other component scrap code, cross-project part number a QAD identity.
- [ ] `cd Scrapify && npm run check` a `cd Scrapify && npm run test` prechádzajú.
