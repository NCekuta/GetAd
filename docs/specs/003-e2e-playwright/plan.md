# Tehnični načrt – Playwright Test

[Specifikacija](spec.md) · [Naloge](tasks.md)

## Fazi 1 in 2 – Osnova

Na obstoječi veji `feature/ci-cd-quality-security` pripravimo zasebni paket JavaScript ESM v `e2e/`. Paket ima svoj zaklep odvisnosti. Samo za preverjanje prazne konfiguracije uporabimo `npm test -- --list --reporter=list --pass-with-no-tests`. Pričakovano število je nič. Običajni zagon in CI morata ob manjkajočih testih javiti napako.

Konfiguracija uporablja Chromium, en delovni proces, nič ponovitev, 60 sekund na test in 10 sekund za pričakovanja. V CI je `test.only` prepovedan. Izpis v konzoli dopolni HTML-poročilo brez samodejnega odpiranja. Posnetki zaslona in videi se ohranijo ob napaki. Git prezre `test-results/`, `playwright-report/` in `blob-report/` znotraj paketa.

## Faza 3 – Izolirano okolje

1. Na Windows pripravimo ločeno kopijo iz dovoljenih izvornih datotek brez datotek `.env`, odvisnosti, generiranega odjemalca Prisma in starih datotek `uploads/`. Uporabimo sveže testne poverilnice in `NODE_ENV=test`.
2. Pred zagonom preverimo vrata za PostgreSQL, Express in Vite (predlog 5433, 3000 in 5173). Če so zasedena, izberemo prosta in uskladimo vse odvisne naslove. Ne prevzamemo obstoječega strežnika in ne ustavljamo tujih procesov ali vsebnikov.
3. Za vsak zagon ustvarimo začasen PostgreSQL. V `helpers/environment.js` pred namestitvenimi skripti, ukazi Prisma ali uvozom odjemalca preverimo `E2E_DATABASE_URL`. Dovolimo le pričakovani protokol, naslov 127.0.0.1, izbrana vrata, testnega uporabnika in bazo `getad_e2e_test` brez dodatnih parametrov. Iz preverjene vrednosti določimo `DATABASE_URL`. Ob odstopanju takoj prekinemo zagon.
4. V izoliranem backendu izvedemo `npm ci`, `npx prisma generate` in `npx prisma migrate deploy`. Preverimo celotno verigo na sveži bazi in ločeno nadgradnjo s testnimi zapisi. Uporabimo obstoječi migraciji. Podatke pripravimo z namenskim pripomočkom prek odjemalca backenda.
5. Zaženemo Express z začasnim `JWT_SECRET` in preverimo `/api/health`. Zaženemo Vite s praznim `VITE_API_URL` in posredovanjem `/api` na izbrana vrata Expressa. Privzeti proxy kaže na 3000, zato ob spremembi uporabimo testno nastavitev proxyja. Playwright dobi preverjeni lokalni `baseURL`. Produkcijskega artefakta frontenda ne uporabimo.
6. Pripravo pred zagonom strežnikov izvede zagonski skript. `setup/globalSetup.js` in `setup/globalTeardown.js` skrbita za skupne testne vire. Zunanji zagonski skript v bloku `finally` pospravi svoje vire tudi ob napaki inicializacije. Rezultate pred čiščenjem ohranimo.

## Faza 4 – Testni podatki in brskalnik

V `fixtures/test.js` vsakemu testu dodelimo enolične podatke in svež kontekst. `helpers/database.js`, `testData.js` in `dates.js` pripravijo predpogoje, vključno z administratorjem in roki v časovnem pasu aplikacije. Za oddaje uporabimo majhen veljaven `fixtures/sample-video.mp4`. Čiščenje zajame testne zapise in pripadajoče datoteke.

Za menjavo vlog uporabimo odjavo in prijavo prek `helpers/auth.js` v isti strani, da video zajame celoten tok. Izbiramo po vlogi, imenu in oznaki obrazca, znotraj kartice ciljnega zapisa. Počakamo na vidno stanje z vgrajenimi pričakovanji. Posamezen test ne prevzema podatkov drugega testa.

## Faza 5 – Predlog CI in komentarjev

V `ci-cd.yml` predlagamo samostojni job `e2e` s stalnim imenom `E2E - Playwright` za `pull_request` v `main`, z dovoljenjem `contents: read`. Na svežem Ubuntu izvajalcu uporabimo Node.js 24, PostgreSQL service, zaklenjene odvisnosti vseh treh paketov in `npx playwright install --with-deps chromium`. Zaženemo lokalno okolje in `npm test` v `e2e/`. Napake ne prestrežemo z `continue-on-error`. Ob napaki naložimo samo `e2e/test-results/**/*.webm` za sedem dni. Ime artefakta vključuje ID in poskus zagona. Ohranimo izhod `artifact-url`.

### Prvi PR iz veje istega repozitorija

Predlagamo ločen job `e2e-comment` na svežem izvajalcu v istem workflowu. Uporabi `needs: e2e` in pogoj `always()` z omejitvijo na PR v `main` iz istega repozitorija in na izvedeni E2E-job. Dodelimo samo `pull-requests: write`. Vsa druga dovoljenja so izključena.

Job ne izvede checkouta, namestitve, kode aplikacije, skript iz PR ali prenosa artefaktov. Uporabi vnaprej določen klic GitHub API z akcijo, pripeto na pregledan SHA. Številko PR vzame iz dogodka, rezultat iz `needs.e2e.result`, povezavo preveri glede na repozitorij in ID trenutnega zagona. Podatke posreduje kot vrednosti, brez vstavljanja v izvršljivo kodo. Posodobi le lasten komentar z dogovorjeno oznako. Ob manjkajočem videu doda povezavo do izvajanja in pojasnilo.

Ker je tudi YAML lahko del sprememb prvega PR, je potreben pregled definicije privilegiranega opravila. Ta možnost predpostavlja zaupanja vredno vejo in dovoljenje repozitorija za pisanje komentarjev. Pri forkih z žetonom samo za branje komentar iz tega opravila odpade. Rezultat ostane v povzetku zagona.

### Po uvedbi na privzeti veji

Ko je `e2e-pr-comment.yml` na privzeti veji, lahko komentiranje prenesemo na `workflow_run` za zaključeni GetAd CI/CD in odstranimo začasni job. Preverimo izvorni dogodek, ciljno vejo, povezavo PR z zagonom in aktualni SHA. Z `actions: read` pridobimo rezultat E2E in metapodatke artefakta, s `pull-requests: write` posodobimo komentar. Kode PR ne izvajamo. Ta pristop lahko pokrije tudi forke.

Po preverjenem zagonu ločeno nastavimo obvezni check za `main`. Job `deploy` ohrani obstoječe pogoje in odvisnosti `lint, build, test`.

## Faza 6 – Preverjanje

Preverimo samostojne in ponovljene zagone, napako testa z videom ter napako zagona brez videa. Na PR preverimo povezavo, status in posodobitev komentarja po popravku. Ločeno poročamo o Vitest testih z nadomestnimi podatki, integracijskih testih PostgreSQL in E2E.
