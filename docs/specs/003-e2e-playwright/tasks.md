# Naloge – E2E s Playwright Test

[Sprejemni kriteriji](spec.md) · [Tehnični načrt](plan.md)

## Faza 1 – Dokumentacija

- [x] T01 Pripraviti specifikacijo in sprejemne kriterije.
- [x] T02 Opisati arhitekturo, izolacijo in vključitev v CI.
- [x] T03 Razdeliti delo na preverljive naloge.
- [x] T04 V E2E-05 dodeliti odobritev administratorju in komentar podjetju.

## Faza 2 – Osnovna konfiguracija

- [x] T05 Ustvariti samostojno mapo `e2e/`.
- [x] T06 Namestiti `@playwright/test` in zakleniti odvisnosti.
- [x] T07 Pripraviti osnovno konfiguracijo Playwright Test.
- [x] T08 Nastaviti Chromium, video ob napaki in poročila.
- [x] T09 Izključiti generirane rezultate iz Gita.

## Faza 3 – Izolirano okolje

- [x] T10 Preveriti vrata in pripraviti namenski PostgreSQL.
- [x] T11 Preveriti zavrnitev neveljavnih povezav pred uvozom Prisma.
- [x] T12 Pripraviti izolirano kopijo na Windows brez datotek okolja in generiranega odjemalca.
- [x] T13 Generirati odjemalca in preveriti migracije na prazni ter predhodni shemi.
- [x] T14 Pripraviti enolične uporabnike, queste in roke.
- [x] T15 Zagotoviti čiščenje podatkov, datotek in lastnih storitev tudi ob napaki.
- [x] T16 Uskladiti lokalna vrata, proxy, preverjanje pripravljenosti in baseURL.

V imeniku `e2e/` na Windows z delujočim Dockerjem in npm zaženemo naslednja preverjanja.

- `npm run check:guard` preveri varovala brez dostopa do baze.
- `npm run check:local` pripravi začasno kopijo in PostgreSQL 17, izvede migracije ter preveri Express, Vite, Playwright baseURL in čiščenje podatkov.
- `npm run check:local -- --quality` doda lint in Vitest obeh delov aplikacije ter frontend build. Osem integracijskih testov Vitest zahteva ločeno bazo `getad_test` in se tukaj preskoči.
- `npm run check:local -- --upgrade` na novi bazi preveri nadgradnjo začetne sheme z obstoječo oddajo in omejitev dolžine komentarja.

Skript `setup/local.js` ob vsakem zagonu sam izbere prosta vrata, ustvari začasne poverilnice ter na koncu ustavi svoje storitve in odstrani kopijo. V preverjenem zagonu so bila vrata 3000 zasedena. Express je uporabil 3001, Vite 5173 in PostgreSQL 5433. Preverjanje strežnikov uporablja HTTP brez odpiranja brskalnika.

## Faza 4 – Scenariji v e2e/tests/

- [x] T17 E2E-01 v `auth.spec.js`.
- [x] T18 E2E-02 v `quest-approval.spec.js`.
- [x] T19 E2E-03 v `quest-search.spec.js`.
- [x] T20 Pripraviti veljaven majhen MP4.
- [x] T21 E2E-04 v `submission.spec.js`.
- [x] T22 E2E-05 v `submission-feedback.spec.js`.

Iz imenika `e2e/` z delujočim Dockerjem zaženemo `npm test`. Chromium z orodji za snemanje pred prvo uporabo namestimo z `npx playwright install chromium` po `npm ci`. Posamezen scenarij izberemo na primer z `npm test -- auth.spec.js`. Vsak zagon pripravi svojo kopijo aplikacije in bazo. Testi z več vlogami uporabijo isto stran ter se med vlogami odjavijo in ponovno prijavijo.

Vseh pet scenarijev je uspelo samostojno in v skupnem zagonu na PostgreSQL 17 s Chromiumom. Poročilo posameznega zagona se ohrani v `playwright-report/<oznaka-zagona>/index.html`, posnetki neuspešnih testov pa v `test-results/<oznaka-zagona>/`. Testni MP4 prikazuje premik rumenega kroga na modrem ozadju in nima zvoka.

## Faza 5 – GitHub Actions

- [x] T23 Dodati samostojni E2E-job za PR v main.
- [x] T24 Nastaviti PostgreSQL service in preveriti pripravljenost lokalno z enakim preverjanjem pg_isready.
- [ ] T25 Namestiti pakete, migracije in Chromium na izvajalcu.
- [x] T26 Ohraniti izhodni status testov. Lokalno preverjeno s kodama 1 in 0.
- [ ] T27 Naložiti videoposnetke in izpostaviti URL artefakta.
- [x] T28 Pripraviti ločen job za komentar prvega PR. Ustvarjanje in posodobitev preverjena s simulacijo API-ja.
- [ ] T29 Preveriti dovoljenja, omejitve forkov in prehod na workflow_run.
- [x] T30 Preveriti nespremenjene pogoje produkcijske objave.

Lokalni pregled z actionlint in primerjava s prejšnjo različico sta potrdila sintakso in nespremenjene obstoječe jobe. Vseh pet scenarijev je uspelo na Windows z lastnim vsebnikom in z ločeno zagnanim PostgreSQL 17. V drugem primeru je storitev po testih ostala zdrava do zunanjega čiščenja.

T25, T27 in T29 ostajajo odprte do preverjanja na GitHubu. Na PR preverimo Ubuntu z Node.js 24, rezultat opravila, prenos HTML-poročila in vseh datotek WebM, posodobitev komentarja ter omejitve za forke. Za forke in Dependabot je predviden povzetek v Actions brez pisanja komentarja. Morebitni prehod na workflow_run ostaja ločena odločitev.

## Faza 6 – Preverjanje

- [ ] T31 Zagnati vsak scenarij posebej.
- [ ] T32 Ponoviti celoten paket trikrat.
- [ ] T33 Spremeniti vrstni red izvajanja in preveriti neodvisnost.
- [x] T34 Z nadzorovano napako preveriti nastanek videa. E2E-05 je vrnil kodo 1 in ustvaril WebM ter HTML-poročilo. Po odstranitvi napake je vseh pet testov uspelo.
- [ ] T35 Na testnem PR preveriti neuspeh, artefakt in komentar.
- [ ] T36 Preveriti uspešen ponovni zagon in posodobitev komentarja.
- [ ] T37 Zagnati lint in Vitest obeh delov aplikacije.
- [ ] T38 Preveriti frontend build.
- [ ] T39 Preveriti čiščenje in ohranitev tujih storitev.
- [ ] T40 Dokumentirati zagon v `e2e/README.md` in rezultate preverjanj.

Po potrditvi rezultatov ločeno nastaviti obvezno preverjanje pred združitvijo v main.
