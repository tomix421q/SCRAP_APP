## UI komponenty a dizajn systém

- **Zákaz duplicity UI:** Nikdy nevytváraj nové inline tabuľky, karty, modaly ani selektory, ak už v projekte existuje riešenie.
- **Dostupné zdieľané komponenty:**
  - Výbery a selektory: VŽDY použi existujúci `$lib/components/atoms/Combobox.svelte`. Nevytváraj vlastné `<select>` ani nové comboboxy.
  - Karty a layout: Používaj výhradne štandardný kontajner zhodný s `$lib/components/...`.
- **Dizajnové pravidlá a Tailwind:**
  - NIKDY nepoužívaj náhodné priame farby (napr. `bg-blue-500`, `text-gray-400`, `border-zinc-700`).
  - VŽDY používaj sémantické tokeny z témy: `bg-card`, `bg-background`, `text-primary`, `text-muted-foreground`, `border-border`.
  - Pre formuláre a karty dôsledne zachovávaj triedy projektu: `cardNormalize`, `inputNormalize`.
- **TypeScript v šablóne:** generiká a pretypovania (`querySelector<HTMLFormElement>`, `as Typ`) nepíš priamo vo výrazoch v šablóne. Daj ich do funkcie v `<script lang="ts">` a v šablóne volaj iba ju. `prettier-plugin-svelte` ich v šablóne potichu zmaže a chybu odhalí až `npm run check`.
- **Vytváranie nových univerzálnych komponentov:**
  - Ak chýba univerzálny komponent (napr. `Card.svelte`, `Table.svelte`), NEVYTVÁRAJ ho autonómne. Najprv navrhni riešenie v chate.
  - Univerzálne komponenty patria výhradne do `$lib/components/atoms/`. Pri návrhu zváž, či stačia čisté `$props()`, alebo je vhodnejšia kompozícia cez Svelte 5 snippets (`Snippet`, `{@render children()}`).
- **Zdieľané pomocné funkcie (`$lib/utils`):**
  - Pred písaním novej pomocnej logiky VŽDY najprv skontroluj `$lib/utils` (napr. `fuzzyPattern`, `convertTime`, `ErrorHandler`).
  - Ak máš návrh na zlepšenie existujúcej funkcie, najprv sa opýtaj a vysvetli dôvod.
  - Nové pomocné funkcie píš čisto, typovo bezpečne a genericky tak, aby boli prenositeľné do iných projektov.

## Kontext aplikácie a pravidlá pre Code Review

- **Typ projektu:** Ide o výhradne internú intranetovú/priemyselnú aplikáciu (beží v lokálnej firemnej sieti, žiadny verejný internet).
- **Pri hodnotení kódu (`code-review`) VŽDY vynechaj:**
  - Akékoľvek SEO odporúčania (meta tagy, sitemapy, SSR indexovanie, OpenGraph, robot sémantiku).
  - Prehnané verejné bezpečnostné poučky (striktný verejný CSRF, striktné HTTPS/HSTS hlavičky, rate-limiting na verejné IP), pokiaľ priamo neohrozujú integritu internej databázy.
- **Na čo sa pri hodnotení VÝHRADNE sústrediť:**
  - Korektné používanie Svelte 5 rún (`$state`, `$derived`, `$derived.by`, `$effect`, `$props`). Uprednostňuj `$derived` pred manuálnou synchronizáciou v `$effect`.
  - Striktná TypeScript typová bezpečnosť (odstraňovanie zbytočných `any`).
  - Správne ošetrenie asynchrónnych stavov a logické chyby pri zápise do databázy (Prisma).
- **Pravidlá komunikácie a workflow:**
  - Komunikuj výhradne v slovenčine (stručne, vecne, k veci).
  - Samotný kód, názvy premenných, typov a komentáre píš výhradne po anglicky.
  - Pri každej zmene stručne vysvetli, prečo sa robí a čo zlepšuje.
  - Pri nových konceptoch alebo refaktoringu sa najprv opýtaj na názor a navrhni smer, ale neaplikuj plošné zmeny, ktoré by mohli rozbiť funkčnosť aplikácie.

## Umiestnenie kódu a príkazy

- Samotná aplikácia, `package.json` a Prisma ležia v podpriečinku `Scrapify/`.
- Správca balíčkov je **npm** (`package-lock.json`). Bun ani `bunx` nepoužívaj.
- VŠETKY terminálové príkazy (npm, testy, typecheck, prisma) VŽDY spúšťaj vnútri tohto podpriečinka:
  - napr. `cd Scrapify && npm run check`
  - napr. `cd Scrapify && npm run test`
- Všetky súbory kódu a komponentov hľadaj a upravuj v ceste `Scrapify/src/...`.

- **Špecifikácie (`/to-spec`) a tikety v `.scratch/`:** píš VŽDY po slovensky (názvy sekcií aj obsah). Kódové identifikátory (názvy modelov, polí, rút, príkazov) ostávajú v pôvodnom tvare.
- **Po napísaní specu (`/mattpocock-skills:to-spec`)** vždy ponúkni rozdelenie na tikety príkazom `/mattpocock-skills:to-tickets`. Claude ho nevidí ani nespustí sám (`disable-model-invocation`), spúšťa ho používateľ.

- **Produkčná DB:** `Scrapify/.env` mieri na PRODUKČNÚ databázu (jediná dostupná). Claude NIKDY nespúšťa `prisma db push`, `migrate`, `db execute`, testy zapisujúce do DB ani skripty s zápisom proti nej. Schému iba upraví v `schema.prisma` a navrhne ju na schválenie; `db push` robí výhradne používateľ po zálohe. Povolené je čítanie, `npm run check` a testy s mockovaným Prisma klientom.

- **Subagenti:** Pri malých úlohách, ktoré nezávisia od seba ani od rozpracovanej zmeny, môže Claude zakladať subagentov a robiť ich paralelne. Závislé kroky robí sám postupne.

## Správy commitov

Predmety commitov, ktoré menia `Scrapify/src` alebo `Scrapify/prisma`, sa zobrazujú inžinierom v aplikácii (dialóg Changelog, číta ich `Scrapify/vite.config.ts` pri builde). Zobrazuje sa iba predmet a čas, nie hash ani telo správy.

- **Zmena viditeľná pre používateľa:** predmet po anglicky v rozkazovacom spôsobe, bez prefixu, opisuje, čo sa zmenilo v aplikácii a prečo (napr. „Hide the Assembly scan result message after a language switch“).
- **Technická zmena** (formátovanie, refaktoring bez zmeny správania, typy, testy, závislosti, konfigurácia nástrojov, inštrukcie pre Claude, `.git-blame-ignore-revs`): predmet začína `chore:` (napr. `chore: Format code with Prettier`). Changelog takéto commity vynecháva.
- Commit nemiešaj: zmenu viditeľnú pre používateľa a technickú zmenu daj do samostatných commitov.
- Čisto formátovací commit pridaj s plným hashom do `.git-blame-ignore-revs` v ďalšom commite. Ak sa hash zmení (rebase, amend), súbor aktualizuj.

## Agent skills

### Issue tracker

Issues and specs live as markdown files under `.scratch/`. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context domain docs use the root `GLOSSARY.md` and `docs/adr/`. See `docs/agents/domain.md`.
