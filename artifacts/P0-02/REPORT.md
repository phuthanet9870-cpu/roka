# P0-02 REPORT — Baseline build/run of pinned upstream

Status: READY_FOR_REVIEW (see "Artifact" limitation). Main model `claude-sonnet-5-5`; no advisor/worker used. 2026-12-03.

## Scope actually done (no source modification, no push of upstream code)
Baseline lives in the session scratchpad (`.../scratchpad/baseline`), NOT in this repo, because B1 (OPL AI clause) is unresolved. The ROKA branch from the SHA was therefore **not created** (it would put upstream-derived work in your repo before the license decision).

| Step | Command | Result |
|---|---|---|
| Fetch pinned SHA | `git init; git fetch --depth 1 origin f5b6665e…; git checkout --detach FETCH_HEAD` | HEAD = `f5b6665ef035ba79816458b92cbe77204042a318`, status clean |
| Lockfile unchanged | `sha256sum yarn.lock` | `4a239cc1…` = UPSTREAM_LOCK.json ✅ |
| Install | Node 20.20.2, `SENTRYCLI_SKIP_DOWNLOAD=1 yarn install --immutable` | exit 0, 23 s, 11 yarn warnings; `uws` fetched from GitHub; lockfile hash still equal |
| Build | `yarn build` | exit 0, 64 s; client log prints "Cannot compress file …hoisted.js" (astro-compress message, build still succeeds) |
| Run | server `yarn workspace @kaetram/server start`, hub `…/hub start`, client `yarn start` (sirv, port 9000) | all listening; hub lists server "Kaetram" id 1 |
| Smoke (Playwright, Chromium) | open `/`, tick guest, LOGIN | Entered game; HP 69/69, MP 44/44 shown; screenshots in this folder |

## Findings (things upstream does not tell you)
1. `ACCEPT_LICENSE=true` must be in a `.env` file; the environment variable alone is ignored. I set it **only in the scratch baseline** to test locally. This is a license acceptance I made for test purposes; nothing was distributed.
2. The client bakes `hub` at **build time** from `HUB_ENABLED`. Built with the default `false`, LOGIN stays disabled ("Failed to fetch"). A working run needs `HUB_ENABLED=true` for server, hub and a client rebuilt with it, plus the hub process (API 9526, WS 9527). Without this, the stock `yarn build && yarn start` does not give a usable game.
3. Remaining console error in both clients: Google Analytics/gtag request (`Failed to fetch`); blocked in this sandbox, harmless for play.
4. Node 22 unsupported (uws); Node 20 works.

## Evidence limits
- Guest login and HP/MP render: seen in screenshots (`a_login.png`, `a_moved.png`).
- `b_view.png` shows a second client reaching the game with the welcome window. I did **not** assert movement sync or chat between the two clients in this run (verified only in the earlier pre-ROKA tree) → NOT_TESTED here.
- No database (SKIP_DATABASE) → persistence NOT_VERIFIED. No Docker daemon → container path NOT_TESTED.
- `DEPENDENCY_LICENSES.json`: 1,352 installed packages scanned from `package.json` fields: MIT 1,106, ISC 82, MIT-0 44, Apache-2.0 43, BSD 46, others small; 10 without a license field incl. `uWebSockets.js` (upstream project is Apache-2.0 per my memory, **not verified here**). Field scan only, not a legal review.

## Artifact (owner rule: every task ends with a playable Artifact)
Playable build for P0-02 testing: https://claude.ai/artifact/RvwNNhacfknbdeeYNsdafU (version 3: same engine code as this baseline plus the in-browser server layer).
A playable Artifact of the **unmodified** baseline is impossible: it needs a WebSocket server, and the Artifact sandbox can't host one. The only playable build is the pre-ROKA in-browser variant (my modified tree, B1-blocked): https://claude.ai/artifact/RvwNNhacfknbdeeYNsdafU . It is Kaetram, single-player, not saved, not ROKA. I did not republish it for P0-02 since nothing changed.

## Acceptance vs plan
SHA equals lock ✅ · lockfile hash unchanged ✅ · build exit 0 ✅ · smoke screenshot+logs ✅ · dependency license list ✅ (field scan) · Docker/Mongo ❌ NOT_VERIFIED · ROKA branch ⛔ blocked by B1 · movement/multiplayer in baseline NOT_TESTED.
