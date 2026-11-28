# US-16 – Iskanje questov po ključnih besedah

## Namen

Ustvarjalcem omogočiti hitrejše iskanje zanimivih questov.

## Uporabniška zgodba

Kot ustvarjalec želim iskati odprte queste po ključnih besedah, da lahko hitro najdem queste, ki ustrezajo mojim interesom.

## Funkcionalne zahteve

- Na seznamu questov je prikazano iskalno polje.
- Iskanje poteka po naslovu in opisu questa.
- Iskanje ne razlikuje med velikimi in malimi črkami.
- Iskanje podpira delno ujemanje besed.
- Iskanje deluje skupaj z obstoječimi filtri in razvrščanjem.

## Sprejemni kriteriji

- AC-01: Uporabnik lahko vnese ključno besedo v iskalno polje.
- AC-02: Prikazani so samo odprti questi, katerih naslov ali opis vsebuje iskano besedo.
- AC-03: Velike in male črke ne vplivajo na rezultate.
- AC-04: Če ni rezultatov, se prikaže sporočilo »Ni najdenih questov«.
- AC-05: Če uporabnik izbriše iskano besedo, se ponovno prikaže seznam questov ob upoštevanju aktivnih filtrov.
- AC-06: Obstoječe filtriranje, razvrščanje in paginacija še naprej delujejo.

## Omejitve

- Podatkovni model ostane nespremenjen.
- Nove migracije niso potrebne.
- Obstoječa avtentikacija in avtorizacija ostaneta nespremenjeni.
- CI/CD cevovod ostane nespremenjen.
- Uporabniški vmesnik je v slovenščini.

## Testiranje

Dodati je treba frontend in backend teste za iskanje, prazne rezultate, delno ujemanje in kombinacijo z obstoječimi filtri.

Vsi obstoječi testi morajo ostati uspešni.