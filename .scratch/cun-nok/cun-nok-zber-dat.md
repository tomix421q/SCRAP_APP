2026-12-07 · aktualizované 2026-12-08 (prečistené, aktuálny stav)

# CUN linka – dotykový zber NOK dát (Pareto)

Operátor po oskenovaní NOK dielu na dotykovom paneli pár ťuknutiami zaradí chyby. Dáta idú do Pareta pre AME a PE a po každej zmene sa reportujú vyššiemu manažmentu. Nahrádza papierový zberný list.

**Termín:** MVP tento týždeň (práca na MVP od 2026-12-10), finálna verzia do Vianoc. Očakávaná životnosť 2–3 mesiace.

## Rozhodnutia
- **Kde:** samostatný modul v Scrapify (repo `tomix421q/SCRAP_APP`), route `/cun`. Obava: zbytočne preťažím Scrapify a ľudia budú zmätení. Scrapify už má login kartou, preklady sk/en/ne/uk, Pareto, xlsx export a nasadenie.
- **Jednoduchosť (krátka životnosť):** katalóg chýb a PN staticky v kóde, 2 tabuľky (`CunNokPart`, `CunNokDefect`), modul sa dá celý zmazať. Do `ScrapRecord`, `PartGroup` ani scrap codes nesiahať.
- **Glossary Scrapify sa nemení:** pojmy CUN sú len v spec.
- **Menu:** položka CUN zatiaľ viditeľná pre všetkých, panel v kiosk režime rovno na `/cun`.
- **Spec a tikety:** spec v [[cun-nok-spec]] (`20-notes/work/cun/cun-nok-spec.md`), do Scrapify ide ako `.scratch/cun-nok/spec.md`, tikety v `issues/` vypracuje agent.

## Fakty
- **Linka:** CUN, so scrap reasonmi Scrapify to nesúvisí. Zbierajú sa len NOK diely, OK kusy nie.
- **Projekty:** X540, W520, V530.
- **Štítok:** obsahuje len PN (softorino / nappa). Z PN sa určí projekt a materiál. Nie je unikátny na kus → opakovaný sken toho istého kusu sa nespozná.
- **Cavita:** 1 alebo 2, na spodnej strane dielu jedna alebo dve bodky. Vyberá operátor.
- **Sekcie:** L (ľavá), M (stred), R (pravá), layout v `Sekcie_CUN.pptx`.
- **Viac chýb na diel:** áno. Pri ďalšej chybe operátor znova vyberie sekciu, group a chybu (cavita ostáva).
- **NOK / Rework:** rework sa doteraz nerátal (Rasto, 2026-12-09) → v MVP len NOK, jedno tlačidlo „Uložiť“. Rework sa dá pridať neskôr.
- **Operátor:** celá firma má operator card login, v Scrapify už je.
- **Zmeny:** 6–14, 14–22, 22–6.
- **Výstup:** xlsx za zmenu (hárky Data + Pareto) pre report manažmentu, filtre si tím spraví v Exceli. Jednoduché Pareto aj v appke.
- **Jazyky:** SK, EN, NE, UK (UK nie je nutná). Preklady NE a UK pripravím, overia operátori.
- **Názvy chýb:** pravopisne správne.
- **Omyl:** stačí „Späť“, neskoršie opravy netreba. Eskalácia ani poznámka pri „Other“ netreba.
- **Panel:** na stole, kde je finálka a rework operátor (presný stôl zatiaľ neurčený). Dotyková obrazovka zatiaľ nie je (podľa mailu rieši Vladimír Mikula), dovtedy vývoj v prehliadači.

## Flow
Pôvodný flow z meetingu je vo [whiteboarde](https://draw.zilka-tomas.com/test-room-lMV2FeG8cLDj7egkgO4lm?d=v1098.-10.2866.1678.xm698mn4hLAx2QhjfRfS0), stránka `scrapifa`. Platí flow od Rasta (Navrh1.drawio):

```mermaid
flowchart TD
  L[Login kartou] --> SC["Sken štítku → projekt + materiál (z PN)"] --> C["Cavita ● / ●●"] --> S["Sekcia L / M / R"] --> G[Group] --> D["Detail (ak group má detaily)"]
  D -->|Ďalšia chyba| S
  D --> R["Uložiť"]
```

## Katalóg chýb
| Group | Detail | Slovensky |
|---|---|---|
| Bubble | Along the seam | Bublina pozdĺž švu |
| Bubble | On the edge | Bublina na hrane |
| Bubble | On A surface | Bublina na povrchu A |
| Bubble | From underneath | Bublina odspodu |
| Bubble | Other | Bublina iná |
| Pressmark | On A surface | Pressmark na povrchu A |
| Pressmark | Vertical surface | Pressmark na zvislom povrchu |
| Damaged | On A surface | Poškodený na povrchu A |
| Damaged | On the edge | Poškodený na hrane |
| Damaged | From underneath | Poškodený odspodu |
| NOK seam | Deco seam | NOK deco šev |
| NOK seam | Functional seam | NOK funkčný šev |
| Orange skin | – | Orange skin |
| Open wrapped edges | – | Otvorené zahnuté hrany |
| Interrupted cycle | – | Prerušený cyklus (porucha stroja) |
| Glossy surface | – | Lesklý povrch |
| Shadow line | – | Shadow line |
| Contamination under skin | – | Nečistota pod povrchom |

Zdroj: `Rework_Defect_Structure.xlsx` (Rasto), slovenské názvy zo zberného listu. Pravopis opravený (v Exceli „Presmark“, „wraped“, „Interupted“).

## PN → projekt a materiál
| Projekt | Softorino | Nappa |
|---|---|---|
| W520 | MY0575474-9L41 | MY0605504-7J20 |
| X540 | MY0617711-9L41 | MY0619668-9K21 |
| V530 | [doplniť] | [doplniť] |

V530 pozriem vo view `vParts` v Scrapify (prípadne BOM). Zdroj: zberný list (SFG, top cover po laminácii). EC-1195 má pre X540 ASM iné PN (MY0575464-9L41, MY0605487-7J20), tie sa neskenujú.

## Podklady od Rasta (2026-12-08)
- `Rework_Defect_Structure.xlsx` – katalóg groups a chýb
- `Navrh1.drawio` – flow
- `Sekcie_CUN.pptx`, `FOTO_CUN.png` – foto dielu so sekciami L / M / R a bez nich (podklad pre krok Sekcia)
- `Zberny_list_chyb_REWORKA4.xlsx` – dnešný papierový zberný list, PN a slovenské názvy
- `EC-1195_ASM_COVER_UNDERNEATH_all_variants_Welded.xlsx` – issue catalogue s fotkami OK/NOK
- `Otazky_na_aplikaciu_zber_chyb.docx` – odpovede na 1. kolo

**Fotky chýb:** v MVP netreba, len byť pripravený ich doplniť (v katalógu voliteľné pole obrázka pri chybe). Rasto myslí ukážkové fotky jednotlivých chýb (v ppt a issue catalogue), nie foto dielu. Foto dielu so sekciami je iná vec a v MVP je.

## Príbehy (user stories)
1. **Operátor – zápis:** sken → cavita → sekcia → group → chyba → uložené bez písania, pod pol minúty.
2. **Operátor – viac chýb:** „Ďalšia chyba“ a zoznam pridaných chýb, potom „Uložiť“.
3. **Operátor – materiál a projekt:** určia sa sami z PN, neznámy štítok ukáže chybu.
4. **Operátor – ovládanie:** veľké tlačidlá, „Späť“ na každom kroku, zvládne to v rukaviciach.
5. **Operátor – jazyk:** prepínač SK / EN / NE / UK.
6. **PE/AME – report za zmenu:** export xlsx (Data + Pareto) za dátum a zmenu.
7. **PE/AME – Pareto v appke:** podľa zmeny, projektu, materiálu, cavity a sekcie (ak ho Rasto po ukážke chce).
8. **PE/AME – preškolenie:** pri zázname je operátor (karta).

## Nápady na UI
- Cavita: dve veľké tlačidlá s bodkami ● / ●●.
- Sekcia: foto dielu s tromi klikateľnými plochami L / M / R vo farbách z pptx (červená, modrá, žltá).
- Group: mriežka 5 × 2, group bez detailu pridá chybu jedným ťuknutím.
- Zoznam pridaných chýb navrchu s „×“ na odobratie.

## Otvorené
- PN pre V530 (`vParts` / BOM) – pozriem ja.
- Rasto: Pareto aj na stránke? Pýtal sa, ako by to vyzeralo → 2026-12-09 poslaná ukážka (filtre dátum + zmena, KPI, Pareto graf, sekcia × cavita, projekt × materiál, tabuľka, export xlsx), čakám na odpoveď. Ukážka: `20-notes/work/cun/cun-nok-pareto-ukazka.png` (zdroj `cun-nok-pareto-ukazka.html`).
- Nový sken počas rozpracovaného dielu: upozorniť (rozhodnem pri UI).
- Presný stôl pre panel a či sa panel v sieti dostane na Scrapify server.
- Fotky chýb – neskôr.

## Čo ďalej
- Nahrať spec do `.scratch/cun-nok/` v Scrapify a nechať agenta vypracovať tikety.
- Seed katalógu a PN do `src/lib/cun/catalog.ts`.
- MVP: sken → cavita → sekcia → group → chyba → viac chýb → uloženie NOK / Rework, export xlsx za zmenu.
