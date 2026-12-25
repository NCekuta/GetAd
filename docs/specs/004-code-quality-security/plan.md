# Tehnični načrt za 004

## Obseg in izvajanje

1. Preverimo oznako MegaLinter v9.4.0 in zaklenemo revizijo. Uporabimo projektni ESLint 10 in vtičnike iz posamezne aplikacije. Pravila za PR dodamo samo med analizo izbranih datotek.
2. Git primerja skupnega prednika z glavo PR. Imena loči znak NUL. Pri preimenovanju uporabimo ciljno pot. Lokalno vključimo tudi nove nesledene datoteke. Zavrnemo povezave izven izbranega drevesa.
3. JSCPD in Semgrep uporabljata projektni način. V začasno drevo kopiramo samo izbrano kodo in nastavitve. JSCPD med tako izbranimi datotekami ne zazna kopij iz nespremenjenih datotek. Pet odstotkov dopušča kratke podobne vzorce, daljše ponovitve pa zahtevajo pregled.
4. Na celotni izvorni kodi izmerimo izhodišče. Za negativne primere uporabimo ločene začasne datoteke. Pragov zaradi starih kršitev ne spreminjamo.
5. Pred vključitvijo v CI preverimo izhodne kode in poročila vsakega analizatorja. Preverimo tudi manjkajoče konfiguracije in prazen izbor.

## Lokalna uporaba

Ukaze zaženemo v korenu projekta z Node.js 24 (z razpoložljivim import.meta.main) ali novejšim in nameščenimi zaklenjenimi odvisnostmi obeh aplikacij.

- `node scripts/quality/run.mjs main` združi projektni ESLint in Docker. Kot argument lahko podamo SHA ciljne veje. Uporabimo delovno drevo glave PR s celotno zgodovino. Za izhodišče uporabimo `--all`.
- `node scripts/quality/check.mjs --all` preveri samo ESLint. Skripta uporablja projektni konfiguraciji in vtičnike. Za E2E uporabi backendova pravila za Node.js. Pri parametrih fixture Playwright dovolimo prazen vzorec objekta.
- `node scripts/quality/prepare.mjs main` izpiše pot do začasnega drevesa. MegaLinter zaganjamo samo v tem drevesu. Zato VALIDATE_ALL_CODEBASE obsega samo predhodno izbrane datoteke. Prazen izbor nima dela za analizatorje kode.
- `node scripts/quality/test.mjs` preveri ESLint, varovali in Git. Začasni indeks Git uporablja obstoječe objekte in ne spreminja indeksa projekta.
- `node scripts/quality/tools.test.mjs` potrebuje Semgrep in JSCPD na PATH ter dostop do registra Semgrep. Na Windows lahko JSCPD_ENTRY kaže na npm datoteko jscpd/bin/jscpd. Ne uporabljamo povezave do baze.

Oznaka v9.4.0 kaže na `8fbdead70d1409964ab3d5afa885e18ee85388bb` po preverjanju z git ls-remote in GitHub API. Izvedbena skripta uporablja nespremenljivo kontrolno vsoto slike GHCR za linux/amd64. CI uporablja sliko po digestu in pred zagonom preveri oznaki različice in revizije.

Uradni Dockerfile v9.4.0 določa ESLint 8.57.1. Ob preizkusu z obema konfiguracijama tej različici manjka no-unassigned-vars. Namesto znižanja odvisnosti skupni zagon kliče ESLint 10.15.0 vsake aplikacije. Samostojen zagon slike ne izvede tega koraka.

## Izhodišče na veji feature/code-quality-security

Pregledanih je bilo 63 datotek. Prag 15 presega readQuestListQuery v backend/src/routes/quests.js (19). Pravilo no-promise-executor-return opozori na napake v backend/tests/helpers/feedbackHttp.js, backend/tests/questList.test.js in e2e/setup/local.js. V slednji je še catch s komentarjem med čakanjem na zagon strežnika in tri opozorila max-depth.

Referenčna meritev JSCPD 4.0.8 v pripeti sliki je pokazala tri pare v frontendu, 37 od 5348 vrstic (0,69 %). Lokalni JSCPD 4.3.0 šteje tudi zadnjo vrstico vsakega obdelanega dela in poroča o istih 37 podvojenih vrsticah od 5428 (0,68 %). Kratki datoteki backend/src/db.js in frontend/src/api.js sta pod pragom za primerjavo. Meje 0 %, 5 % in 5,01 % so preverjene s sintetičnimi datotekami na obeh različicah.

V pripeti sliki je Semgrep 1.153.1 izvedel 72 pravil JavaScript. MegaLinter je na pravilni datoteki vrnil 0, na uporabi $queryRawUnsafe v začasnem testu 1 in pri 50 % podvajanja 1. Izolirani preizkusi orodij so uspeli (6/6), prav tako preizkusi ESLint in Git (5/5). Zagon celotne analize z --all je zaradi obstoječih ugotovitev vrnil 1.

Semgrep je preveril vseh 63 datotek. Za ročni pregled ostajata uporabi sendFile v routes/quests.js in routes/submissions.js ter testna primera JWT v middleware.test.js in questList.test.js. Ugotovitve same ne potrjujejo ranljivosti. Pravila iz registra se lahko spremenijo.

## Po odpravi ugotovitev

readQuestListQuery ima kompleksnost 15, readPagination 6. Vse tri funkcije Promise uporabljajo bloke brez vračanja vrednosti. Med zagonom E2E ostane zadnji vzrok napake dostopen v cause. Z ločenim izvajanjem Playwright in zaporednima klicema lint ter test ni več opozoril o globini.

Celotni pregled 64 datotek je uspešen za projektni ESLint, JSCPD in Semgrep. Regresijski preizkusi so potrdili 22 frontend testov, 82 backend testov brez baze, osem z izoliranim PostgreSQL in pet v Chromium. Uspeli so tudi oba lint, frontend build in prevajanje MCP.

Trivy se izvaja tudi ob praznem izboru izvorne kode. [Varnostni pregled](security.md) vsebuje ugotovitve, preizkuse in predlog odprave. Pred posodobitvijo odvisnosti je Trivy zaradi HIGH in CRITICAL vrnil 1.

## Integracija CI

Odobrene spremembe odvisnosti so vključene. [Preizkusi in postopek preverjanja na GitHubu](ci.md) opisujejo stanje T24–T30.

Na PR obdržimo dovoljenje za branje. Skupni rezultat mora odpovedati ob napaki obveznega opravila. Komentar objavi zaupanja vreden workflow brez izvajanja kode PR po preverjanju izvora, ciljne veje in SHA. Za povrnitev odstranimo samo nova preverjanja in ohranimo obstoječe postopke.
