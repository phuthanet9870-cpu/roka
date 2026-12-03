# Kaetram — ready-to-play bundle

This repository contains the **unmodified-in-spirit source code of [Kaetram-Open](https://github.com/Kaetram/Kaetram-Open)**
(2D pixel-art MMORPG, v0.5.5-beta; code MPL-2.0, assets CC-BY-SA 3.0, plus `LICENSE_OPL` — credits must stay visible).
The original README is kept as `README_KAETRAM.md`. Upstream states it is no longer maintained.

## Quick start (no game server)
```bash
./play-offline.sh    # or play-offline.bat - only needs python3 (or Node) to serve static files
```
Opens `http://localhost:9000/?offline=1&guest=1`. The **real Kaetram server code runs inside your browser** (a Web Worker bundled by
`packages/server/browser/build.ts`) and talks to the client through an in-page message channel instead of a WebSocket.
Nothing is saved (no database), single player, world resets on reload. For multiplayer/saving use the server mode below.

## Quick start (server mode)
```bash
./start-game.sh      # needs Node 18/20; see SETUP.md
```
The browser opens straight into the game as a guest (`http://localhost:9000/?guest=1`). Works **fully offline** after the one-time `yarn install`.

## What was changed vs. upstream
1. `packages/client/src/network/socket.ts` — if the configured host is `localhost`/`127.0.0.1`/`0.0.0.0`, connect to the hostname the page was loaded from (so LAN/Docker/remote access works).
2. `packages/client/layouts/default.astro` — removed Google Analytics (the only external request), so the game makes no internet requests.
3. `packages/client/src/app.ts` — `?guest=1` in the URL logs in as guest automatically.
4. `packages/client/src/network/localsocket.ts` + `socket.ts` — `?offline=1` uses the in-browser server instead of a WebSocket.
5. `packages/server/browser/` — build script + small shims (config, log, socket transport, mongodb/fs/zlib/crypto stand-ins) that bundle the unmodified `packages/server/src` for the browser.
6. Added: `.env.example`, `start-game.sh`, `start-game.bat`, `Dockerfile`, `docker-compose.yml`, `docker-entrypoint.sh`, `SETUP.md`, this README.
7. Dependencies/lockfile untouched. `.env` is git-ignored; `ACCEPT_LICENSE=true` is the user's explicit acknowledgement of the upstream licences.

## Known limits (see SETUP.md)
- Node 22+ unsupported by upstream dependency. MongoDB not tested here → character saving unverified.
- The client ships Google Analytics (Partytown) and optional Sentry from upstream; remove them if privacy matters.
