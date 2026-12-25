# Preverjanje kakovosti na PR

## Lokalni rezultati 25. 12. 2026

Na veji `feature/code-quality-security` je izbor glede na lokalni `main` zajel osem datotek. Vsi štirje zagoni `node scripts/quality/ci.mjs <orodje> main <prazen-imenik>` so vrnili 0. Za vsako orodje uporabimo ločen imenik in nastavimo GITHUB_OUTPUT na ločeno začasno datoteko zunaj imenika poročil.

| Orodje | Trenutno drevo | Preverjena prejšnja negativna poročila |
|---|---|---|
| eslint | 0 napak | 2 napaki, med njima test.only |
| jscpd | 0 parov | 1 par, 50 % |
| semgrep | 0 ugotovitev | 1 ugotovitev pri $queryRawUnsafe |
| trivy | 0 ugotovitev | 2 blokirajoči ugotovitvi v razvojnih odvisnostih |

Za ponovitev negativnih primerov uporabimo `node scripts/quality/ci.test.mjs` z Dockerjem. Ohranjena poročila potrjujejo tudi stanje skip za prazen izbor ESLint in error ob nedostopnem Dockerju. Trivy vedno pregleda oba lockfila.

Za vsako vrstico smo lokalno sestavili in znova prebrali oba arhiva ZIP. Preverili smo celovitost, prisotnost dnevnika tool.log, skladnost result.json z izhodom koraka in število ugotovitev v izvornem JSON. JSCPD uporablja jscpd-report.json, druga orodja pa ime orodja s končnico .json.

Oba nova YAML sta se razčlenila. Bash je preveril skladnjo ukazov scan. Ukaz opravila MegaLinter je sprejel samo success in zavrnil failure, cancelled, skipped ter prazno vrednost. Opravilo scan vključuje tudi nalaganje štirih artefaktov z veljavnostjo sedem dni.

Vsi štirje testi `node --test scripts/quality/comment.test.mjs` so uspeli s simulacijo GitHub API. Zajemajo ustvarjanje in posodobitev komentarja bota, fork, povezave, ponovitve, neveljavne metapodatke, nejasen PR in spremembe tik pred pisanjem. Komentar povzema imena artefaktov iz trenutnega poskusa. Te podatke nadzira PR. Skupni status izhaja iz zaključka workflowa. Poročevalec ne prenaša arhivov in uporablja kodo iz zaupanja vredne revizije workflowa.

## Odprto na GitHubu

1. Za T29 na PR v main preverimo GetAd CI/CD za lint, build frontenda in MCP, Vitest s pokritostjo ter Playwright. Preverimo, da se deploy na PR ne zažene. Prejšnji lokalni rezultati v plan.md ne potrjujejo izvajanja na GitHubu.
2. Za T30 mora biti GetAd Quality Comment že na privzeti veji, da prejme workflow_run. V pravilih veje preverimo, ali je MegaLinter zahtevan pred združitvijo. Sam YAML tega ne zagotavlja.
3. Na preizkusnem PR z veljavno spremembo JS preverimo zelen rezultat, prenesemo vse štiri arhive in primerjamo vsebino s tabelo v komentarju. Zabeležimo URL zagona, SHA, poskus in ID komentarja.
4. Na istem PR s test.only preverimo neuspeh ESLint in MegaLinter, nadaljevanje drugih pregledov in prenos vseh poročil. Po popravku preverimo vrnitev v uspešno stanje in isti ID komentarja. Ob ponovitvi celotnega zagona preverimo povezave novega poskusa in pri forku dovoljenja za objavo. Rezultate zabeležimo šele po dejanskem preverjanju.
