## UI komponenty a dizajn systém

- **Zákaz duplicity UI:** Nikdy nevytváraj nové inline tabuľky, karty, modaly ani selektory, ak už v projekte existuje riešenie.
- **Dostupné zdieľané komponenty:**
  - Výbery a selektory: použi existujúci `$lib/components/atoms/Combobox.svelte`. Nevytváraj vlastné `<select>` ani nové comboboxy.
  - Karty a layout: kartu postav na CSS triede `cardNormalize` (`src/styles/shadCn.css`), nie na vlastnom kontajneri.
- **Dizajnové pravidlá a Tailwind:**
  - Farby píš sémantickými tokenmi témy (`bg-card`, `bg-background`, `text-primary`, `text-muted-foreground`, `border-border`), aby fungovali v light aj dark režime. Priame farby Tailwindu (napr. `bg-blue-500`, `text-gray-400`, `border-zinc-700`) nepoužívaj. Farbu rámika meň triedou s `!` (napr. `border-primary/20!`), lebo `src/styles/shadCn.css` vynucuje farbu rámikov všetkým prvkom cez `!important` a bežná trieda sa ignoruje. V inline štýloch používaj základné premenné témy, napr. `hsl(var(--chart-warning))`, lebo premenné `--color-*` z `@theme inline` môžu za behu chýbať.
  - Pre formuláre a karty dôsledne zachovávaj triedy projektu: `cardNormalize`, `inputNormalize`.
- **TypeScript v šablóne:** generiká a pretypovania (`querySelector<HTMLFormElement>`, `as Typ`) nepíš priamo vo výrazoch v šablóne. Daj ich do funkcie v `<script lang="ts">` a v šablóne volaj iba ju. `prettier-plugin-svelte` ich v šablóne potichu zmaže a chybu odhalí až `npm run check`.
- **Vytváranie nových univerzálnych komponentov:**
  - Ak chýba univerzálny komponent (napr. `Card.svelte`, `Table.svelte`), nevytváraj ho sám. Najprv navrhni riešenie v chate.
  - Univerzálne komponenty patria výhradne do `$lib/components/atoms/`. Pri návrhu zváž, či stačia čisté `$props()`, alebo je vhodnejšia kompozícia cez Svelte 5 snippets (`Snippet`, `{@render children()}`).
- **Zdieľané pomocné funkcie (`$lib/utils`):**
  - Pred písaním novej pomocnej logiky najprv skontroluj `$lib/utils` (napr. `describeError.ts`, `ttlCache.ts`, `partName.ts`).
  - Ak máš návrh na zlepšenie existujúcej funkcie, najprv sa opýtaj a vysvetli dôvod.
  - Nové pomocné funkcie píš čisto, typovo bezpečne a genericky tak, aby boli prenositeľné do iných projektov.

## Kontext aplikácie a pravidlá pre Code Review

- **Typ projektu:** Ide o výhradne internú intranetovú/priemyselnú aplikáciu (beží v lokálnej firemnej sieti, žiadny verejný internet).
- **Pri hodnotení kódu (`code-review`) vynechaj:**
  - Akékoľvek SEO odporúčania (meta tagy, sitemapy, SSR indexovanie, OpenGraph, robot sémantiku).
  - Prehnané verejné bezpečnostné poučky (striktný verejný CSRF, striktné HTTPS/HSTS hlavičky, rate-limiting na verejné IP), pokiaľ priamo neohrozujú integritu internej databázy.
- **Na čo sa pri hodnotení sústrediť prioritne:**
  - Korektné používanie Svelte 5 rún (`$state`, `$derived`, `$derived.by`, `$effect`, `$props`). Uprednostňuj `$derived` pred manuálnou synchronizáciou v `$effect`.
  - Striktná TypeScript typová bezpečnosť (odstraňovanie zbytočných `any`).
  - Správne ošetrenie asynchrónnych stavov a logické chyby pri zápise do databázy (Prisma).
  - Validácia vstupu na serveri (zod) a kontrola rolí pri akciách.
- **Pravidlá komunikácie a workflow:**
  - Komunikuj výhradne v slovenčine (stručne, vecne, k veci).
  - Samotný kód, názvy premenných, typov a komentáre píš výhradne po anglicky.
  - Pri každej zmene stručne vysvetli, prečo sa robí a čo zlepšuje.
  - Pri nových konceptoch alebo refaktoringu sa najprv opýtaj na názor a navrhni smer, ale neaplikuj plošné zmeny, ktoré by mohli rozbiť funkčnosť aplikácie.

## Umiestnenie kódu a príkazy

- Samotná aplikácia, `package.json` a Prisma ležia v podpriečinku `Scrapify/`.
- Správca balíčkov je **npm** (`package-lock.json`). Bun ani `bunx` nepoužívaj: `bun add` raz vytvoril `bun.lock` a nechal `package-lock.json` neaktuálny.
- Terminálové príkazy (npm, testy, typecheck, prisma) spúšťaj vnútri tohto podpriečinka:
  - napr. `cd Scrapify && npm run check`
  - napr. `cd Scrapify && npm run test`
- Všetky súbory kódu a komponentov hľadaj a upravuj v ceste `Scrapify/src/...`.

- **Špecifikácie (`/to-spec`) a tikety v `.scratch/`:** píš po slovensky (názvy sekcií aj obsah). Kódové identifikátory (názvy modelov, polí, rút, príkazov) ostávajú v pôvodnom tvare.
- **Po napísaní specu (`/mattpocock-skills:to-spec`)** vždy ponúkni rozdelenie na tikety príkazom `/mattpocock-skills:to-tickets`. Claude ho nevidí ani nespustí sám (`disable-model-invocation`), spúšťa ho používateľ.

- **Produkčná DB:** `Scrapify/.env` mieri na PRODUKČNÚ databázu (jediná dostupná). Claude NIKDY nespúšťa `prisma db push`, `migrate`, `db execute`, testy zapisujúce do DB ani skripty s zápisom proti nej. Schému iba upraví v `schema.prisma` a navrhne ju na schválenie; `db push` robí výhradne používateľ po zálohe. Povolené je čítanie, `npm run check` a testy s mockovaným Prisma klientom.

## Správy commitov

Predmety commitov, ktoré menia `Scrapify/src` alebo `Scrapify/prisma`, sa zobrazujú inžinierom v aplikácii (dialóg Changelog, číta ich `Scrapify/vite.config.ts` pri builde). Zobrazuje sa iba predmet a čas, nie hash ani telo správy.

- **Zmena viditeľná pre používateľa:** predmet po anglicky v rozkazovacom spôsobe, bez prefixu, opisuje, čo sa zmenilo v aplikácii a prečo (napr. „Hide the Assembly scan result message after a language switch“).
- **Technická zmena** (formátovanie, refaktoring bez zmeny správania, typy, testy, závislosti, konfigurácia nástrojov, inštrukcie pre Claude, `.git-blame-ignore-revs`): predmet začína `chore:` (napr. `chore: Format code with Prettier`). Changelog takéto commity vynecháva.
- Commit nemiešaj: zmenu viditeľnú pre používateľa a technickú zmenu daj do samostatných commitov.
- Čisto formátovací commit pridaj s plným hashom do `.git-blame-ignore-revs` v ďalšom commite. Ak sa hash zmení (rebase, amend), súbor aktualizuj.

@AGENTS.md
