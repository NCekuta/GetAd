# AGENTS.md

## Opis projekta

GetAd je spletna platforma za povezovanje podjetij in ustvarjalcev vsebin. Podjetja objavljajo queste, ustvarjalci oddajajo vsebine, administratorji pa skrbijo za moderacijo.

## Tehnološki sklad

- Frontend: React, Vite, Tailwind CSS, JavaScript.
- Backend: Node.js, Express, JavaScript.
- Podatkovna baza: PostgreSQL (Neon).
- ORM: Prisma.
- Avtentikacija: JWT.
- Testiranje: Vitest.
- Lint: ESLint.
- CI/CD: GitHub Actions, Docker, GHCR in Render.

## Struktura projekta

- `frontend/` – uporabniški vmesnik.
- `frontend/src/` – izvorna koda frontenda.
- `backend/` – strežniški del aplikacije.
- `backend/src/` – izvorna koda backenda.
- `backend/prisma/` – podatkovni model, migracije in seed.
- `docs/` – projektna dokumentacija.
- `docs/adr/` – arhitekturne odločitve.
- `docs/wireframes/` – skice uporabniškega vmesnika.
- `docs/specs/` – specifikacije novih funkcionalnosti.
- `.agents/skills/` – navodila za ponovljive postopke.
- `.github/workflows/` – CI/CD cevovod.

## Namestitev

Frontend:

    cd frontend
    npm ci

Backend:

    cd backend
    npm ci
    npx prisma generate

## Lokalni zagon

Frontend:

    cd frontend
    npm run dev

Backend:

    cd backend
    npm run dev

Za lokalni zagon uporabi lokalno oziroma razvojno okolje. Ne uporabljaj produkcijske baze za razvoj ali testiranje.

## Preverjanje kakovosti

Frontend:

    cd frontend
    npm run lint
    npm run test
    npm run build

Backend:

    cd backend
    npm run lint
    npm run test

Pokritost testov:

    npm run test:coverage

Ukaze izvajaj iz ustreznega direktorija.

## Projektna dokumentacija

Pred implementacijo nove funkcionalnosti preberi:

- `docs/01-zasnova-resitve.md`
- `docs/02-funkcionalnosti-in-obseg.md`
- `docs/05-uporabniske-zgodbe.md`

Pri spremembah podatkovnega modela preberi:

- `docs/03-podatkovni-model.md`

Pri arhitekturnih spremembah preberi:

- `docs/04-arhitektura-in-tehnoloski-sklad.md`
- ustrezne odločitve v `docs/adr/`

Pri spremembah uporabniškega vmesnika preberi:

- `docs/06-wireframes.md`
- ustrezne skice v `docs/wireframes/`

Pred implementacijo nove funkcionalnosti preberi tudi njeno specifikacijo, načrt in seznam nalog v `docs/specs/`.

## Konvencije kodiranja

- Uporabljaj JavaScript in ES module.
- Za spremenljivke in funkcije uporabljaj camelCase.
- Za React komponente uporabljaj PascalCase.
- Imena spremenljivk in funkcij naj bodo v angleščini.
- Besedilo uporabniškega vmesnika naj bo v slovenščini.
- Upoštevaj obstoječo strukturo in slog kode.
- Izogibaj se podvajanju kode.
- Preverjaj vhodne podatke in uporabniška dovoljenja.
- Ohrani obstoječo avtentikacijo in avtorizacijo.
- Ne dodajaj nepotrebnih odvisnosti.

## Postopek dela

1. Preberi ustrezno dokumentacijo.
2. Preglej obstoječo implementacijo.
3. Uporabi ustrezen skill iz `.agents/skills/`.
4. Implementiraj samo zahtevane spremembe.
5. Dodaj ali posodobi teste.
6. Samostojno zaženi lint in teste za frontend in backend.
7. Preveri frontend build.
8. Poročaj o spremembah in rezultatih preverjanja.

Ne označi naloge kot zaključene, če preverjanja niso uspešna. Če preverjanja ni mogoče izvesti, navedi razlog.

## Varnostne omejitve

Brez izrecne potrditve uporabnika ne spreminjaj:

- `.github/workflows/`
- `backend/prisma/migrations/`
- `backend/prisma/schema.prisma`
- `backend/prisma/seed.js`
- konfiguracij Dockerja in produkcijskega okolja
- konfiguracij avtentikacije in avtorizacije
- konfiguracij agenta in varnostnih pravil

Ne beri ali spreminjaj datotek `.env`, zasebnih ključev, gesel in dostopnih žetonov. Za pregled potrebnih okoljskih spremenljivk uporabi `.env.example`, če obstaja.

Ne izvajaj nevarnih ukazov, kot so `rm -rf`, `git reset --hard`, `git clean -fd` ali `git push --force`.

Ne izvajaj destruktivnih operacij nad podatkovno bazo. Ne dostopaj do produkcijske baze.

Uporabljaj omejeno izvajalno okolje (sandbox). Ne obidi varnostnih omejitev.

### Tehnična varnostna konfiguracija

- `.codex/config.toml` – workspace-write sandbox,
  omejen omrežni dostop in potrjevanje ukazov.
- `.codex/rules/default.rules` – prepoved nevarnih ukazov.
- `.codex/hooks.json` – samodejno izvajanje lint preverjanja.
- `.codex/hooks/lint-changed.mjs` – preverjanje spremenjenih
  JavaScript datotek.

Pravila za nevarne ukaze so preverjena z execpolicy check.
Lint hook je preverjen z namerno napako no-unused-vars.

Datoteka backend/.env je izključena iz Git repozitorija.
Zaradi omejitev Windows sandboxa tehnična prepoved
branja datoteke .env trenutno ni potrjena.

## Git

- Delaj v ločeni funkcionalni veji.
- Ne spreminjaj neposredno veje `main`.
- Pripravi majhne in razumljive spremembe.
- Ne izvajaj commitov, pushov ali združevanja brez potrditve uporabnika.
- Ohrani delujoč CI/CD cevovod.
- Končne spremembe mora uporabnik ročno pregledati.