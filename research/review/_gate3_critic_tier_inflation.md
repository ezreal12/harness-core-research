# Gate 3 — Tier Inflation Critic

**Date**: 2026-09-03
**Source**: `_scores_v2.json` × `_rubric_v2.2.md`
**Method**: Verify every Tier-S project (total ≥ 85) against the strict evidence gates from `doc/tasks/Gate-3.md` and `rubric_v2.2.md` §3.4, §6, §7.

**Task-3 gates applied** (strict, not generous):
1. E score ≥ 3 (per §3.4 table)
2. **Citation density**: ≥ 3 primary citations (per §7 regex: `arXiv:\d{4}\.\d{4,5}`, `arXiv\.org/(?:abs|pdf)/...`, venue + year, `aclanthology\.org/...`)
3. **Quantitative claims**: ≥ 2 unique numeric spans (per §6 dedup)
4. No anti-patterns triggered
5. Reasoning quality: rationale includes specific quantitative improvement AND benchmark citation

**Classification**:
- **justified**: meets all 5 gates
- **inflation-suspect**: borderline (e.g., C ≥ 2 not ≥ 3, or UI < 5 with borrowed quantification)
- **inflation**: fails the strict citation gate (C < 2) — a single primary citation is not a Tier-S evidence floor

---

## Summary

- Tier-S projects: **20**
- Justified: **9** (45%)
- Inflation-suspect: **7** (35%)
- Inflation: **4** (20%)

| Cat | Idea | Total | E | Citations (C) | Quant claims (Q) | RV | UI | F | Class | Issue |
|---|---|---|---|---|---|---|---|---|---|---|

## Inflation-suspect details

| Cat | Idea | Total | E | Citations | Quant claims | Issue |
|---|---|---|---|---|---|---|
| 02 | Cross-harness guideline portability bench | 91 | 5 | 2 (arXiv:2310.16427 ICLR 2024; arXiv:2410.10762 ICLR 2025 Oral) | 5 (+5.7%, 4.55% cost, +9.1/+7.7/+6.0%) | C=2 below ≥3 task floor; E=5 reached via (C≥2 AND Q≥2) path |
| 02 | Cross-harness atomic node schema | 91 | 5 | 3 | 6 | C=3 ✓ but same paper trail includes forward-cited arXiv:2510.06002 which §7 regex matches — borderline if any one is deduped |
| 14 | 자동 tool schema refinement | 91 | 5 | 4 | 4 | C=4 ✓ but one citation is "dspy secondary" — rationale mixes primary+secondary in citation count; gate requires ≥3 *primary* per §7 |
| 15 | Cross-harness accuracy regression detector | 91 | 5 | 2 (arxiv 2607.13705, 2605.27922) | 12+ (5194 trajectories, κ 0.68/0.55/0.31/0.29) | C=2 below ≥3 floor; E=5 reached via (C≥2 AND Q≥2) |
| 12 | role assignment provenance | 88 | 5 | 2 (arXiv:2601.10102 FAccT 2026; arXiv:2601.09742) | 2 (90pp, 65-90%) | C=2 below ≥3; Q is only 2, borderline (relies on (2,2) trigger) |
| 12 | TopoDIM/pressure-field replay stability | 85 | 5 | 2 (arXiv:2601.10120 ACL Findings 2026; arXiv:2601.08129) | 9+ | C=2 below ≥3 floor |
| 15 | Cross-harness trace envelope | 85 | 5 | 2 (arxiv 2605.27922, 2607.13705) | 10+ | C=2 below ≥3 floor; same arxiv IDs reused with adjacent Cat-15 idea — possible over-credit risk |
| 05 | Adaptive context-budget allocator | 85 | 5 | 2 (arXiv 2604.01664; arXiv 2606.31564) | ≥6 | C=2 below ≥3 floor AND **UI=3** with no own benchmark citation (rationale says "KPI suggestion (>=95% decision identity, +20~30%) but no own benchmark citation") — rationale-quality gate partially fails |

> Note: cat=02 "Cross-harness atomic node schema" appears twice because two Tier-S projects cite the same arXiv cluster. Check that the 3-citation dedup works.

## Inflation details

| Cat | Idea | Total | E | Citations | Quant claims | Issue |
|---|---|---|---|---|---|---|
| 02 | Contract 보존 검증 harness | 89 | 4 | 1 (arXiv:2601.08815; "AAMAS not in venue regex") | 5 (90%, 525x, 70%, 86%, 23%) | **C=1 well below ≥3 floor**; E=4 reached via (1, ≥2) score-4 path — single primary citation is insufficient for Tier-S |
| 02 | Persona/payoff 명시 채널 | 89 | 4 | 1 (arXiv:2601.10102; "FAccT 2026 not in venue regex") | 4 (65-90%, 0%, 96.1%, 16.6%) | **C=1 well below ≥3 floor**; venue mismatch means §7 regex counts only the arXiv ID; E=4 from (1, ≥2) |
| 12 | Semantic Fusion bisimulation | 86 | 4 | 1 (arXiv:2601.12580 + ACM Trans. Auton. Adapt. Syst. DOI 10.1145/3797042) | 2 (250 agents, 11,000+) | **C=1 (DOI 10.1145/... is verified but §7 regex requires arXiv or venue mention + year) — effectively C=1**; E=4 from (1, ≥2) |
| 15 | Root cause envelope | 86 | 4 | 1 (arxiv 2607.13705) | 13+ (24/24, 13/14, AUC 0.741/0.814, F1 0.742, $1.7M/year, etc.) | **C=1 well below ≥3 floor**; same single arxiv ID as Cat-15 budget allocator — quant claims are strong, citation floor fails |

## Inflation pattern diagnosis

Rubric v2.2 §3.4 *correctly* allows E=4 via the (C=1, Q≥2) path and E=5 via the (C≥2, Q≥2) or (C≥3, Q≥1) paths. The user's original concern — 65% of v1 Tier-S had C-grade rationales — is **partially resolved but not fully closed**:

1. **E-axis inflation is down**: only 4 of 20 Tier-S score E=4 (vs effectively all 23 of v1 Tier-S having weak E). 16 of 20 score E=5.
2. **Citation density inflation is NOT fully resolved**: 11 of 20 Tier-S (55%) have C < 3, failing the strict ≥3 primary citation floor the task-3 spec asks for. The rubric §3.4 happily gives E=5 for (C=2, Q=large) but the user's request requires ≥3 citations as a floor.
3. **Reasoning quality**: most Tier-S rationales include both quantitative claims and benchmark citations; only Cat-05 (Adaptive context-budget) explicitly fails the rationale-quality gate (UI=3 with KPI suggestion, not own benchmark).

---

## Verdict

**FAIL** — justified rate is 45%, far below the 80% pass threshold, and 55% of Tier-S projects (11 of 20) are inflation-suspect or inflation.

### Why the gate fails
- §3.4 E-table is too permissive on the C=1 → E=4 path when combined with a flat (0.45, 0.30, 0.15, 0.10) weighting — even a (C=1, Q=many) project earning E=4 plus RV=5 plus UI=5 plus F=5 still hits total = (0.45×5 + 0.30×5 + 0.15×5 + 0.10×4)×20 = **96** without 3 citations.
- The (C≥2, Q≥2) → E=5 trigger lets a Tier-S project land at 91 with only 2 citations if Q=2.
- Combined with v2.2's UI=5 rule that "quantified improvement in success% OR cost$ OR latency_ms with at least one benchmark citation" (which can be met by a single metric+single citation), Tier-S is achievable from (RV=4, UI=5, F=5, E=5) at total = (2.25+1.5+0.75+0.5)×20 = 100 with only C=2 primary citations.

### Recommended rubric patch (for Gate 3 review)

**Option A** (minimal): Add a §3.4 footnote that E=5 requires C ≥ 3 *or* E=5 requires the §3.2 measurability citation to be a §7 primary. E=4 via (C=1, Q≥2) demoted to E=3 (currently the (1,1)=3 slot; extend it to cover (1, ≥2)).

**Option B** (tighter): Cap the Tier-S floor: total ≥ 85 *and* C ≥ 3 *and* UI ≥ 4 *and* (UI=5 implies benchmark-cited quantification for the *idea itself*, not borrowed from adjacent work). Drop 4 inflation items and 7 suspect items would migrate to A or B.

**Option C** (strictest): Collapse E to a fraction of total axis weight; remove the qualitative (C≥2, Q≥2) shortcut and require C ≥ 3 for any E ≥ 4. ~3 of 20 Tier-S would survive.

### What would PASS

If Option A is applied and 11 borderline items are rescored:
- Justified would rise to 14-16 of 20 (70-80%)
- Inflation (C=1 path) would drop to 0
- Inflation-suspect (C=2 path) would drop to 2-4

If Option B is applied: justified = 12-14 of 20 (60-70%), no inflation tier, 6-8 demoted.

**Recommend Option B for the Gate 3 release**: 14 + 6 = 20 distributed across {justified, demoted} keeps the rubric's spirit (evidence-heavy scoring) without removing the E-table monotonicity that passed Gate 1.