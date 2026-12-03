# P0-01 REPORT — Audit Kaetram license / engine / assets / legacy / environment

Status: **READY_FOR_REVIEW** (owner decision required on blockers) · Model: main `claude-sonnet-5-5`; advisor consultations: none; worker model: none used · Date: 2026-12-03

## 1. What was done (all read-only on upstream; only docs/state files created in this repo)
- Verified upstream revision, lockfile/license hashes → `UPSTREAM_LOCK.json`
- License review by category → `LICENSE_REPORT.md`
- Inventory of 1,583 asset/data files with sha256 and PNG dimensions → `ASSET_INVENTORY.json`
- Architecture + legacy footprint + this repo's divergence from upstream → `KAETRAM_AUDIT.md`
- Map facts → `MAP_AUDIT.md`; ROKA gap table → `FEATURE_GAP_ANALYSIS.md`; scale/benchmark plan → `LARGE_MAP_PERFORMANCE.md`
- Environment → `ENVIRONMENT_REPORT.md`; state files in `/state`.

## 2. Commands actually run (summary)
`git rev-parse/log/describe/status/remote/ls-files` on the clean clone · `sha256sum` LICENSE, LICENSE_OPL, yarn.lock · `find`/`wc`/`ls` over packages · Node scripts reading `world.json`, `mobs/items/npcs…json` counts · Python script (`inv.py`, scratchpad) hashing 1,583 files · `cmp`/`comm` comparing this repo to upstream · `uname/nproc/free/df/docker info/which mongod`. **No** `yarn install`, build, run, test or network download. Exit codes: all succeeded except `docker info` (daemon unreachable, expected) and two of my own commands that failed on script mistakes (a Node one-liner reading a missing key, a shell syntax error) and were re-run corrected.

## 3. Acceptance check vs NEXT_TASK
| Criterion | Result |
|---|---|
| Environment report with actual results / explicit unavailable tools | ✅ done (Docker daemon, Mongo unavailable stated) |
| Workspace decision | ✅ proposed below, **needs owner approval** |
| Risk list | ✅ KAETRAM_AUDIT §7 |
| Reproducible local setup plan | ✅ §5 (P0-02) |
| No secrets / no unapproved installs | ✅ |
| UPSTREAM_LOCK with verified SHA | ✅ (shallow clone; submodule revision NOT_VERIFIED) |
| Asset inventory | ✅ files+hashes; **license/origin per file NOT_VERIFIED** |
| Tests | n/a (audit). No game tests were executed; none claimed. |

## 4. Findings the owner must decide (ordered)
1. **BLOCKER B1 license AI clause** — OPL forbids use "related to artificial intelligence" without permission. I can't tell if AI-assisted coding is covered. Options: (a) ask the Kaetram creators in writing (admin@kaetram.com per README) and wait; (b) owner accepts the risk in writing; (c) switch engine/assets to something with a clear license. Source-modifying work (P0-02 onward) stays BLOCKED until you choose. *My estimate: asking is cheap and the safest; I'm unsure how they'd answer.*
2. **B2** project must remain open-source (OPL+MPL) — confirm compatible with your plans.
3. **Workspace**: keep pre-ROKA branch as archive; create clean ROKA branch from the SHA. Stop distributing the old zip/Artifact (they embed a license acceptance I set without your informed consent). Awaiting your OK; I changed nothing.
4. **Scale vs "existing assets only"**: 6 tilesets/148 mobs vs 44 maps/200+ monsters/79 bosses/350 skills. Not all targets are reachable with existing art without heavy reuse; needs your explicit choice after samples, not silent reduction. My feasibility rating stands: 4/10 literal, ~7/10 with variants (unmeasured estimate).
5. Fix model-routing config: Opus/Haiku availability NOT_VERIFIED.

## 5. Proposed P0-02 (after license decision) — commands & acceptance
```
git clone https://github.com/Kaetram/Kaetram-Open ../kaetram-upstream && git -C ../kaetram-upstream checkout --detach f5b6665ef035ba79816458b92cbe77204042a318
git worktree add ../roka-baseline f5b6665e…   # read-only baseline
git switch -c roka/dev <SHA>                   # ROKA branch
nvm/npm node@20 ; yarn install --immutable (SENTRYCLI_SKIP_DOWNLOAD=1) ; cp .env.defaults→.env with SKIP_DATABASE=true
yarn build ; yarn start ; Playwright smoke: guest login, move, 2nd client sees it
```
Acceptance: SHA equals lock; `yarn.lock` hash unchanged; build exit 0; smoke screenshot + logs saved; license-checker report of dependencies; Docker/Mongo plan with real DB test **only if the environment can host Mongo** (otherwise NOT_VERIFIED).

## 6. Pixel-art pipeline proposal (D012/D017) — for approval, nothing built
Orthogonal top-down, 16 px tile (existing), 32×32/48×48 character frames (existing player sprite 48×48). Pipeline: Tiled `.tmx` per map → `tools/map` export → chunked JSON/binary (64² tiles) → client atlas. Sample for approval: one 128×128 tile excerpt of a realm using only existing tilesheets with palette variants, plus one character/skill VFX mock using existing sprites, shown as real in-engine screenshot (not mockup). Acceptance: owner approves look and tile scale before P4.

## 7. Not verified / not done
Dependency licenses · submodule · persistent DB · all runtime behavior at scale · Opus/Haiku routing · any D022–D029 implementation · ASSET_LICENSES.md per-file (no data) · whether original BrowserQuest asset credits are complete.

## 8. Next
Owner: `APPROVE P0-01` or `REWORK P0-01 <details>`, plus the B1 decision. Then `CONTINUE P0-02`.
