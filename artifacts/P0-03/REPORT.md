# P0-03 REPORT — Clean shell (PARTIAL, layer 1)

Status: READY_FOR_REVIEW as **partial**. Main model `claude-sonnet-5-5`; no advisor/worker. Gate: owner "B1 B" (risk accepted in writing) and "B2 confirmed", recorded in state/DECISIONS.md.

## Done (all on branch claude/tender-cannon-rdc9qd)
1. Tree reset to pinned upstream f5b6665e (commit 1bcf20a, empty diff vs upstream except artifacts/state). Pre-ROKA experiment stays in history at a0c4065 (rollback/archive).
2. Map: legacy 1152×1008 world replaced by an empty 144×144 test room (`packages/tools/roka/make-testroom.mjs`, reuses existing grass tile 415; 144 because MAP_DIVISION_SIZE=48). Spawn point 72,72. Server log: 0 NPCs, 0 mobs, 0 warps, 0 doors/areas, 0 resources, 0 shops.
3. Quests removed: 21 quest scripts + `data/quests` + `data/quest_bases` deleted, registry empty. Client quest log no longer assumes a "tutorial" quest.
4. Data emptied: achievements, stores, spawns, trees, rocks, fishing, foraging, mobs, npcs (`{}`). Tutorial default off (`.env.defaults`).
5. In-browser server layer re-applied (from a0c4065) so the shell is playable as an Artifact.
6. `tsc --noEmit` on server: no errors after removals.

## Evidence
| Test | Result |
|---|---|
| Server+hub+client, guest login, no console errors (Playwright) | ✅ `2_moved.png` |
| Artifact build served locally, guest auto-login, HP 69/69 MP 44/44 | ✅ `off_1.png` |
| Hold →, player reaches the east map edge and stops | ✅ `off_2.png` |
| Only console error offline: "No connection established for the database" (no DB by design) | observed |
Anomaly: at the map edge the name plate stayed at screen center while the sprite stood at the right edge (camera clamp); not investigated (NOT_VERIFIED whether upstream behaves the same).

## NOT done (this is why it is partial)
- Code still present, only unreachable by data: skills, achievements, minigames, resource objects, abilities, crafting, pets, combat/formulas, shops controller, quests.ts/packets/opcodes, client menus (quest/achievement/skill windows and their buttons still show in the HUD), `/commands`, i18n strings, remaining data (items.json 525, abilities, crafting JSON, plugins).
- No negative tests for packets/commands/UI yet (D022 requires them) and no rollback script beyond git (`git revert` / checkout f5b6665e).
- Persistence/save: NOT_VERIFIED (no DB).
- Movement/collision verified only to the map edge; 2-client sync not re-tested on this tree.
- The ROKA UI/class/combat work starts at P1/P2.

## Artifact (playable)
https://claude.ai/artifact/RvwNNhacfknbdeeYNsdafU (v4): empty test room, single-player in-browser server, no saving. I did not open it on claude.ai itself; it was tested through a local static server.

## Proposed next
P0-03b: remove remaining legacy code modules one at a time with negative tests, hide legacy HUD buttons. Then APPROVE P0-03.
