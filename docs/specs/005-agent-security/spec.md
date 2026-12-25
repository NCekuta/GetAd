# 005 – Varnost konfiguracije agenta

Pregledovalec PR mora videti varnostne ugotovitve v projektnih navodilih, skillih in nastavitvah Codex, vključno z definicijama MCP Playwright in GetAd.

- PR v `main` sproži pregled samo ob spremembah `AGENTS.md`, `.agents/skills/**`, `.codex/config.toml`, `.codex/hooks.json`, `.codex/hooks/**` ali `.codex/rules/**`.
- Ob sprožitvi pregledamo celoten navedeni izbor. Strežniki MCP in hooki se ne zaganjajo. Vsebina ostane na izvajalcu.
- Napake skenerja in ugotovitve stopnje error povzročijo neuspeh. Opozorila in informacije ostanejo vidne.
- Za aktualni SHA odprtega PR objavimo en komentar s statusom, številom ugotovitev po resnosti in povezavo do poročila, tudi ob neuspehu. Če poročila ni, ostane povezava do zagona.
- Obstoječa preverjanja, objava, nastavitve agenta in aplikacija ostanejo nespremenjeni.
