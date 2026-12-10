# Scrapify

Interná výrobná aplikácia na evidenciu chybných dielov: operátor naskenuje diel a zaznamená, či ide do scrapu alebo na rebuild a z akého dôvodu.

## Obrazovky

**Assembly scan**:
Obrazovka, na ktorej operátor naskenuje label a zadá scrap, rebuild alebo quantity scrap. Ako jediná časť aplikácie je viacjazyčná; pojmy z tohto glosára v nej ostávajú anglicky v každom jazyku.
_Avoid_: scandmclabel, skenovacia stránka

## Záznamy

**Scrap record**:
Jeden zaznamenaný chybný diel (alebo množstvo dielov) jednej part group, ktorý vytvoril operátor alebo používateľ svojou kartou.
_Avoid_: záznam, entry, scrap (ako podstatné meno pre záznam)

**Scrap**:
Typ scrap recordu, pri ktorom sa diel natrvalo vyraďuje.
_Avoid_: odpad, reject

**Rebuild**:
Typ scrap recordu, pri ktorom sa diel nevyraďuje, ale ide na opravu alebo prestavbu.
_Avoid_: repair, oprava

**Quantity scrap**:
Typ scrap recordu zadaný množstvom bez skenovania konkrétneho dielu, viazaný na quantity scrap label.
_Avoid_: hromadný scrap, QNT

**Label**:
DMC kód konkrétneho hotového výrobku (napr. dverí), ktorý operátor naskenuje; jednoznačne identifikuje výrobok v scrap recorde. Nie je to part number komponentu.
_Avoid_: barcode, štítok, kód (bez upresnenia)

**Quantity scrap label**:
Label, ktorý nepatrí fyzickému dielu, ale zastupuje skupinu dielov, pre ktoré sa scrap zadáva množstvom.

**Payload**:
Jedno uloženie formulára na skenovacej stránke (scrap, rebuild alebo quantity scrap), ktoré vytvorí jeden alebo viac scrap recordov. Všetky scrap recordy jedného payloadu majú rovnaké payload ID (`payloadRecId`, UUID generované serverom). Opätovné uloženie toho istého labelu je nový payload s novým ID. Scrap recordy spred zavedenia payload ID ho nemajú.
_Avoid_: dávka, batch, submit (ako podstatné meno)

## Diely a dôvody

**Project**:
Vozidlový projekt (napr. X540), do ktorého patria part groups, labely a scrap codes.
_Avoid_: vProject, program

**Part group**:
Komponent hotového výrobku v rámci projektu (napr. middfield, beltline, armrest), ku ktorému sa scrap record viaže; určuje, ktoré part numbers a scrap codes sú pre neho povolené.
_Avoid_: skupina, group (bez upresnenia), component group

**Hidden in scrap**:
Nastavenie part group, ktorým ju inžinier skryje v scrap móde: operator ju pri scrape nevidí a nemôže byť ani príčinou other component. Rebuild a quantity scrap neovplyvňuje. Predvolene je každá part group v scrap móde viditeľná.
_Avoid_: show in scrap, scrap group, vypnutá group

**Hidden in rebuild for side**:
Nastavenie part group, ktorým ju inžinier skryje v rebuild móde pre vybrané strany dielu (FR, FL, RR, RL). Ak naskenovaný DMC obsahuje práve jednu z týchto strán, operator part group pri rebuilde nevidí a nemôže byť ani main reason, ani other component, ani jeho príčinou. DMC bez strany alebo s viacerými rôznymi stranami neskrýva nič. Scrap a quantity scrap neovplyvňuje.
_Avoid_: side filter, hidden side, skrytá strana

**Invisible in rebuild**:
Nastavenie rebuild part group, ktorým ju inžinier skryje pred operatorom v rebuild móde, ale nie zo záznamu: operator ju pri rebuilde nevidí, a predsa sa do každého rebuild payloadu s main reason zapíše ako other component s jeho príčinou. Takáto part group nemôže byť main reason a v scrap móde je vždy hidden in scrap. Hidden in rebuild for side má prednosť: pre skrytú stranu sa nezapíše vôbec.
_Avoid_: hidden (bez upresnenia), auto other component, neviditeľná group

**QAD identity**:
Identifikátor part group v systéme QAD. Part group bez QAD identity je určená iba pre quantity scrap: v scrap ani rebuild móde sa nezobrazuje.
_Avoid_: qad id, QAD kód

**Part number**:
Číslo materiálu konkrétnej varianty komponentu v part group. V rámci jedného labelu patrí part number do jedinej part group; naprieč labelmi môže byť vo viacerých.
_Avoid_: PN, materiál (bez upresnenia)

**Cross-project part number**:
Part number v part group, ktorý firemná DB vedie pod iným projectom než part group alebo pod žiadnym projectom (napr. univerzálny clip vedený pod 205 v part group projektu X540). Project part group sa tým nemení; scrap codes aj labely ostávajú z projektu part group. Part group s cross-project part number nemá QAD identity, a preto je určená iba pre quantity scrap.
_Avoid_: sub project, foreign part number, cudzí PN

**Part lookup**:
V quantity scrap móde operator naskenuje alebo napíše part number a aplikácia zobrazí part group, ktorá ho obsahuje, s už vybraným part number. Množstvo a scrap code zadáva operator ručne. Naskenovaný kód sa nikam neukladá.
_Avoid_: filter, search, vyhľadávanie (bez upresnenia)

**Scrap code**:
Kód dôvodu, prečo je diel chybný, s popisom; platí v rámci projektu.
_Avoid_: reason code, chybový kód, scrap reason

## Výnimky v scrap recorde

**Other component**:
Príznak scrap recordu: chybný bol iný komponent, nie samotný diel z part group.
_Avoid_: iný diel

**Other component scrap code**:
Scrap code, ktorý inžinier určil v part group ako dôvod pre ostatné part groups, keď je táto part group ich príčinou (pri rebuilde aj pri scrape); part group má najviac jeden. Scrap records pridružených part groups (s príznakom other component) nesú scrap code príčiny, nie svoj vlastný. Každá rebuild part group ho musí mať, okrem tých, ktoré nemôžu byť main reason.
_Avoid_: other component flag, kód iného komponentu

**Main reason**:
Pri rebuilde dôvod na jedinej rebuild part group, ktorá je príčinou: buď zvolený scrap code, alebo other variant. Ostatné zaškrtnuté part groups v tom istom payloade sú other component. Inžinier môže rebuild part group označiť, že main reason mať nemôže; takú part group operator pri rebuilde nevyberá ako príčinu, ale stále sa zapisuje ako other component.
_Avoid_: hlavný dôvod, primary reason

**Other variant**:
Príznak scrap recordu: reálne sa scrapovala iná varianta dielu, než určuje label. Platí vždy, keď má záznam replacement part, aj pri quantity scrape.
_Avoid_: iná varianta, náhradná varianta

**Replacement part**:
Part number varianty, ktorá sa reálne scrapovala namiesto varianty určenej labelom.
_Avoid_: náhradný diel, replacement material, náhradný materiál

## Ľudia

**Operator**:
Pracovník výroby bez používateľského účtu, ktorý sa identifikuje kartou a zaznamenáva scrap records.
_Avoid_: user, pracovník

**User**:
Kancelársky pracovník (typicky inžinier) s účtom a jednou rolou: USER, ENGINEER, MODERATOR alebo ADMIN. Svojou kartou môže zaznamenávať scrap records rovnako ako operator.
_Avoid_: operator, account

**USER (rola)**:
Predvolená rola po registrácii. Vidí administráciu, ale mení v nej iba operatorov (vytvára, upravuje a maže ich).
_Avoid_: guest, viewer

**ENGINEER (rola)**:
Rola inžiniera, ktorý sa stará o svoje part groups a labely: zakladá, upravuje a maže ich a môže si ich zamknúť. Smie mazať scrap records.
_Avoid_: technológ, moderator

**MODERATOR (rola)**:
Rola s plnými právami nad údajmi aplikácie vrátane part groups a labelov zamknutých iným inžinierom. Userov s rolou USER a ENGINEER smie prepínať medzi týmito dvoma rolami a mazať ich.
_Avoid_: admin, hlavný inžinier

**ADMIN (rola)**:
Rola s právami MODERATOR, ktorá navyše smie nastaviť ľubovoľnú rolu a mazať aj userov s rolou MODERATOR.
_Avoid_: superuser, moderator

**Owner**:
User, ktorému patrí part group alebo label. Položka môže mať viac vlastníkov a všetci sú si rovní, žiadny nie je hlavný. Pri vytvorení sa jediným vlastníkom stane autor. Položku bez vlastníka si môže ENGINEER prevziať. Ďalších vlastníkov pridáva a odoberá ktorýkoľvek vlastník, MODERATOR alebo ADMIN. ENGINEER sa na cudziu položku nepridá sám, MODERATOR a ADMIN sa môžu pridať kamkoľvek. Vlastník je ten, kto smie položku zamknúť; bez zámku ju upravuje každý ENGINEER.
_Avoid_: autor, creator, správca, hlavný vlastník, spoluvlastník (každý je jednoducho Owner)

**Lock**:
Dobrovoľné zamknutie part group alebo labelu niektorým z jej vlastníkov (ENGINEER aj MODERATOR). Zámok patrí položke, nie osobe: odomknúť ho môže ktorýkoľvek vlastník. Zamknutú položku upravuje a maže iba jej vlastník, MODERATOR a ADMIN, ostatní ju vidia iba na čítanie. Položka bez vlastníka sa správa ako odomknutá. Zámok part group nebráni tomu, aby ju niekto pridal na svoj label.
_Avoid_: permission, oprávnenie, zablokovanie

**Allowed label**:
Label (DMC maska), ktorý má operator povolený skenovať. Operator s obmedzením smie zaznamenať scrap records iba na svoje allowed labels; ak nemá žiadny, nesmie nič. Operator bez obmedzenia smie všetky labely. Platí aj pre quantity scrap labels. Useri s účtom obmedzení nie sú.
_Avoid_: permission, oprávnenie, právo

**Card ID**:
Číslo zamestnaneckej karty, ktorým sa operator alebo user identifikuje pri zázname; v scrap recorde je uvedené ako Created by.
_Avoid_: operator ID, číslo operátora

## Export

**QAD export**:
Príznak, že scrap record bol prenesený do podnikového systému QAD.
_Avoid_: export (bez upresnenia), synchronizácia
