# P1-02 REPORT — Character create/select, 4 classes, Demon locked

Status: READY_FOR_REVIEW. Main model `claude-sonnet-5-5`; no advisor/worker.

## What was built
- Accounts vs characters: login/register now authenticate an **account** (`accounts` collection, bcrypt hash). The account owns up to 3 characters; each character is a `player_info` document keyed by its unique lower-case name with `account` and `charClass` fields. All existing save/load code keeps working per character name. Guests and `SKIP_DATABASE` are unchanged.
- New packet `Characters` (server→client) and login opcodes `Create` / `Select` (`packages/common/...`). Server logic in `common/database/mongodb/mongodb.ts` (registerAccount, loginAccount, sendCharacters, createCharacter, selectCharacter) and `player/incoming.ts`.
- Classes (names from master prompt §3): Holy Sword Knight, Wind Elf Archer, Royal Arcane Mage, Divine Priest; Abyss Demon listed but locked ("coming soon"). Shared list and name rules in `common/util/characters.ts`; the **server enforces** the lock and rules.
- Name rule: 3–16 chars, `a-z 0-9 _`, starts with a letter, lower-cased, profanity filter, globally unique.
- UI: character window (create form, class radios with the locked Demon, Play buttons) built in `client/src/app.ts` (`showCharacters`), plain styling for now; the real HUD/window styling is P1-06.

## Evidence (real runs, Node 20.20.2, DATABASE=file, hub + server + client, full server restart in the middle) — `p1-02-results.json`, screenshots `c1`–`c4`
14/14 PASS: window opens with 0 characters; Demon radio disabled; name too short refused; invalid characters refused; create Knight; locked Demon refused by the server even when the client form is tampered with; 3 characters shown with their class names; create form hidden at 3/3; name used by another account refused; create Priest on another account; Play enters game; after server restart the same 3 characters and classes are listed; select another character; **another account cannot select a character it does not own** (raw protocol client got `nocharacter`, never a Welcome).
Artifact build, served locally (`artifact-characters.json`): register → create archer and priest → enter game → page reload → login lists both → enter game: 5/5 PASS, no page errors.

## Not done / caveats
- Class has **no gameplay effect yet** (stats, skills, sprites come in P2+). The class is only stored/displayed; the in-game HUD does not show it yet.
- No character delete/rename, no per-character appearance, no class-specific starting items.
- Concurrency: two characters of the same account can be online at once (one session per *character* is enforced, not per account).
- Existing P1-01 accounts created before this change (which had a character-like `player_info` doc without an `accounts` record) cannot log in; no migration was written (no production data exists).
- Window styling is not final; mobile layout of this window not tested. Tested only 1280×720.
- Real MongoDB path still NOT_TESTED. Rate limit/reset password still from P1-01 "not done".
- Hub `isPlayerOnline` check for accounts was removed from the login path (it matched account names, not characters).

## Artifact
https://claude.ai/artifact/RvwNNhacfknbdeeYNsdafU (v6): register an account, create characters of different classes (Demon is locked), play, reload the page and log in again. Single-player, saved only in this browser's localStorage; I did not open it on claude.ai itself.
