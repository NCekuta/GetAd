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

- [ ] T10 Preveriti vrata in pripraviti namenski PostgreSQL.
- [ ] T11 Preveriti zavrnitev neveljavnih povezav pred uvozom Prisma.
- [ ] T12 Pripraviti izolirano kopijo na Windows brez datotek okolja in generiranega odjemalca.
- [ ] T13 Generirati odjemalca in preveriti migracije na prazni ter predhodni shemi.
- [ ] T14 Pripraviti enolične uporabnike, queste in roke.
- [ ] T15 Zagotoviti čiščenje podatkov, datotek in lastnih storitev tudi ob napaki.
- [ ] T16 Uskladiti lokalna vrata, proxy, preverjanje pripravljenosti in baseURL.

## Faza 4 – Scenariji v e2e/tests/

- [ ] T17 E2E-01 v `auth.spec.js`.
- [ ] T18 E2E-02 v `quest-approval.spec.js`.
- [ ] T19 E2E-03 v `quest-search.spec.js`.
- [ ] T20 Pripraviti veljaven majhen MP4.
- [ ] T21 E2E-04 v `submission.spec.js`.
- [ ] T22 E2E-05 v `submission-feedback.spec.js`.

## Faza 5 – CI po ločeni potrditvi

- [ ] T23 Dodati samostojni E2E-job za PR v main.
- [ ] T24 Nastaviti PostgreSQL service in preveriti pripravljenost.
- [ ] T25 Namestiti pakete, migracije in Chromium na izvajalcu.
- [ ] T26 Ohraniti izhodni status testov.
- [ ] T27 Naložiti videoposnetke in izpostaviti URL artefakta.
- [ ] T28 Pripraviti ločen job za komentar prvega PR.
- [ ] T29 Preveriti dovoljenja, omejitve forkov in prehod na workflow_run.
- [ ] T30 Preveriti nespremenjene pogoje produkcijske objave.

## Faza 6 – Preverjanje

- [ ] T31 Zagnati vsak scenarij posebej.
- [ ] T32 Ponoviti celoten paket trikrat.
- [ ] T33 Spremeniti vrstni red izvajanja in preveriti neodvisnost.
- [ ] T34 Z nadzorovano napako preveriti nastanek videa.
- [ ] T35 Na testnem PR preveriti neuspeh, artefakt in komentar.
- [ ] T36 Preveriti uspešen ponovni zagon in posodobitev komentarja.
- [ ] T37 Zagnati lint in Vitest obeh delov aplikacije.
- [ ] T38 Preveriti frontend build.
- [ ] T39 Preveriti čiščenje in ohranitev tujih storitev.
- [ ] T40 Dokumentirati zagon v `e2e/README.md` in rezultate preverjanj.

Po potrditvi rezultatov ločeno nastaviti obvezno preverjanje pred združitvijo v main.
