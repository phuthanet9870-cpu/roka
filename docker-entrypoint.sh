#!/usr/bin/env bash
# Applies SKIP_DATABASE / MONGODB_* container env vars to .env (Kaetram reads only the .env file), then starts the game.
set -e
cd /app
set_env() { sed -i "s|^$1=.*|$1=$2|" .env; }
[ -n "${SKIP_DATABASE:-}" ]     && set_env SKIP_DATABASE "$SKIP_DATABASE"
[ -n "${MONGODB_HOST:-}" ]      && set_env MONGODB_HOST "'$MONGODB_HOST'"
[ -n "${MONGODB_DATABASE:-}" ]  && set_env MONGODB_DATABASE "'$MONGODB_DATABASE'"
(cd packages/server && yarn start) &
(cd packages/client && yarn start) &
wait -n
