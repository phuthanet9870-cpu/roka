# KAETRAM_AUDIT — P0-01

Revision: `f5b6665e…` (see UPSTREAM_LOCK.json). Method: read-only inspection of a clean shallow clone (scratchpad, not the repo) + file counts/hashes by script. Nothing built or modified in this task. Items I did not inspect are marked NOT_VERIFIED.

## 1. Structure (tracked files: 2,168)
Yarn 4 monorepo, TypeScript (486 .ts), Astro client. Packages: `common` (config, i18n, network packets/opcodes, types, util), `server` (game server), `client` (Astro + canvas/WebGL renderer, SCSS UI), `hub` (multi-server hub), `admin` (Astro admin app), `e2e` (Cypress), `tools` (Tiled map parser). `packages/app` is a git submodule (mobile app, not cloned).
Tracked file types: png 1,431 · ts 486 · json 98 · scss 52 · mp3 44 · astro 9 · ttf 8 · yml 7 · md 7.

## 2. Runtime architecture (from files + the earlier hands-on session)
- Transport: JSON packets over WebSocket; opcodes in `common/network/opcodes.ts` (≈35 enums: Login, Movement, Combat, Quest, Skill, Guild, Trade, Store, Minigame, Crafting…), packet classes in `common/network/impl`.
- Server: uWebSockets.js (`uws`) → `SocketHandler` → `Network` → `World` (tick via `updateTime`=300 ms per earlier run; ROKA D023 wants 20 Hz candidate = 50 ms → **architecture change, NOT_VERIFIED feasibility**).
- **Single world / single map** (`data/map/world.json`), regions/grid based AOI; no map-room/instance abstraction beyond minigames → D014 (44 zone rooms + warp lifecycle) is a **core rewrite of `server/src/game/map` + world/network routing**, not a config change.
- DB: MongoDB (collections player_info, player_skills, player_statistics, ipbans, guilds…). Optional `SKIP_DATABASE`. No Mongo in this container, so persistence is **unverified**.
- Client: Astro build; canvas renderer with `gl-tiled`; assets served statically from `packages/client/public`; service worker/PWA; Google Analytics (Partytown) and optional Sentry.
- Auth: username/password accounts in Mongo + guest mode (hashing scheme NOT_VERIFIED; not read).

## 3. Legacy gameplay footprint (to be replaced/removed, D018/D021) — LOC from `wc -l`
| Area | Path | Lines |
|---|---|---|
| Characters/combat/player/skills/quests/containers | `server/src/game/entity/character` | 14,126 |
| Controllers (commands, warps, guilds, shops, trade…) | `server/src/controllers` | 4,075 |
| Map logic | `server/src/game/map` | 2,176 |
| World objects (trees, rocks, chests…) | `server/src/game/entity/objects` | 1,351 |
| Network layer | `server/src/network` | 961 |
| Minigames | `server/src/game/minigames` | 681 |
- Quests: 21 quest scripts + 21+ JSON bases (`data/quests`, `data/quest_bases`), tutorial quest forced in `quests.ts`; 119 files mention "quest" → removal needs a dependency map (P0-03).
- Skills: legacy skill enum = Lumberjacking, Accuracy, Archery, Health, Magic, Mining, Strength, Defense, Fishing, Cooking, Smithing, Crafting, Fletching, Foraging, Alchemy, … i.e. **RuneScape-style life skills**, which contradict D005 (no life skill) and the ROKA class/job/350-skill model.
- Content: 148 mobs, 525 items, 75 NPCs, 82 achievements, 22 spawn tables, 7 stores, 8 abilities.

## 4. What is reusable (candidates; classification final in P0-03)
- Transport, packet framework, handshake/login, player persistence plumbing, entity/position/collision basics, Tiled-based map pipeline (`tools/map`), renderer, camera, animation, UI scaffolding (SCSS), i18n framework, GM/command hook (`controllers/commands.ts`), e2e harness.
- Sprites/tilesets/audio as *existing authorized assets* (license **NOT_VERIFIED**, see LICENSE_REPORT).

## 5. Technical gaps vs ROKA that are structural (not just content)
1. Single map → 44 rooms (D014) + large maps 512/1024 tiles (D013). Current world is 1152×1008 tiles but one room, `world.json` 4.2 MB loaded whole; no chunk streaming.
2. Tick/snapshot model, per-cell AI budgets, hierarchical nav, server Auto Hunt (D023).
3. Combat contract/formulas (D023, P2-00): Kaetram uses OSRS-like formulas.
4. Class/job/awakening, 350 skills, passive nodes: nothing comparable.
5. Window manager/Modern HUD (D025), GM panel `/gmstefanonline` with roles/audit (D027): Kaetram has admin package + text commands only.
6. Persistence at scale, market (P2P), guild/castle war, dungeon/tower, world boss: partial (guilds/trade exist; others absent).

## 6. State of THIS repository (pre-ROKA experiment, honest accounting)
Branch `claude/tender-cannon-rdc9qd` = upstream tree + my earlier work, before the master prompt existed. Compared file-by-file with the clean clone:
- **12 modified upstream files:** `README.md`, `client/layouts/default.astro`, `client/src/app.ts`, `controllers/audio.ts`, `entity/sprite.ts`, `lib/pwa.ts`, `map/map.ts`, `menu/crafting.ts`, `network/socket.ts`, `renderer/overlays.ts`, `utils/util.ts` (+1 file with a space in its name reported by my script — a quoting artifact, **NOT_VERIFIED** whether truly modified).
- **28 added files** (browser server build under `packages/server/browser/`, `localsocket.ts`, `asset.ts`, artifact packer, Docker/start scripts, docs, a 1,583-asset zip).
- 1 upstream file missing: `packages/tools/map/data/README.md`.
Conclusion: this tree is **not** a clean ROKA baseline and its changes were made before the license gate. Proposed handling (needs owner OK): keep as archive branch, build ROKA baseline from the SHA in P0-02 (D029: keep history, reopen affected items).

## 7. Risks
R1 license/AI clause (BLOCKER) · R2 `uws` fetched from a GitHub commit at install, Node 22 unsupported · R3 Upstream says no longer maintained (we own all engine changes) · R4 D014/D013 core rewrite · R5 no DB here to test persistence · R6 asset origin/attribution gaps · R7 only 6 tilesheets / 148 mobs available vs the 200+ monsters / 44 distinct maps target (see FEATURE_GAP_ANALYSIS.md).
