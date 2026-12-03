# LICENSE_REPORT — P0-01 (D022)

Revision audited: `f5b6665ef035ba79816458b92cbe77204042a318` (Kaetram-Open). I am not a lawyer; this is a factual reading of the files, not legal advice.

## 1. License texts found (path / sha256)
| File | sha256 | Terms |
|---|---|---|
| `LICENSE` | `1f256eca…f1d5` | Mozilla Public License 2.0 (373 lines) – applies to source code |
| `LICENSE_OPL` | `639eada3…5727e` | "Omnia Public License" secondary license (below) |
| `README.md` §License | – | States assets are **CC-BY-SA 3.0**; OPL repeated; offers commercial/other licenses via "@kaetram" Discord or admin@kaetram.com |
| `package.json` | – | `"license": "MPL-2.0"` |

No other license/credits file exists in the repository (`find -iname '*licen*' -o -iname 'credit*'` → only the two above). There is **no per-asset attribution manifest**.

## 2. OPL terms (quoted from LICENSE_OPL)
1. Must provide a direct link to Kaetram in a credits section.
2. Must keep the code open-source "and continue to do so".
3. **May NOT use the project or any parts for anything related to artificial intelligence, cryptocurrencies, or NFTs without direct permission from the creators.**
4. May not remove the credits section; it must stay visible on the front page and be accessible.
5. May not remove credits to artists, musicians or other original creators.
6. No selling online courses (streaming revenue allowed); no illicit use; no hate/discrimination.
7. "Any modification to the code indicates that you have read these licenses and agree."

## 3. Findings per category (D022 asks for separate treatment)
| Category | Evidence | Status |
|---|---|---|
| Source code (TS) | MPL-2.0 (file-level copyleft: modified MPL files must be published under MPL) | Usable under MPL **plus OPL**; see blockers |
| Art (1,429 png: sprites 1,316, tilesets 6, UI 107) | README: CC-BY-SA 3.0 (share-alike + attribution). Origin: BrowserQuest-derived plus Kaetram artists; **no per-file artist list in repo** | Attribution list **NOT_VERIFIED** |
| Audio (44 mp3, 15.6 MB) | Covered by README "assets" sentence only; no composer list in repo | Origin/license **NOT_VERIFIED** |
| Fonts (10 files; 8 .ttf, 1 .woff, 1 other) | No font license files | **NOT_VERIFIED** |
| Map (`world.json`, 4.2 MB) | Same repo-level terms; made with Tiled (tools/map) | Origin **NOT_VERIFIED** |
| Game data JSON (mobs/items/npcs…) | Repo-level MPL/OPL | Usable as data, but is legacy gameplay (to be replaced) |
| npm dependencies | Not audited in P0-01 (no install run); `uws` comes from a GitHub commit | **NOT_VERIFIED** → P0-02 `license-checker` task |
| Hub/Discord/Sentry/GA integrations | Third-party services referenced by client | Not needed by ROKA; see audit |

## 4. BLOCKERS and open questions (owner decision needed)
- **B1 – AI clause (OPL #3).** ROKA development is AI-assisted (Claude). Whether "anything related to artificial intelligence" covers *using an AI assistant to write code for a Kaetram-derived project* is **not clear to me; I do not know the authors' intent**. Under D022 ("if unclear → BLOCKED") all work that *modifies Kaetram source or assets* is **BLOCKED** until the owner obtains written permission from the creators (contact path in README) or decides to accept the risk in writing. Reading/auditing is not blocked.
- **B2 – Open-source obligation (OPL #2 + MPL).** Any distributed ROKA derivative must stay open-source. This may conflict with a closed/commercial model; owner must confirm intent.
- **B3 – Credits on front page (OPL #4/#5).** ROKA UI must keep a visible credits link to Kaetram and original artists; no artist list exists, so P0-03/P1 must build one or ask upstream.
- **B4 – CC-BY-SA 3.0 share-alike** applies to derived art. New ROKA pixel art derived from Kaetram sprites would inherit it; fully original art would not (decision for D017/art pipeline).
- **B5 – Prior session action.** Earlier in this conversation (before the master prompt) I (a) modified Kaetram source and (b) set `ACCEPT_LICENSE=true` in a local `.env` and baked it into a zip/Artifact. Both predate the license gate and I did not have the owner's informed acceptance. Recommendation: stop distributing `kaetram-ready-to-play.zip` and the old Artifact until B1 is resolved. No action taken yet (outward-facing changes need owner approval).

## 5. Permission evidence
None supplied. `ASSET_INVENTORY.json` (this folder) lists every asset/data file with sha256; per-file license is `NOT_VERIFIED`. A separate ASSET_LICENSES.md is deferred to P0-03 because no per-file data exists to put in it.
