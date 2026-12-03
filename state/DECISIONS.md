# DECISIONS (append only)
Owner decisions D001–D029 are in ROKA_MASTER_PROMPT_V2.6.md (source of truth); not copied here.
## Proposed by assistant in P0-01 (NOT approved)
- P-01: treat branch claude/tender-cannon-rdc9qd as a pre-ROKA archive; build ROKA baseline from the pinned SHA in P0-02 (D029: keep history).
- P-02: BLOCK source-modifying work until the OPL AI clause (B1) is resolved by owner/creators.
- P-03: stop distributing kaetram-ready-to-play.zip and the old Artifact until B1 is resolved.
- P-04: after samples, owner decides how to reconcile "existing assets only" with 44 maps / 200+ monsters / 350 skills.
## Owner decisions
- 2026-12-03: APPROVE P0-01. Standing rule: each completed task ends with an Artifact the owner can test. B1/B2/workspace/scale decisions still open.
- 2026-12-03 (owner, repeated): every completed task is delivered ONLY as a playable game Artifact to test in-game, not as a report page. Where a real server is required, the Artifact is the in-browser single-player build and must say so. Reports stay in the repo as supporting files.
- 2026-12-03 owner: APPROVE P0-02.
- 2026-12-03 owner: B2 CONFIRMED (distributed ROKA code stays open source under MPL-2.0 + OPL). B1 still open.
- 2026-12-03 owner: "B1 B" = owner ACCEPTS THE RISK of the OPL AI clause in writing (no permission requested from Kaetram creators). Source/asset modification gate (D022) lifted for the owner's own responsibility. Assistant still cannot say whether the clause covers AI-assisted coding; no permission evidence exists.
- Branch rule: ROKA work stays on claude/tender-cannon-rdc9qd (no other branch push without permission). Pre-ROKA experiment remains in history at commit a0c4065 (archive point).
- 2026-12-03 owner: APPROVE P0-03 (accepted as layer 1). Carry-over P0-03b stays open: remove remaining legacy code (skills, achievements, minigames, resources, abilities, crafting, pets, quest packets/opcodes, legacy HUD buttons, /commands, i18n), negative tests (D022), rollback note.
- 2026-12-03 owner: 'ทำอันที่แนะนำเลย ... ต้องทำให้ครบไม่ต้องรอคำสั่ง' = authorized route A for P1-01 and continuing without per-step commands (approval gates for ACCEPT still owner's).
- 2026-12-03 owner: APPROVE P1-01.
- 2026-12-03 owner: APPROVE P1-02.
