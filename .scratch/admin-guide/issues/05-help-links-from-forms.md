# 05: Odkazy „?“ z formulárov do návodu

**What to build:** ENGINEER, ktorý vypĺňa formulár, sa jedným klikom dostane na príslušnú kapitolu návodu, ktorá sa otvorí na **novej karte**, takže rozpísaný formulár ostane. Odkazy:
- Formulár Part groups, pri nastaveniach (Rebuild group, Cannot be reason, Invisible, Hide in rebuild for, Hide in scrap mode) → `#part-group-settings`.
- Pole QAD identity vo formulári Part groups → `#qad-identity`.
- Pole Label code vo formulári Label multi part, popri existujúcom pomocníkovi „?“ → `#mask`.

Odkaz otvorí návod v jazyku podľa pravidiel návodu (jazyk počítača), parameter `lang` sa neposiela. Obsah existujúcich tooltipov sa nemení.

**Blocked by:** 01 (Stránka Guide, jazyky, postup pre nový project a úprava dashboardu) — stačia kotvy kapitol, obsah z 02 až 04 nie je potrebný.

**Status:** ready-for-agent

- [ ] Tri odkazy na správne kotvy, otvárajú sa na novej karte (`target="_blank"` s `rel="noopener"`).
- [ ] Odkaz je nenápadný, vizuálne zladený s existujúcimi pomocníkmi „?“, má prístupný názov (napr. „Open guide: DMC mask“) a funguje aj v náhľade iba na čítanie, ak sa v ňom príslušné pole zobrazuje.
- [ ] Obsah existujúcich tooltipov (pomocník pri Label code, pravidlá pre fotku) sa nemení.
- [ ] Mení sa iba formulár Part groups, formulár Label multi part a prípadne zdieľaný pomocník pri Label code; žiadne súbory návodu.
- [ ] Sémantické farebné tokeny, light aj dark režim.
- [ ] `cd Scrapify && npm run check` a `cd Scrapify && npm run test` prechádzajú.
