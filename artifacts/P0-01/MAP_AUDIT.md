# MAP_AUDIT — P0-01

Source: `packages/server/data/map/world.json` at `f5b6665e…`, parsed with Node (read-only).

## Facts measured
| Item | Value |
|---|---|
| Size | 1152 × 1008 tiles, tileSize 16 px (≈18,432 × 16,128 px) |
| Cells | 1,161,216 tiles; `data` array length 1,073,999 (sparse tile-layer encoding; exact encoding **NOT_VERIFIED**) |
| Collisions | 3,232 entries · plateau 26,325 · high 1,421 · objects 56 · cursors 49 |
| Entities placed | 4,226 across 220 entity types (top: bloodwood 204, alkythn 168, iceoak 143, oak 135, rat 125, oak3 82, slime 82, crab 80) |
| Areas | regions-vis 352, doors 278, dynamic 33, music 11, minigame 12, overlay 12, chests 7+12, signs 14, pvp 4, lights 3, warps 6, area names 8 |
| Tilesheets | 6 PNGs (tilesheet-1…6; 1024², 1536×1024, 1024²…) |
| File size | 4.26 MB JSON, loaded whole |
| Warps | 6 (to mudwich, aynor, lakesworld, patsow…); several gated by legacy `quest`/`level` keys |

## Reading vs ROKA
- It is **one continuous 1152×1008 world**. ROKA requires **44 maps** (4 realms × (1 city + 10 adventure)), each "very large" (D013 proposes 512–1024 tiles square), as **zone rooms** with warp lifecycle (D014). 44 × 512² = 11.5 M tiles (10× the current map); 44 × 1024² = 46 M tiles (40×).
- Current map content (towns, quest-locked warps, legacy NPC/mob placements, area names) is legacy and must not be reachable (D018/D022). The *terrain art and tilesets* may be reused only after license gate.
- The loaded-whole 4 MB JSON model will not scale to 44 maps; chunked/streamed format needed (P1-03).
- `tools/map` (Tiled parser, `data/` 2.9 MB) is the existing pipeline to build on — **not run**, NOT_VERIFIED that it works at 512/1024 sizes.
- Can't claim anything about 44 distinct, non-repeating maps from 6 tilesheets: variation will rely on recolor/composition (D017) → owner must see samples before approving.
