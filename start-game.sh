#!/usr/bin/env bash
# One-command launcher for Kaetram (production build).
#   ./start-game.sh            -> install (first run), build (first run), start server + client
#   ./start-game.sh --dev      -> dev mode (hot reload)
# Requires Node.js 18 or 20 (uWebSockets.js in this version does NOT support Node 22+).
set -euo pipefail
cd "$(dirname "$0")"

NODE_MAJOR=$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)
if [ "$NODE_MAJOR" != "18" ] && [ "$NODE_MAJOR" != "20" ]; then
  echo "ERROR: Node.js 18 or 20 required (found: $(node -v 2>/dev/null || echo none))."
  echo "       Install with nvm:  nvm install 20 && nvm use 20"; exit 1
fi

if [ ! -f .env ]; then
  cp .env.example .env
  echo ">> Created .env from .env.example."
  echo ">> Read LICENSE and LICENSE_OPL, then set ACCEPT_LICENSE=true in .env and re-run."
  exit 1
fi
grep -q "^ACCEPT_LICENSE=true" .env || { echo "ERROR: set ACCEPT_LICENSE=true in .env (see LICENSE / LICENSE_OPL)."; exit 1; }

corepack enable >/dev/null 2>&1 || true
export SENTRYCLI_SKIP_DOWNLOAD=1   # sentry-cli binary is only for sourcemap upload, not needed to play
[ -d node_modules ] || yarn install

if [ "${1:-}" = "--dev" ]; then
  (cd packages/server && yarn dev) & (cd packages/client && yarn dev --host 0.0.0.0) & wait; exit
fi

[ -f packages/server/dist/main.js ] || (cd packages/server && yarn build)
[ -f packages/client/dist/index.html ] || (cd packages/client && yarn build)

trap 'kill 0' EXIT
(cd packages/server && yarn start) &
(cd packages/client && yarn start) &
URL="http://localhost:9000/?guest=1"   # ?guest=1 skips the login screen and enters the game directly
echo ">> Game: $URL   (server ws://localhost:9001, works fully offline)"
( sleep 6; (xdg-open "$URL" || open "$URL") >/dev/null 2>&1 || true ) &
wait
