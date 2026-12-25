# 004 – Kakovost in varnost kode

Razvijalec mora pred združitvijo videti, katera sprememba krši pravilo, v kateri datoteki je težava in katero preverjanje je odpovedalo.

## Sprejemni kriteriji

- FR-01 Ob vsakem PR v main preverimo nove, spremenjene in preimenovane datoteke JS in JSX frontenda, backenda in E2E. Izbrisane datoteke in izhodni imeniki se ne analizirajo.
- FR-02 Projektni ESLint mora zaznati napake, nedosegljivo kodo, neuporabljene spremenljivke in napačno obravnavo izjem. Kompleksnost do vključno 15 je dovoljena.
- FR-03 Prazen catch, preskočeni ali osredotočeni testi in očitno nedokončane implementacije povzročijo napako. Ohranimo obstoječi preverjanji odsotne lokalne testne povezave.
- FR-04 JSCPD zavrne več kot 5 % podvojenih vrstic pri najmanj osmih vrsticah in 70 žetonih na kopijo.
- FR-05 Semgrep preveri JavaScript, React, Express in Node.js ter lokalna pravila. Manjkajoče orodje ali neveljavna pravila pomenijo napako.
- FR-06 Trivy vedno preveri obe celotni drevesi npm z razvojnimi odvisnostmi. HIGH in CRITICAL povzročita neuspeh. Vse resnosti ostanejo vidne.
- FR-07 Ločeno opravilo varno posodobi en komentar za aktualni SHA tudi ob neuspehu. Ohranimo lint, build, Vitest, E2E in objavo.

## Omejitve

T01–T20 ne spreminjajo aplikacije, odvisnosti aplikacij, baze, workflowov ali produkcije. Preizkusi uporabljajo začasne datoteke brez nastavitev okolja in brez povezave z bazo.

Za T21–T23 so odobreni omejeni popravki ugotovitev, ločeno preverjanje zaklenjenih odvisnosti ter regresijski preizkusi v izoliranih lokalnih kopijah z namenskima bazama getad_test in getad_e2e_test. Za T24–T30 so dodatno odobreni Prisma overrides, posodobitve lockfilov in workflowi GitHub Actions. Avtentikacija, migracije in produkcija ostajajo zunaj obsega.
