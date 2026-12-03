# LARGE_MAP_PERFORMANCE — planning only (P0-01)

No benchmark was run. Every number below is a **PROPOSAL** from the V2.6 master prompt or arithmetic; all results are NOT_TESTED.

## Scale arithmetic (tileSize 16 px)
| Map size | Tiles | Raw tile ids @ uint16 | Pixel size |
|---|---|---|---|
| 512² | 262,144 | 0.5 MB / layer | 8,192² |
| 1024² | 1,048,576 | 2 MB / layer | 16,384² |
| 44 × 1024² | 46.1 M | ~92 MB / layer (all maps, uncompressed) | – |
Current world: 1,161,216 tiles, 4.2 MB JSON.

## Target devices / network (needs owner choice — PENDING)
Proposed reference set: (A) desktop 4-core / integrated GPU, Chrome, 1080p; (B) mid-range Android phone (≈4 GB RAM) Chrome; (C) laptop on Wi-Fi 50 ms RTT; (D) throttled "Fast 3G"-like profile for stress. Exact devices PENDING.

## Benchmark plan (maps to V2.6 gates)
1. P1-03 prototype: one 1024² streamed map, chunk 64×64 tiles (candidate), 2 real clients; measure p95 frame time, long tasks >50 ms, chunk fetch/decode, cache hit rate, memory.
2. Server: 20 Hz candidate tick (p95 ≤40 ms), AOI cell activation, command ack p95 ≤150 ms at stated RTT.
3. Load ladder 2→20→100→200 in a hotspot, then 1,000 CCU world-wide; 60-min soak; reconnect/duplicate-reward checks.
4. P4-01 per-realm batches; P7 100-warp benchmark; real mobile run.
Tools available here: Chromium + Playwright (installed), Node 20, no GPU, 4 CPU / 15 GB — **cloud container numbers are not representative of user devices**.

## Risks
Whole-file map JSON; client memory for 16k px maps (must stream/evict); asset count; Mongo write rate; Node single-thread tick at 1,000 CCU (NOT_VERIFIED).
