# Izvedba pregleda skladnosti

## Nastavitev

Na GitHub.com omogočimo Actions in Issues. Osebni račun potrebuje aktiven Copilot CLI in razpoložljive kredite. V Actions secrets uporabimo `COPILOT_GITHUB_TOKEN` z dovoljenjem računa Copilot Requests – Read. Za pisanje issuejev uporablja gh-aw ločen GitHub Actions token. Globalnih pravic pisanja ne vklapljamo.

Urejamo `.github/workflows/spec-adr-compliance.md`. Iz korena z [uradnim gh-aw](https://github.com/github/gh-aw/releases/tag/v1.4.8) v1.4.8 ponovno ustvarimo lock in pregledamo spremembe.

```sh
gh aw compile spec-adr-compliance --strict --action-mode action --action-tag 77d9990c6365a3aec005be071518ac236abafce5
```

SHA pripada github/gh-aw-actions v1.4.8. Prevajalnik je dodal tudi oznako linguist-generated za lock datoteke v .gitattributes. V PR vključimo Markdown in generirani YAML skupaj.

## Sprožitev in dovoljenja

Dogodek pull_request_target za closed na main omogoča uporabo poverilnice ciljnega repozitorija tudi pri združenih forkih. Zato je izrecno omogočen sprejem vseh forkov. Pred aktivacijo je obvezen merged == true in preverjanje vloge izvajalca (write, maintain ali admin). Pri avtomatskih združitvah je treba preveriti še vlogo bota. Pregled zahteva že nameščen workflow na privzeti veji.

Agent ima samo contents: read in pull-requests: read. Bralna orodja GitHub pridobijo PR, spremembe in datoteke pri merge_commit_sha. Agent nima checkouta ali ukazne lupine. Pomožna koraka aktivacije in zaznave uporabljata privzeto revizijo ciljne veje brez shranjenih poverilnic. Noben korak ne prevzame glave forka.

Privzeta dovoljenja so prazna. gh-aw za podporna opravila doda branje Actions in OIDC, za safe_outputs in conclusion pa issues: write. Agent lahko predlaga samo create_issue ali noop. Izklopljeno je samodejno odpiranje issuejev zaradi napak, manjkajočih podatkov, orodij in nepopolnih pregledov. Ob presoji dokazov se zanašamo na model. Omejitev enega issueja velja za posamezen zagon, zato pred ponovitvijo preverimo obstoječe issueje.

## Preverjanje na GitHubu

1. Na PR z novim SKILL.md preverimo obstoječi GetAd Agent Security, prenesemo JSON in preverimo komentar. Po posodobitvi PR preverimo še isti ID komentarja.
2. Ko je workflow na main, preverimo združitev skladnega PR, povzetek in odsotnost issueja. Ob zaprtju brez združitve mora biti pregled preskočen.
3. Na izoliranem preizkusnem repozitoriju preverimo dokazano neskladnost, en issue s pravilnimi povezavami, nejasen primer brez issueja in združitev iz forka. Ne uvajamo namernih napak v main projekta GetAd.
