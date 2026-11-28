---
name: write-tests
description: Uporabi ta skill pri pisanju, posodabljanju ali izvajanju frontend in backend testov v projektu GetAd.
---

# Pisanje testov

## Namen

Zagotoviti kakovost novih funkcionalnosti in preprečiti regresijske napake.

## Postopek

1. Preberi AGENTS.md in sprejemne kriterije funkcionalnosti.
2. Preglej obstoječe teste in njihove konvencije.
3. Določi scenarije, ki jih je treba preveriti.
4. Uporabi Vitest.
5. Dodaj teste v skladu z obstoječo strukturo projekta.
6. Preveri uspešne, neuspešne in robne primere.
7. Zaženi vse teste in lint.
8. Odpravi napake, povezane z implementirano funkcionalnostjo.

## Pravila

- Imena testov naj jasno opisujejo pričakovano vedenje.
- Uporabljaj obstoječe testne pripomočke.
- Testi naj bodo neodvisni in ponovljivi.
- Po potrebi uporabi mock za zunanje odvisnosti.
- Ne uporabljaj produkcijske baze.
- Ne odstranjuj obstoječih testov zaradi neuspešnega izvajanja.
- Ne spreminjaj pričakovanih rezultatov samo zato, da testi uspejo.

## Preverjanje frontenda

V direktoriju frontend izvedi:

    npm run lint
    npm run test
    npm run build

## Preverjanje backenda

V direktoriju backend izvedi:

    npm run lint
    npm run test

## Pokritost testov

Po potrebi izvedi:

    npm run test:coverage

Poročaj o dodanih testih, rezultatih in morebitnih napakah.