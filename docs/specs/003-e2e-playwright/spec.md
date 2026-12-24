# 003 – E2E-testi s Playwright Test

## Namen in obseg

Pred združitvijo v `main` želimo v brskalniku preveriti pet povezanih uporabniških tokov na dejanskem React vmesniku, Express API-ju in lokalnem PostgreSQL. Ob napaki naj pregledovalec v PR najde rezultat in posnetek.

Fazi 1 in 2 obsegata dokumentacijo, samostojni paket, konfiguracijo in izključitev rezultatov iz Gita. Naslednje faze zahtevajo ločeno potrditev. Obstoječi Vitest, poslovna pravila, shema, migracije, avtentikacija in produkcijska objava ostanejo nespremenjeni.

## Scenariji

### E2E-01 – Registracija in seja

Obiskovalec registrira ustvarjalca z enoličnim e-poštnim naslovom. Po preusmeritvi na prijavo se prijavi, preveri prikaz imena in se odjavi. Ob obisku zaščitene strani ga aplikacija preusmeri na prijavo. Po ponovni prijavi in osvežitvi sta vidna pravilno ime in možnost odjave.

### E2E-02 – Objava questa

Podjetje vnese naslov, opis, zahteve, nagrado in rok čez 14 dni. Shrani osnutek in ga pošlje v pregled. Ustvarjalec med odprtimi questi še ne vidi naslova. Administrator odobri prav ta quest. Ustvarjalec ga najde, odpre in preveri naslov, opis, nagrado ter možnost oddaje videa.

### E2E-03 – Iskanje in izbor

Ustvarjalec išče »KAVA«, omeji nagrado na 200–500 €, rok na naslednjih 25 dni in izbere »Najvišja nagrada«. Pripravljeni podatki vključujejo odprta questa »Premium kava« (500 €, +20 dni) in »Kava za vsak dan« (300 €, +15 dni). Vsak od štirih dodatnih zapisov krši po en pogoj glede cene, roka, ključne besede ali stanja.

Ustvarjalec preveri, da se prikažeta samo pričakovana zadetka v navedenem vrstnem redu. Odpre prvega ter preveri naslov in nagrado na strani s podrobnostmi. Glej [US-16](../001-quest-search/spec.md).

### E2E-04 – Oddaja videa

Ustvarjalec brez predhodne oddaje odpre odprt quest, vnese naslov, opis in AI-orodje, izbere veljaven MP4 ter odda obrazec. Po osvežitvi preveri podatke, stanje čakanja na pregled, dostopnost videa in odsotnost obrazca za novo oddajo na isti quest.

### E2E-05 – Moderacija in povratna informacija

Ustvarjalec odda svoj video. Lastnik questa ga pred odobritvijo še ne vidi med odobrenimi oddajami. Administrator odobri oddajo. Podjetje jo odpre, shrani komentar in preveri, da drugega vnosa ni mogoče dodati. Avtor oddaje preveri točno besedilo pred osvežitvijo in po njej. Glej [US-13](../002-submission-feedback/spec.md).

## Sprejemni kriteriji

- AC-01 – Samostojni paket v `e2e/` uporablja Playwright Test.
- AC-02 – Vsak od petih scenarijev ima svoj test.
- AC-03 – Brskalnik izvede vse korake preverjanega toka.
- AC-04 – Test preveri končni rezultat v uporabniškem vmesniku.
- AC-05 – Testi uporabljajo lokalni frontend, backend in ločeno bazo PostgreSQL.
- AC-06 – Testi ne uporabljajo obstoječih datotek `.env`, produkcijskih storitev ali poverilnic.
- AC-07 – Vsak test deluje samostojno, večkrat zapored in v poljubnem vrstnem redu.
- AC-08 – Playwright ob neuspehu ohrani videoposnetek.
- AC-09 – E2E se samodejno zažene ob PR v `main`.
- AC-10 – Neuspešen test povzroči neuspešen CI check.
- AC-11 – GitHub Actions shrani posnetke napak kot artefakt.
- AC-12 – Komentar PR vsebuje rezultat in povezavo do artefakta, kadar obstaja. Če napaka prepreči snemanje, komentar to pojasni.
- AC-13 – Produkcijski deployment in njegove odvisnosti ostanejo nespremenjeni.
- AC-14 – Obstoječi lint, testi Vitest in frontend build uspejo.
- AC-15 – Po izvajanju se počistijo samo lastni začasni podatki in storitve.
- AC-16 – Nevarna ali manjkajoča povezava prekine zagon pred dostopom do baze.
