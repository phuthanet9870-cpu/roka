# SETUP — Kaetram (ready to play)

## Requirements
- **Node.js 18 or 20** (tested on 20.20.2). **Node 22+ does NOT work**: the bundled uWebSockets.js (`uws`) has no binary for it.
- Yarn 4 via Corepack (`corepack enable`; the repo pins `.yarn/releases/yarn-4.0.0-rc.40.cjs`).
- MongoDB — optional. Without it (`SKIP_DATABASE=true`) the game runs but **nothing is saved** and every player is Admin rank.

## Offline, no game server
```bash
./play-offline.sh      # Windows: play-offline.bat
```
Serves the prebuilt `packages/client/dist` as static files and opens `/?offline=1&guest=1`. To rebuild the in-browser server after
editing server code: `cd packages/server && yarn tsx browser/build.ts && cd ../client && yarn build` (needs `.env` with `ACCEPT_LICENSE=true`).
A static HTTP server is still required (browsers refuse module Workers from `file://`).

## One command
```bash
./start-game.sh        # Linux/macOS      (start-game.bat on Windows)
```
First run creates `.env`; read `LICENSE` and `LICENSE_OPL`, set `ACCEPT_LICENSE=true`, run it again.
The browser opens directly into the game as a guest: <http://localhost:9000/?guest=1> (server on port 9001). No internet is needed to play; only the first `yarn install` needs it.

## Docker (not tested by the author — no Docker daemon in the sandbox)
```bash
docker compose up --build      # game on :9000 / :9001, MongoDB with real accounts + saving
```

## Manual
```bash
SENTRYCLI_SKIP_DOWNLOAD=1 yarn install
cp .env.example .env           # set ACCEPT_LICENSE=true
(cd packages/server && yarn build && yarn start) &
(cd packages/client && yarn build && yarn start)      # serves http://localhost:9000/
```
Dev mode: `./start-game.sh --dev`. In the production build open `/` (the `/en/` page is a redirect to kaetram.com).

## Playing from another device
The page connects to the WebSocket on the hostname it was loaded from (local patch in `packages/client/src/network/socket.ts`),
so open `http://<server-ip>:9000/` and make ports 9000 and 9001 reachable. For HTTPS you must set `SSL=true` and put a TLS proxy in front.

## Troubleshooting
| Symptom | Cause / fix |
|---|---|
| `uws_linux_x64_127.node not found` | You are on Node 22+. Use Node 20. |
| `@sentry/cli ... Unable to download` during `yarn install` | `export SENTRYCLI_SKIP_DOWNLOAD=1` (only needed for Sentry sourcemaps). |
| Server log `No connection established for the database` on login | Expected with `SKIP_DATABASE=true`. |
| Blank page / redirect to kaetram.com | Use `/` not `/en/` on the production build. |

## Artifact build
`cd packages/client && yarn build && node artifact/pack.mjs <outDir>` produces `index.html`, `index.json`, `pack*.wasm` (binary containers) for hosting the in-browser game as a single self-contained page.
