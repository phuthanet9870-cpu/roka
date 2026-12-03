# P1-01 REPORT — Register / login / session, character persistence

Status: READY_FOR_REVIEW. Main model `claude-sonnet-5-5`; no advisor/worker. Owner instruction: do the recommended route (A) and finish without waiting.

## What was built
- `packages/common/database/filedb/` — a small MongoDB-driver-compatible document store (find/findOne/insertOne/updateOne $set,$unset+upsert/deleteOne/countDocuments). `DATABASE='file'` selects it; `FILEDB_PATH` is the JSON file (atomic write via temp file + rename). The real `MongoDB` wrapper, account code and bcrypt hashing are unchanged and run on top of it. Real MongoDB path is untouched and still **NOT_TESTED** (no mongod here).
- Browser/Artifact build: same store, snapshot saved to the page's `localStorage` (key `roka-db-v1`) and restored at start. The automatic guest login of the offline build was removed so the register/login screen is the entry point (`?guest=1` still logs in as guest).
- Fixes found on the way: server `tsconfig` excludes the browser build; hub needs rebuilding to know `DATABASE='file'`.

## Evidence (all real runs, Node 20.20.2, Chromium via Playwright)
Server mode (hub + server + client, DATABASE=file, full server process restart between steps) — `packages/e2e/roka/p1-01-auth.cjs`:
| Test | Result |
|---|---|
| Register with mismatching password refused ("Passwords do not match.") | PASS |
| Register new account, enter game | PASS |
| Duplicate username refused ("The username you have entered already exists.") | PASS |
| Wrong password refused | PASS |
| Unknown account refused | PASS |
| Login after full server restart (account persisted) | PASS |
| Second simultaneous session refused ("The player is already logged in!") | PASS |
Stored data check (`roka-db.json`): password is a bcrypt hash (`$2a$10$…`, 60 chars), character x=79 after walking 7 tiles from spawn 72, HP 69, plus equipment/inventory/bank/statistics/abilities documents.
Artifact build served locally (`artifact-results.json`): login screen shown, register, snapshot written to localStorage (25 KB), reload, unknown/wrong password refused, login with the saved account PASS; no page errors.
Screenshots: `01_…`–`07_…` (server mode), `a1_…`–`a3_…` (Artifact build).

## Not done / not verified (be aware)
- Password reset, email verification, rate limiting of login attempts, session expiry/timeout: **not implemented/tested** (roadmap acceptance lists them). Reset needs a mail service.
- In-game position after re-login was not asserted (only the saved value in the DB file). The test accounts' pages were not checked after re-login beyond entering the game.
- Leaderboards return nothing in file mode (aggregate not implemented).
- Concurrency/corruption: single process, debounce 200 ms; a crash within that window loses the last change. No multi-process safety, no backups (D028 pending).
- The Artifact keeps accounts only in this browser's localStorage; clearing site data deletes them; if the viewer blocks localStorage, accounts last until the page closes. I did not test it on claude.ai itself. Not multiplayer.
- Real MongoDB path: NOT_TESTED.

## Artifact
https://claude.ai/artifact/RvwNNhacfknbdeeYNsdafU (v5) — Register a character, walk, reload the page and log in again.
