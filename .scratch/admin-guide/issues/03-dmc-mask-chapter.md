# 03: Maska DMC

**What to build:** V kapitole `#mask` návodu ENGINEER pochopí, čo je maska DMC a podľa akých pravidiel sa s ňou porovná naskenovaný DMC. Krátky text vysvetlí:
- Maska je vzor, s ktorým sa musí zhodovať **celý** naskenovaný DMC. Na veľkosti písmen nezáleží.
- `*` = jedno a viac písmen alebo číslic; nezastúpi pomlčku ani medzeru; na počte `*` nezáleží.
- `{SIDE}` kdekoľvek v maske = DMC musí obsahovať FR, FL, RR alebo RL.
- `QNT-SCRAP-…` (napr. `QNT-SCRAP-540`) nie je maska DMC, ale quantity scrap label; operator ho vyberie tlačidlom Quantity scrap a zadá množstvá.

Animácia, ktorá sa prehrá sama a je označená ako **príklad**, prikladá príkladový DMC k maske a skončí ✓ alebo ✗. Príklady pokrývajú zhodu aj typické chyby (chýba strana pri `{SIDE}`, pomlčka tam, kde `*` čaká znak, iná predpona, DMC dlhší než maska). Kapitola nemá žiadne políčko na zadanie vlastnej masky.

**Blocked by:** 01 (Stránka Guide, jazyky, postup pre nový project a úprava dashboardu)

**Status:** ready-for-agent

- [ ] Pravidlá v texte sa zhodujú so správaním funkcie, ktorá masku vyhodnocuje (`matchDmcWithMask`), a s pomocníkom pri poli Label code. Výsledok ✓/✗ každého príkladu zodpovedá tomu, čo by vrátila táto funkcia (overiť testom nad príkladmi).
- [ ] Animácia nemá žiadne ovládacie prvky okrem prípadného tlačidla „prehrať znova“; je označená štítkom Example / Príklad.
- [ ] Pri `prefers-reduced-motion` sa príklady zobrazia staticky s výsledkom.
- [ ] Texty sú v sk aj en slovníku kapitoly; mení sa iba komponent a slovník tejto kapitoly (a test príkladov).
- [ ] Sémantické farebné tokeny, light aj dark režim.
- [ ] Vizuálna kontrola v prehliadači (Playwright): screenshoty light/dark; prehliadač sa po kontrole zatvorí. O tom, či animácia vyhovuje, rozhoduje používateľ.
- [ ] `cd Scrapify && npm run check` a `cd Scrapify && npm run test` prechádzajú.
