# RMT — Results Management Training

The RMT platform demo: a front-of-house / back-of-house management app that
molds to any small business — command board, daily checklist, schedule,
equipment checks, issues, inventory & restock, Playbook (searchable SOPs),
offers, events, offline mode — with skins that re-theme it per business type
and three experience levels (Guided / Training Wheels / Full Access).

**Live demo:** https://veko.305dade.com — sales one-pager at
https://veko.305dade.com/sell

## Layout

- `client/` — the app front end (built bundle + small injected scripts:
  `theme-selector.js` for skins & levels, `playbook-search.js`,
  `features.js` for feature flags like the WhatsApp toggle)
- `server/` — the app server (`serve.ts` serves the app, the Playbook
  search API, the feature-flag API, and the Claude MCP endpoint at `/mcp`)
- `site/` — the one-page sales site served at `/sell`
- `social/` — the standalone Social concept page served at `/social`
- `drizzle/` — database schema history

## Run it locally

Needs [Bun](https://bun.sh):

```
bun install
bun run start        # serves on PORT (default 8787)
```

On first run the app seeds its own demo business and demo people — all
fictional (Dana Whitfield, Alex Rivera, Casey Nguyen, ...). The database
and uploaded files live under `data/` and are **not** in this repo: code
travels, data stays on the server.

## How we work

See [TEAM.md](TEAM.md). Short version: nobody edits `main` directly,
changes arrive as pull requests, bots propose and people approve, and a
merge to `main` is what deploys to the live demo.
