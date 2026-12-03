# TEST LOG (append only)
## 2026-12-03 P0-01 — no game tests executed (audit task)
Verification commands run (exit 0 unless noted): git rev-parse HEAD on clean clone → f5b6665e…; sha256sum LICENSE/LICENSE_OPL/yarn.lock; python inv.py → 1,583 files hashed; node world.json parse → 1152x1008, tileSize 16; docker info → exit≠0 daemon unreachable; which mongod → not found. Skipped: build/run/yarn install (not in P0-01 scope).
## 2026-12-03 P0-02 (env: Node 20.20.2, SHA f5b6665e, SKIP_DATABASE, HUB_ENABLED=true)
yarn install --immutable exit 0; yarn build exit 0; server+hub+client up; Playwright guest login OK, HP 69/69 MP 44/44 (artifacts/P0-02/*.png). Default build with HUB_ENABLED=false: LOGIN disabled. NOT_TESTED: movement/chat sync, DB, Docker.
## 2026-12-03 P0-03 (Node 20.20.2)
tsc --noEmit server: 0 errors. Playwright guest login on server mode and offline artifact build: no console errors besides expected DB message; walk to map edge OK. NOT_TESTED: negative tests, 2-client sync, persistence.
## 2026-12-03 P1-01 (Node 20.20.2, DATABASE=file)
E2E p1-01-auth.cjs 7/7 PASS (after fixing test harness: restart script PATH, false-pass on connectivity message). Artifact build 7/7 PASS. NOT_TESTED: real MongoDB, reset password, rate limit, session expiry.
## 2026-12-03 P1-02 (Node 20.20.2, DATABASE=file)
p1-02-characters.cjs 14/14 PASS first run; artifact build 5/5 PASS. NOT_TESTED: mobile layout, real MongoDB, migration of pre-P1-02 accounts.

## P1-03 (2026-12-03)
- packages/e2e/roka/p1-03-movement.cjs: 23/23 PASS (artifacts/P1-03/p1-03-e2e.log); artifact run 5/5 (artifact-results.json).
