# Kaetram — ready-to-play bundle

This repository contains the **unmodified-in-spirit source code of [Kaetram-Open](https://github.com/Kaetram/Kaetram-Open)**
(2D pixel-art MMORPG, v0.5.5-beta; code MPL-2.0, assets CC-BY-SA 3.0, plus `LICENSE_OPL` — credits must stay visible).
The original README is kept as `README_KAETRAM.md`. Upstream states it is no longer maintained.

## Quick start
```bash
./start-game.sh      # needs Node 18/20; see SETUP.md
```
The browser opens straight into the game as a guest (`http://localhost:9000/?guest=1`). Works **fully offline** after the one-time `yarn install`.

## What was changed vs. upstream
1. `packages/client/src/network/socket.ts` — if the configured host is `localhost`/`127.0.0.1`/`0.0.0.0`, connect to the hostname the page was loaded from (so LAN/Docker/remote access works).
2. `packages/client/layouts/default.astro` — removed Google Analytics (the only external request), so the game makes no internet requests.
3. `packages/client/src/app.ts` — `?guest=1` in the URL logs in as guest automatically.
4. Added: `.env.example`, `start-game.sh`, `start-game.bat`, `Dockerfile`, `docker-compose.yml`, `docker-entrypoint.sh`, `SETUP.md`, this README.
5. Dependencies/lockfile untouched. `.env` is git-ignored; `ACCEPT_LICENSE=true` is the user's explicit acknowledgement of the upstream licences.

## Known limits (see SETUP.md)
- Node 22+ unsupported by upstream dependency. MongoDB not tested here → character saving unverified.
- The client ships Google Analytics (Partytown) and optional Sentry from upstream; remove them if privacy matters.
