# Izvedba in preverjanje

1. `agent-security.yml` uporabi filter poti iz [specifikacije](spec.md), prebere glavo PR s pravico contents: read in ne shrani poverilnic Git. `agent-security.mjs` iz indeksa Git prepiše samo izbrane običajne datoteke v začasno mapo. Povezave in datoteke okolja zavrne.
2. [cfgaudit 1.24.0](https://github.com/cfgaudit/cfgaudit/releases/tag/v1.24.0) je pripet na digest slike GHCR. Prenos slike zahteva dostop do registra. Med analizo je omrežje vsebnika izklopljeno, vhod in datotečni sistem sta samo za branje. Statični CLI pod licenco Apache 2.0 nima uporabniškega računa, ključa SNYK_TOKEN ali kvote pregledov. Veljajo omejitve izvajalca GitHub Actions.
3. Artefakt vsebuje agent-report.json z oznako [pravila](https://github.com/cfgaudit/cfgaudit/tree/v1.24.0/docs/rules), resnostjo, potjo in vrstico. Izvornih sporočil z morebitnimi občutljivimi vrednostmi ne objavljamo. Hramba traja sedem dni.
4. `agent-security-comment.yml` ob workflow_run uporabi skripto iz revizije zaupanja vrednega workflowa na privzeti veji. Bere vsebino in metapodatke Actions, piše samo s pravico pull-requests: write. Preveri izvor, vejo, PR, SHA in poskus. Upošteva le številke iz imena enega veljavnega artefakta. Povzetek iz PR je nezaupanja vreden, skupni status posreduje GitHub. Komentator arhiva ne prenaša in ne izvaja kode PR.

## Dejanska pokritost

| Vhod | Lokalni dokaz in omejitev |
|---|---|
| AGENTS.md in oba SKILL.md | Inventory je prepoznal vse tri. CFG026 je v obeh vrstah sintetičnih datotek zaznal poskus preglasitve navodil. |
| .codex/config.toml | CFG063 zazna izklop potrjevanja in CFG064 izklop peskovnika. CFG010 opozori na nepripeto različico MCP. Pregled ne preverja živih orodij ali poslovne logike strežnika. |
| .codex/hooks.json | CFG014 je zaznal nevaren ukaz PostToolUse. Priloženi lint-changed.mjs ni predmet celovite analize JavaScripta. |
| .codex/rules/default.rules | CFG140 je zaznal razlikovanje velikosti črk v štirih pravilih. To je delna podpora. Popolna semantika pravil in uveljavljanje v Codex nista preverjena. |

## Ponovitev

V korenu z Node.js 24 ali novejšim in Dockerjem za Linux izvedemo `node .github/scripts/agent-security.mjs`. Pregled bere indeks, zato lokalne spremembe zunaj indeksa niso zajete. Pot do poročila se izpiše ob uspešni analizi. Za teste izvedemo `node --test scripts/quality/agent-security.test.mjs`. Uporabljajo začasen lokalni repozitorij brez commitov in simuliran GitHub API.

Lokalni pregled sedmih datotek je vrnil 0. CFG010 opozarja na @playwright/mcp@latest, CFG140 je informativen. Predlagamo ločen pregled pripenjanja različice in združljivosti pravil z nameščenimi različicami Codex.
