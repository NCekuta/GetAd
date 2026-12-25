# Izvedbene naloge 004

## Potrjeni obseg

- [x] T01 Specifikacija
- [x] T02 Tehnični načrt
- [x] T03 Seznam nalog
- [x] T04 Preveriti in pripeti SHA MegaLinter v9.4.0
- [x] T05 Izmeriti kompleksnost in podvajanje
- [x] T06 Preveriti konfiguracijo MegaLinterja
- [x] T07 Izključiti generirano kodo in poročila
- [x] T08 Preveriti izbor datotek Git
- [x] T09 Preveriti frontend ESLint v analizi
- [x] T10 Preveriti backend ESLint v analizi
- [x] T11 Omejiti kompleksnost na 15
- [x] T12 Zaznati prazne catch
- [x] T13 Zaznati preskočene teste
- [x] T14 Zaznati osredotočene teste
- [x] T15 Zaznati nedokončane implementacije
- [x] T16 Ohraniti obe varnostni omejitvi skipIf
- [x] T17 Nastaviti JSCPD
- [x] T18 Preveriti prag 5 %
- [x] T19 Preveriti štiri pakete Semgrep
- [x] T20 Vključiti in preveriti lokalna pravila Semgrep

## Pregled odvisnosti in odprava ugotovitev

- [x] T21 Trivy za obe aplikaciji
- [x] T22 Evidenca ranljivosti Prisma
- [x] T23 Predlog odprave

ESLint, JSCPD in Semgrep so uspešni. Pet preskusov Trivy potrjuje delovanje preverjanja. Na prvotnih lockfilih je skupni rezultat 1 zaradi HIGH in CRITICAL. T23 obsega [predlog odprave](security.md), odobrene spremembe so vključene v delovno drevo.

## Integracija CI

- [x] T24 Opravila GitHub Actions
- [x] T25 Skupni obvezni rezultat
- [x] T26 Poročila
- [x] T27 Varno komentiranje
- [ ] T28 Celoviti preizkusi CI
  - [x] Lokalni preizkusi integracije CI
  - [ ] Preveriti celoten potek na izvajalcu GitHub Actions
- [ ] T29 Regresijska preverjanja v CI
- [ ] T30 Preveriti uspešen in neuspešen PR

T24–T27 označujejo implementacijo. Celovita izvedba v GitHub Actions, prenos artefaktov in dejanski komentarji so še odprti v T28–T30. Glej [zapisnik](ci.md).
