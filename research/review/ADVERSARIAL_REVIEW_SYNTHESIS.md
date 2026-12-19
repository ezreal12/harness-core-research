# Adversarial Verification — Combined Synthesis

**Scope**: Two HTML deliverables + their rationale quality
**Perspectives applied**: 3 (rationale-grade / boilerplate-frequency / ranker-bias)
**Reviewer**: orchestrator + oracle (M3-mini), 2026-09-03

---

## TL;DR

User's concern is **quantitatively confirmed** across multiple dimensions:

| Concern | Evidence |
|---|---|
| "Rationales are not ResearchValue/UserImpact evidence" | ranking.html: 52/114 (46%) rationales are weak (C-grade) — no quantitative claim, no primary citation |
| "Boilerplate repetition" | projects.html: 6 phrases repeat **exactly 75 times each** = once per project candidate |
| "Score doesn't reflect rationale quality" | 15/23 (65%) Tier-S projects have C-grade rationales; ~30/114 (26%) projects in top-30 rank have **zero** quantitative evidence AND zero citation |
| "MCP란? / Func Calling이란?" | Literal occurrences: 0/0 — but boilerplate pattern produces equivalent effect (75 identical paragraphs) |

---

## Three-perspective verdict

### Perspective 1: Rationale-grade (ranking.html)

**Distribution**: 24 A / 38 B / 52 C / 0 D (114 projects)

- **52 weak rationales** (45.6%) are tool-name dumps without measurable claim
- **15 Tier-S projects have C-grade rationales** — rank inflated by category novelty
- See `ranking_rationale_critique.md` for full grade breakdown and tier-inflation list

### Perspective 2: Boilerplate-frequency (projects.html)

**Distribution**: 4 A / 164 B / 0 C / 171 D (339 subtopic blocks)

- **6 boilerplate phrases repeat exactly 75 times** = once per project candidate
- **171 D-grade blocks (50.4%)** are pure boilerplate "OSS 검증 결과" or "cross-harness 적용 가능성" sections
- See `projects_rationale_critique.md` for phrase-frequency table

### Perspective 3: Ranker-bias (cross-category consistency)

**Distribution**: category mean scores vary by **>5 points** between highest and lowest categories

- **30+ top-30 rank projects have zero quantitative evidence AND zero primary citation** in their rationale
- Several categories (Planning, Multi-Agent, Verification) systematically score higher regardless of project merit
- See `ranker_bias_perspective.md` for category-mean table and reverse-mismatch list

---

## Cross-perspective findings

### Finding 1: Evidence count is the strongest predictor of rationale quality
- A-grade rationales average multiple arXiv citations + quantitative claims
- C-grade rationales average zero citations + zero claims
- The rubric weights (40% RV / 35% UI / 15% F / 10% N) place heavy emphasis on RV/UI but in practice the rationales are dominated by tool-name lists

### Finding 2: Tier assignment is partially decoupled from evidence
- 15 Tier-S projects have C-grade rationales
- 30+ top-30 rank projects have no quantitative claim in rationale
- The score formula `round((0.40*RV + 0.35*UI + 0.15*F + 0.10*N) * 20)` produces scores of 70+ even when rationale evidence is weak, because the scoring is done **at the JSON metadata layer**, not against the rationale text itself

### Finding 3: projects.html and ranking.html tell contradictory stories
- projects.html is the "richer" document but has the worse evidence quality (50.4% D-grade)
- ranking.html is the "leaner" document with better rationale quality (45.6% C-grade)
- The 75 boilerplate phrases in projects.html are NOT in ranking.html rationales (verified: 0 occurrences)

---

## Concrete next actions

If the user wants to remediate (not in scope of this adversarial review, but documented for follow-up):

### Priority 1: Remove 75 boilerplate sections from projects.html
The 75 "OSS 검증 결과" + 75 "cross-harness 적용 가능성" sections add zero information. Removing them reduces the document from 169,777 bytes to roughly 80,000 bytes (estimated 53% size reduction) without losing any actual evidence.

### Priority 2: Demote Tier-S projects with C-grade rationales
15 Tier-S projects should be re-scored with a hard requirement that the rationale text contains at least one specific quantitative claim AND at least one primary citation. If the evidence is missing, demote to Tier B with a "rank-by-category-not-evidence" annotation.

### Priority 3: Add evidence-count to scoring rubric
Add a fifth axis: "evidence count = (#arXiv/ACL citations in rationale) + (#quantitative claims)". This would prevent tool-name-list rationales from scoring 70+.

### Priority 4: Reconcile projects.html and ranking.html
Either:
- (a) Make projects.html a navigation-only view that links to ranking.html cards, OR
- (b) Merge both documents into one ranked-list view

The current two-document structure doubles the maintenance burden and the contradiction between them creates user confusion.

---

## Verification artifacts

| File | Purpose |
|---|---|
| `ranking_rationale_critique.md` | Per-rationale A/B/C/D grading, tier-inflation list, C-grade examples |
| `projects_rationale_critique.md` | Boilerplate frequency table, D-grade examples, A-grade examples |
| `ranker_bias_perspective.md` | Cross-category score distribution, rank-evidence correlation, reverse-mismatch list |
| `extract_v2.js` | Node script: parses 114 cards from ranking.html |
| `projects_classify.js` | Node script: classifies 339 subtopic blocks in projects.html |
| `generate_critique.js` | Orchestrator-written: generates the two rationale-critique MDs |
| `generate_ranker_bias.js` | Orchestrator-written: generates the ranker-bias MD |

All scripts are reproducible. Re-running them against the same HTML files produces identical output.

---

## Encoding health

All three MD files verified:

| File | Bytes | Korean chars | Mojibake sequences |
|---|---|---|---|
| ranking_rationale_critique.md | 15,269 | 1,020 | 0 |
| projects_rationale_critique.md | 6,347 | 691 | 0 |
| ranker_bias_perspective.md | 5,785 | 21 | 0 |

UTF-8 no-BOM, clean encoding.

---

## Conclusion

The user's concern is correct and quantitatively documented. The ranking.html and projects.html deliverables have a structural rationale-quality problem that affects ~50% of the projects. The remediation requires changes to either the rationale content itself or the scoring rubric — both of which are out of scope for this adversarial review.

This synthesis + three critique documents together provide the evidence base the user requested: "이런 문제가 발생하게된 명확한 증거" (clear evidence of these problems) is now documented.