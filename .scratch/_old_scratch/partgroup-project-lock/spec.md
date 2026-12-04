# Uzamknutý projekt part group a bezpečné mazanie

Status: done (2026-12-04, commity 3c2bd5a, ee97b9a, 726f0ab; čaká na nasadenie)

## Problém

**Incident (2026-12-03):** Niekto vytvoril part group v projekte X540 a priradil ju do labelu X540. Neskôr v editácii part group zmenil projekt na X520. Operátori ďalej skenovali 540-kové labely, ale záznamy sa ukladali na part group, ktorá už bola 520-ková. Projekt sa vrátil späť ručne, takže dáta netreba opravovať (overené čítaním DB: žiadny label nemá part group z iného projektu).

**Príčina z kódu:**

- Label a part group spája iba ID (many-to-many `LabelGroupToPartGroup`), nevzniká žiadna kópia. `editGroup` mení `vProject` priamo v tom istom riadku a materials aj scrap codes prestaví podľa nového projektu. Label preto ďalej ukazuje na tú istú part group, už v inom projekte.
- Scrap record si projekt neukladá. Projekt v tabuľke záznamov, exporte aj na dashboarde sa berie cez `partGroup.vProject`. Zmena projektu tak presunie do iného projektu aj **celú históriu** part group.
- Skenovanie ani ukladanie labelu nekontrolujú, či projekt part group sedí s projektom labelu.
- Pri mazaní part group neostane kópia v labeli: väzba zmizne. `ScrapRecord.partGroup` má `onDelete: Cascade`, takže sa zmažú **všetky scrap records** part group, aj tie exportované do QAD. `deleteGroup` pred zmazaním nič nekontroluje ani neupozorní.

Teraz je to v pilote s jedným projektom, takže zmenu je ľahšie zaviesť teraz ako neskôr.

## Rozhodnutia

1. **Projekt part group sa po vytvorení nedá zmeniť.** Server v `editGroup` odmietne iný `vProject`, než je v DB. V edit režime je combobox projektu zablokovaný. Ak niekto vyberie zlý projekt, vytvorí novú part group.
2. **Label smie obsahovať iba part groups svojho projektu.** `createLabel` aj `editLabel` odmietnu part group s iným `vProject`.
3. **Názov, interface name a QAD identity sa dajú meniť ďalej.** Projekt sa tým nemení, takže je to v poriadku.
4. **Part group, ktorá je v labeli, sa nedá zmazať.** Server vráti hlášku so zoznamom labelov a odkazom na `/admin/label-part?vProject=…`. Z labelov ju treba odobrať ručne.
5. **Mazanie part group so scrap records sa neblokuje, iba upozorní.** `Cascade` ostáva. Potvrdenie zmazania ukáže, koľko scrap records sa zmaže a koľko z nich ešte nie je exportovaných do QAD (`QADExported` je `false` alebo `NULL`).
6. **Bez zmeny schémy.**

## Mimo rozsahu

- Kontrola roly v akciách `label-part`: rieši `.scratch/admin-action-guards/spec.md`.
- Soft delete part group a ukladanie projektu priamo do scrap recordu.
- Kontrola projektu pri skenovaní. Bod 1 a 2 nesúlad nepustia ďalej.

## Tikety

- [01 – Uzamknutý projekt part group a kontrola projektu v labeli](issues/01-project-lock.md)
- [02 – Bezpečné mazanie part group](issues/02-safe-delete.md)
