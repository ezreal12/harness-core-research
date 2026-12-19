# Gate 0 — Baseline Snapshot Verification (Round 2)

**Snapshot date:** 2026-09-03
**Snapshot dir:** esearch\trend-research\_baseline_snapshot_2026-09-03\
**HTML backup dir:** esearch\_html_snapshot_2026-09-03\

## Verdict

**FAIL**

Round 1 BOM strip removed 16 of the 17 BOM-bearing JSONs and the 1 BOM-bearing HTML, but **1 JSON file (_scores_all.json) was missed** and still carries a UTF-8 BOM (EF BB BF) in both the source and the snapshot. Baseline is not yet clean — re-run BOM strip on this one file before gate 0 can pass.

## Round 1 issue closure

- BOM in 17 JSONs: **PARTIALLY REMOVED** — 16 of 17 cleaned; _scores_all.json still has BOM (re-verify count = 1, not 0)
- BOM in projects.html (llm-agent-efficiency-accuracy-mindmap-projects.html): **REMOVED** (re-verify: source + snap .backup-v1 both BOM-free, both 169,774 bytes)

## BOM check summary

| Source | Files with BOM | Files total |
|---|---|---|
| Source JSONs | 1 | 32 |
| Source HTMLs | 0 | 3 |
| Snapshot JSONs | 1 | 33 (incl. _manifest.json) |
| Snapshot HTMLs | 0 | 3 |

**Remaining BOM file (both source and snapshot):**
- esearch\trend-research\_scores_all.json — first bytes EF BB BF 5B 0D 0A, size 146,664 bytes. Snapshot is byte-identical (same mtime + size), so snapshot also needs the fix.

## Other checks

- JSON parses: **32/32 PASS** (all source JSONs, including the BOM-bearing one, still parse because ConvertFrom-Json strips BOM). Snapshot: 33/33 PASS.
- HTML DOCTYPE: **3/3 PASS** (all source HTMLs start with <!doctype; all snapshot .backup-v1 HTMLs start with <!doctype).
- HTML snap file naming: snapshot uses <name>.html.backup-v1 (not plain .html) — verified by mtime+size match against source.
- HTML name projects.html: does not exist as a top-level file. The actual file is llm-agent-efficiency-accuracy-mindmap-projects.html (this is the one round 1 referred to as "projects.html"). Correctly cleaned.
- File size delta round-1 → round-2: **0 bytes** (the 16 cleaned files all show source size = snap size; _scores_all.json was never touched, so it shows no delta either). Note: the expected -54 bytes claim (3 × 18) cannot be confirmed because round-1 pre-state sizes are no longer recoverable.

## New issues (if any)

1. **_scores_all.json still BOM-contaminated** in esearch\trend-research\ and in _baseline_snapshot_2026-09-03\_scores_all.json. Both copies must be re-stripped, then the snapshot re-synced (or the strip applied to both source and snapshot in one pass).
2. **Snapshot was not re-taken after round-1 strip.** All source-vs-snap pairs have identical mtime+size, meaning either (a) the snapshot was copied before round 1 ran and never refreshed, or (b) round 1 only touched the live files. The HTML .backup-v1 matches source size exactly (e.g., 169,774), confirming the HTML BOM strip happened in-place and the snap was taken before strip. Recommendation: after fixing _scores_all.json, re-run the snapshot script so the snap reflects the cleaned state.
3. **Round-1 expected -54 bytes delta cannot be verified** — pre-strip sizes are gone. Going forward, capture pre/post sizes in the strip step.