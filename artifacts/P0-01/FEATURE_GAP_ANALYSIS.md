# FEATURE_GAP_ANALYSIS — P0-01

Legend: KEEP_CORE / ADAPT_CORE / REPLACE_GAMEPLAY / REMOVE_LEGACY / REUSE_ASSET / BLOCKED / NOT_VERIFIED. "Final" classification is P0-03; this is the P0-01 first pass from file inspection only (no code was run).

| ROKA requirement (source) | Kaetram evidence | Gap | Class (first pass) |
|---|---|---|---|
| Real online multiplayer (D001) | WebSocket server, 2-client sync observed earlier | none for basic sync | KEEP_CORE |
| 44 maps, 4 realms (D002) | 1 world map, 6 warps | 44 rooms to author; room abstraction missing | ADAPT_CORE + new content |
| Large maps 512/1024 + streaming (D013) | whole-file 4 MB JSON, 1152×1008 | chunking, AOI at scale | ADAPT_CORE |
| Zone rooms + warp lifecycle (D014) | single `World`/`Map` | server routing rewrite | ADAPT_CORE (high risk) |
| 4 classes + 3 awakenings (D003) | none (no class concept) | full system | REPLACE_GAMEPLAY |
| 350 skills, passive nodes (D006) | RS-style skill levels, 8 "abilities" | full system | REPLACE_GAMEPLAY |
| RO-style combat formulas (D023) | OSRS-like formulas in `info/formulas` (not read in detail) | new formulas + P2-00 | REPLACE_GAMEPLAY |
| 200+ monsters, 79 bosses (D007) | 148 mobs (sprites 166 files) | ≥52 more monsters, bosses | REUSE_ASSET + new data |
| Skill EXP/points/recovery (D008/D024) | none | new | REPLACE_GAMEPLAY |
| Auto Hunt, server-side (D009/D023) | none | new | new |
| P2P market (D004) | trade + stores only | new | new |
| PvP/GvG, castles (D007) | pvp areas, guild controller | partial | ADAPT_CORE |
| Dungeons/tower/world boss (D004/D007) | 12 minigame areas | new | new |
| No Life Skill (D005) | fishing/foraging/mining/crafting skills exist | remove | REMOVE_LEGACY |
| No quests/story (D018) | 21 quests + tutorial, 82 achievements | remove | REMOVE_LEGACY |
| NPC craft/refine (D005 note) | crafting JSON (8 recipe files) | adapt | ADAPT_CORE |
| Modern RO-style HUD/UI/window manager (D019/D025) | SCSS menu UI (52 scss) | rebuild | REPLACE_GAMEPLAY (UI) |
| GM panel `/gmstefanonline`, roles, audit (D020/D027) | `commands.ts`, `packages/admin` | RBAC/audit/panel | ADAPT_CORE |
| Persistence (save) | Mongo collections | untested here; schema changes needed | NOT_VERIFIED |
| 20 Hz tick, delta snapshots (D023) | 300 ms update interval | re-architect | ADAPT_CORE |
| 1,000 CCU (D007) | no load test data | unmeasured | NOT_TESTED |
| Pixel-art 2D top-down (D012) | 16 px top-down art | matches direction | REUSE_ASSET |
| License gate (D022) | MPL + OPL, AI clause | BLOCKER B1 | BLOCKED |

## Content availability honestly stated
- Tilesets: **6** sheets for **44** maps → heavy reuse unavoidable; need approved variation strategy (palette/prop sets) and owner sample approval.
- Sprites: 1,316 files (mobs 166, npcs 77 entries) — no ROKA class/job/awakening character sprites, no skill VFX set sized for 350 skills.
- Audio: 44 mp3 for 44 maps + combat — insufficient variety, license origin unknown.
- Realistic reading: target counts are achievable only partly with existing authorized assets; "existing assets only" (D016) vs "350 skills / 79 bosses / distinct maps" conflict → **decision needed after sample test**, not silently reduced.
