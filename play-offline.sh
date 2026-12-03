#!/usr/bin/env bash
# Play Kaetram with NO game server: the real server code runs inside your browser (Web Worker).
# Only a static file server is needed (python3 or Node). Progress is not saved.
set -euo pipefail
cd "$(dirname "$0")/packages/client/dist"
PORT="${PORT:-9000}"
URL="http://localhost:$PORT/?offline=1&guest=1"
[ -f offline/server-worker.js ] || { echo "Missing dist/offline/server-worker.js - run the build first (see SETUP.md)."; exit 1; }
echo ">> Open: $URL   (Ctrl+C to stop)"
( sleep 2; (xdg-open "$URL" || open "$URL") >/dev/null 2>&1 || true ) &
if command -v python3 >/dev/null; then exec python3 -m http.server "$PORT" --bind 127.0.0.1
else exec npx --yes sirv-cli . --port "$PORT" --single; fi
