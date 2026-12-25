# Varnostni pregled 25. 12. 2026

## Semgrep

Prvotni številki vrstic se nanašata na stanje pred refaktorizacijo.

- `quests.js:270` – ID slike določi poizvedbo. Pot pride iz questAsset.file_path. Strežnik preveri pripadnost questu in canViewQuest. Ob nastanku zapisa shrani req.file.filename iz Multerja. Neposredni tok uporabniške poti do sendFile je lažno pozitiven. Prvotni path.join ni sam preverjal meja ob morebitnem nepravilnem zapisu.
- `submissions.js:85` – ID oddaje določi poizvedbo. Preverijo se ustvarjalec, administrator ali podjetje z odobreno oddajo na lastnem questu. video_path izvira iz strežniškega imena datoteke. Tudi tu očitanega neposrednega vnosa poti ni. Obe poti zdaj uporabljata sendUpload, ki zavrne neveljavno ime in pošilja datoteko relativno glede na stalni root. Predpostavka ostaja, da strežniško mapo nadzoruje aplikacija. Skrbnik vanjo ne sme dodajati povezav na zunanje datoteke.
- `middleware.test.js:36` – fiksna vrednost je podpisovala le testne žetone za preverjanje middleware. Test jo nastavi v procesu testov. Ugotovitev je pravilna glede konstante, lažno pozitivna glede razkritja produkcijske skrivnosti.
- `questList.test.js:19` – test uporablja lastno vrednost in vi.stubEnv za lokalne zahtevke. Enako velja za njen obseg. Vsaka zbirka zdaj ob zagonu ustvari neodvisno naključno vrednost iz 32 bajtov. Produkcijska konfiguracija se ni spremenila.

Noben rezultat ni izključen. Deset primerov preveri dve veljavni imeni in osem neveljavnih vhodov. Playwright preveri predvajanje po osvežitvi.

## T21 – Odvisnosti

`node scripts/quality/run.mjs main` vedno pregleda oba para package.json in package-lock.json. Z `--all` se razširi samo pregled kode. Za pregled samo odvisnosti izvedemo `node scripts/quality/dependencies.mjs`. Potrebujemo Docker in dostop do javne baze Trivy.

V ločenem začasnem imeniku Trivy 0.69.1 iz pripete slike izpiše vse resnosti in popis paketov v trivy.json. Skripta izpiše lokacijo, preveri oba rezultata npm in izpiše vse ugotovitve. MegaLinter uporabi REPOSITORY_TRIVY z vključitvijo razvojnih paketov in filtrom HIGH,CRITICAL. Obe stopnji uporabljata isti predpomnilnik. Napaka orodja ali manjkajoči popis prekine preverjanje. Tudi celotni JSON samostojno uveljavlja prag. `node scripts/quality/dependencies.test.mjs` preverja samo metapodatke sintetičnih paketov, brez namestitve. Rezultati so odvisni od aktualne baze.

Preizkusi v pripeti sliki so potrdili izhod 0 za is-number 7.0.0 in minimatch 11.0.9 (LOW) ter izhod 1 za effect 3.21.0 (HIGH) in vite 8.3.6 (CRITICAL). Manjkajoči vhod ali izostanek pregleda aplikacije prekine izvajanje. Predpomnilnik getad-trivy-004 je v sistemskem začasnem imeniku. Trivy ga sam osvežuje.

## T22 – Evidenca

Baza Trivy z dne 25. 12. 2026 ob 01:16 UTC. Popis vsebuje 247 paketov frontenda (15 neposrednih, 240 označenih kot razvojni) in 284 backenda (14 neposrednih, 155 označenih kot razvojni). Kategoriji se prekrivata. Enaka ranljivost v obeh aplikacijah šteje kot dve pojavitvi. Sedem različnih CVE pomeni 3 pojavitve CRITICAL, 6 HIGH in 2 LOW.

| CVE | Paket | Aplikacija | Resnost | Učinek | Prvi popravek v ustrezni veji |
|---|---|---|---|---|---|
| CVE-2026-137199 | cross-spawn 7.0.6 | obe | CRITICAL | Vstavljanje ukazov pri paketnih datotekah Windows | 7.1.0 |
| CVE-2026-137197 | cross-spawn 7.0.6 | obe | HIGH | Vstavljanje ukazov v Windows | 7.1.1 |
| CVE-2026-137198 | cross-spawn 7.0.6 | obe | HIGH | Nepravilna obravnava argumentov v Windows | 7.1.0 |
| CVE-2026-141514 | minimatch 11.0.9 | obe | LOW | Napačno ujemanje zaradi predpomnilnika | 11.0.10 |
| CVE-2026-140097 | vite 8.3.6 | frontend | CRITICAL | Izvajanje kode ob omrežni izpostavljenosti razvojnega strežnika | 8.3.7 |
| CVE-2026-40345 | deepmerge-ts 7.1.5 | backend | HIGH | Izčrpanje sklada pri rekurzivnem združevanju | 8.0.0 |
| CVE-2026-121707 | effect 3.21.0 | backend | HIGH | Prekomerna poraba časa pri obdelavi regularnih izrazov | 3.22.1 |

Vite je neposredna razvojna odvisnost. ESLint uporablja cross-spawn in minimatch kot tranzitivni razvojni odvisnosti. Preostali dve prihajata prek prisma → @prisma/config. Pregled lockfilov potrjuje prisotnost paketov, ne dosegljivosti ranljive kode v produkciji.

## T23 – Izvedene nadgradnje in preostalo tveganje

V repozitoriju sta se spremenila samo lockfila odvisnosti. Oba manifesta ostajata enaka. Predhodna evidenca zgoraj prikazuje stanje pred nadgradnjo. Trivy 0.69.1 je z isto bazo z dne 25. 12. 2026 ob 01:16 UTC ponovno pregledal vseh pet različic obeh dreves, vključno z razvojnimi paketi.

| Različica | Frontend | Backend | CRITICAL | HIGH | LOW |
|---|---:|---:|---:|---:|---:|
| Pred spremembo | 5 | 6 | 3 | 6 | 2 |
| Po odobrenih nadgradnjah | 0 | 2 | 0 | 2 | 0 |
| Poskus samo z effect 3.22.6 | 0 | 1 | 0 | 1 | 0 |
| Poskus samo z deepmerge-ts 8.0.3 | 0 | 1 | 0 | 1 | 0 |
| Poskus z obema | 0 | 0 | 0 | 0 | 0 |

V nobenem pregledu ni bilo MEDIUM ali UNKNOWN. V vseh primerih smo preverili 247 paketov frontenda in 284 backenda. Števila v tabeli označujejo pojavitve. V dejanskem projektu ostajata CVE-2026-40345 v deepmerge-ts 7.1.5 in CVE-2026-121707 v effect 3.21.0. Skupno preverjanje zato vrne 1. Prva izvedba dodatnega pregleda MegaLinter je naletela na manjkajočo vsebino predpomnilnika pravil. Po ponovnem prenosu uradnih pravil je analiza izpisala obe ranljivosti brez napake pregledovalnika.

- Frontend Vite 8.3.6 → 8.3.8 zahteva rolldown ~1.2.18. Izbrali smo 1.2.18 in pripadajočih 15 platformskih paketov namesto 1.2.16. Tako smo se izognili dodatnim paketom WASM iz 1.2.19. Backend že uporablja Vite 8.3.8.
- Obe drevesi ohranita tranzitivno uporabo cross-spawn 7.1.1 in minimatch 11.0.10 v obstoječih dovoljenih razponih. Primerjava s HEAD potrjuje 19 spremenjenih vnosov frontenda in dva backenda brez dodanih ali odstranjenih paketov. Preverjena sta npm ci in npm ls.
- V izoliranih kopijah so uspeli lint obeh aplikacij, vseh 22 frontend in 90 backend testov (od tega osem z lokalnim PostgreSQL 17), pet Playwright testov ter obe gradnji (Vite in MCP). Projektni ESLint nad 64 datotekami, pet skupin preizkusov pravil in izbora, JSCPD ter Semgrep so uspeli.

### Izolirani preizkus Prisma 6.19.3

Predlog za backend/package.json po dodatni potrditvi je omejen na neposredne otroke točno določene različice @prisma/config.

```json
{
  "overrides": {
    "@prisma/config@6.19.3": {
      "effect": "3.22.6",
      "deepmerge-ts": "8.0.3"
    }
  }
}
```

V poskusni kopiji je npm spremenil samo različici izbranih paketov in njune metapodatke v backend/package-lock.json. Za dejanski projekt bi po potrditvi ponovno izdelali lockfile, preverili razliko in ponovili celotno regresijo. Obe zamenjavi odstopata od različic, ki ju zahteva Prisma. Prehod deepmerge-ts na glavno različico 8 zahteva dodatno pozornost. Ob naslednji posodobitvi Prisma preverimo uradne zahteve in odpravimo odvečne overrides. Če se pojavijo regresije, povrnemo obe datoteki odvisnosti na predhodno stanje in ohranimo vidne ugotovitve Trivy.

| Poskus | Windows Node 26.13.0 | Linux Node 22.24.0 | Preostali CVE |
|---|---|---|---|
| effect 3.22.6, deepmerge-ts 7.1.5 | 8/8 integracijskih, 5/5 E2E | 8/8 integracijskih, 5/5 E2E | CVE-2026-40345 |
| effect 3.21.0, deepmerge-ts 8.0.3 | 8/8 integracijskih, 5/5 E2E | 8/8 integracijskih, 5/5 E2E | CVE-2026-121707 |
| effect 3.22.6, deepmerge-ts 8.0.3 | 8/8 integracijskih, 5/5 E2E | 8/8 integracijskih, 5/5 E2E | brez zaznanih |

V vseh šestih kombinacijah je npm ls potrdil pričakovano drevo s Prisma 6.19.3. Preverili smo nalaganje privzete in poskusne konfiguracije (defineConfig, loadConfigFromFile), veljavno in neveljavno dekodiranje s Schema, Either in pipe ter združevanje gnezdenih objektov z deepmerge. To potrjuje uporabljene poti v GetAd, ne celotnega API obeh knjižnic.

Uspeli so prisma generate, migrate deploy na prazni bazi in prehod z začetne migracije na migracijo submission_feedback. Preverili smo ohranitev oddaje ter zavrnitev praznega in sprejem veljavnega komentarja. Uporabljeni sta bili izključno začasni bazi getad_test in getad_e2e_test. Po pomanjkanju prostora pri poskusu deepmerge-ts v Windows je ponovljeni preizkus Playwright uspel.

Za vsako različico smo lokalno zgradili nespremenjen backend/Dockerfile.deploy. Node 22 bookworm-slim je namestil tudi Prisma CLI, izvedel generiranje in na lokalni testni bazi z izvirnim CMD `npx prisma migrate deploy && exec npm start` uspešno odgovoril na /api/health. Izvajanje je bilo omejeno na testno okolje. Nginx iz frontend/Dockerfile.deploy je z novim buildom vrnil index.html za / in /quests. Slik nismo objavili.

Obe zamenjavi sta odobreni. V backend/package.json sta za @prisma/config@6.19.3 aktivni omejitvi effect 3.22.6 in deepmerge-ts 8.0.3. Lokalni pregled Trivy 25. 12. 2026 je na posodobljenih lockfilih zajel 247 paketov frontenda in 284 backenda brez ugotovitev. Rezultat velja za uporabljeno bazo ranljivosti. Opozorilo Prisma o prihodnji opustitvi package.json#prisma ostaja ločeno od ugotovitev Trivy.
