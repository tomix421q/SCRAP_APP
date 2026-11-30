# Invisible in rebuild

Status: done

## Problém

Niektoré rebuild part groups sa pri rebuilde majú zapísať vždy (ako other component), ale operator s nimi nemá čo robiť. Dnes ich vidí na skenovacej stránke, môže ich odznačiť a zbytočne mu zaberajú miesto.

Popri tom existuje bug: rebuild part group s **other variant** nie je main reason. Ostatné rebuild part groups sa preto neoznačia ako other component, hoci other variant je tiež dôvod rebuildu.

## Riešenie

1. **Oprava main reason:** pri rebuilde je main reason rebuild part group so zvoleným scrap code **alebo** s other variant.
2. **Invisible in rebuild:** nový príznak rebuild part group. Operator ju v rebuild móde nevidí, ale do každého rebuild payloadu s main reason sa zapíše ako other component s príčinou = main reason. Ide v podstate o kombináciu „Cannot be reason“ + neviditeľnosť.

## Pravidlá

### Main reason (oprava, iba rebuild)

- Main reason = jediná rebuild part group so zvoleným scrap code alebo s other variant (oba naraz pri rebuilde mať nemôže).
- Keď sa main reason zmení, ostatné rebuild part groups (aj invisible) sa automaticky označia ako other component s touto príčinou a dostanú jej other component scrap code. Správa sa to rovnako ako dnes pri scrap code.
- Part group s `cannotBeMainReason` nemôže mať ani other variant (už platí na serveri).
- **Scrap mód sa nemení:** riadok s other variant ani naďalej nemôže byť príčinou other component.

### Invisible in rebuild

- Dá sa zapnúť iba pri `isRebuild`.
- Zapnutie automaticky zaškrtne a zamkne **Cannot be reason** (`cannotBeMainReason`) aj **Hide in scrap mode** (`hiddenInScrap`). Vďaka tomu invisible part group nepotrebuje vlastný other component scrap code (existujúce pravidlo pre `cannotBeMainReason`).
- Vypnutie Invisible alebo „Rebuild group“ zruší Invisible. `cannotBeMainReason` a `hiddenInScrap` ostanú zaškrtnuté, iba sa odomknú.
- Na skenovacej stránke sa invisible part group v rebuild móde **nevykreslí** (bez karty a bez hintu). Nevidno ju ani v potvrdzovacom dialógu ani v hláškach.
- Napriek tomu je jej riadok súčasťou stavu: pri zmene main reason sa automaticky označí ako other component a odošle sa v payloade. Operator ju nemôže odznačiť.
- Rebuild payload bez main reason: invisible part group sa nezapíše.
- **Hidden in rebuild for side má prednosť:** ak DMC patrí strane, pre ktorú je part group skrytá, nezapíše sa vôbec (pravidlo viditeľnosti ju vyradí ešte pred invisible).
- Invisible **nie je** pravidlo viditeľnosti v `partGroupVisibility.ts`: tie part group vyraďujú aj zo záznamu. Invisible ju iba nevykreslí.
- Server sa kvôli invisible nemení. Invisible riadok príde ako bežný other component a server ho overí existujúcimi pravidlami.
- História, records filter, export a QAD export: záznam sa správa ako bežný other component záznam.

## Zmena schémy

Iba návrh. Úpravu spravím v `schema.prisma`, `db push` spúšťa výhradne používateľ po zálohe.

```prisma
model PartGroup {
  // ...existing fields
  invisibleInRebuild Boolean @default(false)
}
```

## Admin (`/admin/partgroups`)

- **Re-build mode options:** checkbox **Invisible** (existujúci `$lib/components/ui/checkbox`, sémantické tokeny), neaktívny, kým nie je zaškrtnuté „Rebuild group“.
- Pri zapnutom Invisible sú „Cannot be reason“ aj „Hide in scrap mode“ zaškrtnuté a neaktívne (disabled).
- `partGroupSchema` (zod): pole `invisibleInRebuild`. Transform vynúti `invisibleInRebuild = isRebuild && invisibleInRebuild` a pri `invisibleInRebuild` aj `cannotBeMainReason = true` a `hiddenInScrap = true`. Server tak neverí iba UI zámku.
- Create aj update ukladajú `invisibleInRebuild`. Edit dialóg ho načíta.
- `NewGroupTable.svelte`: štítok **Invisible** pri part group.

## Skenovacia stránka (`scandmclabel`)

- `ScrapManager.svelte.ts`:
  - main reason = rebuild riadok so `selectedScrapCode` **alebo** `isOtherVariant` (`syncRebuildBigComponents`, `causeRows`),
  - nový `renderedRows`: `visibleRows` bez invisible part groups v rebuild móde. Používa ho `Rebuild.svelte`, `ActionPanel.svelte` (hlášky) a `ConfirmPayloadDialog.svelte`,
  - `visibleRows` a `relevantPayload` ostávajú vrátane invisible, aby sa riadok automaticky označil a odoslal,
  - `emptyRebuildMessage` sa počíta z `renderedRows`.
- `ConfirmPayloadDialog.svelte`: `isMainReason` zahŕňa aj other variant.
- `saveScrapSchema` (zod): v rebuilde je platná príčina aj riadok s `isOtherVariant` (bez scrap code). V scrape ostáva dnešné pravidlo.

## Akceptačné kritériá

- [ ] Rebuild s other variant na rebuild part group automaticky označí ostatné rebuild part groups ako other component s jej other component scrap code a uloženie prejde.
- [ ] Scrap mód s other variant sa nezmenil.
- [ ] Inžinier zapne Invisible iba pri Rebuild group; Cannot be reason a Hide in scrap mode sa zaškrtnú a zamknú, po vypnutí ostanú zaškrtnuté a odomknú sa.
- [ ] Priamy POST part group s `invisibleInRebuild` bez `isRebuild` uloží `false`; s `isRebuild` vynúti `cannotBeMainReason` aj `hiddenInScrap`.
- [ ] Operator invisible part group v rebuilde nevidí (karta, hlášky, potvrdzovací dialóg).
- [ ] Rebuild s main reason zapíše invisible part group ako other component so scrap code príčiny.
- [ ] Rebuild bez main reason invisible part group nezapíše.
- [ ] DMC so stranou, pre ktorú je invisible part group hidden in rebuild for side, ju nezapíše.
- [ ] Existujúce part groups po nasadení fungujú bez zmeny (`invisibleInRebuild = false`).
- [ ] Testy (mockovaný Prisma klient): zod schémy (part group transform, rebuild príčina s other variant, scrap bez zmeny) a logika `ScrapManager` pre main reason a invisible.
- [ ] `npm run check` prejde.

## Slovník

`GLOSSARY.md`: nový pojem **Invisible in rebuild** a upravený **Main reason** (už zapísané).

## Mimo rozsahu

- Other variant ako príčina other component v scrap móde.
- Serverová kontrola, že invisible part group v rebuild payloade nechýba.
- Invisible v scrap móde alebo v quantity scrape.
