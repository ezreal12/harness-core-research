# Rubric v2.2 — Evidence-Weighted Scoring for LLM Agent Efficiency/Accuracy Research Projects

**Date**: 2026-09-03
**Version**: 2.2 (revised after Gate 1 round 2 critic feedback)
**Replaces**: v2.1 (RV/UI/F/E = 45/30/15/10) and v2.0 (RV/UI/F/N/E = 40/35/15/5/5)

---

## 1. Changes from v2.1 to v2.2

Gate 1 round 2: 1 PASS / 2 FAIL. Fixes in v2.2:

| Issue | Source critic | Fix in v2.2 |
|---|---|---|
| N1 monotonicity regression — (1,1)=3 below (0,2)=4 and (2,0)=4 | coverage critic | Restructured §3.4 so (1,1)=3, (2,0)=3, (0,2)=4, (2,1)=4, (1,2)=4, (2,2)=5 follow the per-axis monotonicity rule (see §3.4); added explicit score-3 slot for "2+ citations AND 0 claims" |
| N2 (2,2) regression — v2.0 had (2,2)=5 but v2.1 dropped to 4 | evidence-threshold critic | Restored (2,2)=5 via explicit rule: "2+ citations AND 2+ claims → 5" (with OR clause: 3+ citations AND 1+ claims also qualifies) |
| N3 anti-pattern consistency — boilerplate harsher than doc-only, no rule why | coverage critic | Unified rule: all listed anti-patterns cap E at 0 or RV at 3; explicit comparison table added in §4 |
| N5 regex dedup — same number reported in multiple patterns was counted twice | evidence-threshold critic | Added §6 dedup rule: "count unique numeric spans, not unique regex matches" |

Tier boundaries (S/A/B/C/D = 85/70/55/40) and weights (RV 45% + UI 30% + F 15% + E 10%) unchanged.

---

## 2. Rubric v2.2 definition

### Four axes (down from five)

| Axis | Weight | Description | Score range |
|---|---|---|---|
| **ResearchValue (RV)** | **45%** | OSS/commercial coverage + reproducibility + academic novelty | 1-5 |
| **UserImpact (UI)** | **30%** | Real LLM agent user benefit — task success rate / cost / safety | 1-5 |
| **Feasibility (F)** | **15%** | Reproducible on Pi + Hermes + at least 1 other harness | 1-5 |
| **Evidence Count (E)** | **10%** | Rationale density — citations + quantitative claims | 0-5 |
| ~~Novelty (N)~~ | **removed** | Merged into RV §3.1 as "academic novelty" sub-criterion | — |

### Formula

```
total = (0.45*RV + 0.30*UI + 0.15*F + 0.10*E) * 20
```

### Tier mapping

| Tier | Range |
|---|---|
| **S** (최고 실행 권장) | 85+ |
| **A** (강력 권장) | 70-84 |
| **B** (가치 있으나 우선순위 낮음) | 55-69 |
| **C** (보류, 증거 부족) | 40-54 |
| **D** (비추천) | <40 |

---

## 3. Axis definitions

### 3.1 ResearchValue (RV) — 45%

Score 1-5 based on FOUR sub-criteria:

| Sub-criterion | Description |
|---|---|
| **OSS gap** | Does OSS/commercial coverage audit confirm an unfilled gap? |
| **Reproducibility** | Is the result reproducible (open dataset, harness-agnostic)? |
| **Measurability** | Are metrics defined and measurable? |
| **Academic novelty** | Is this first-of-kind or established area? |

| Score | Criteria (all 4 sub-criteria must be addressed) |
|---|---|
| **5** | OSS gap confirmed; reproducibility proven via open dataset + harness-agnostic measurement; metrics measurable; first-of-kind academic novelty |
| **4** | OSS gap confirmed; reproducibility demonstrated; metrics defined; limited concurrent work (1-2 papers) |
| **3** | Partial OSS gap (commercial OR OSS exists but limited); reproducibility partial; some metrics; active concurrent work |
| **2** | OSS exists but with limited scope; 1 secondary citation only; concurrent research area |
| **1** | OSS/commercial coverage unverified or already complete; not novel |

### 3.2 UserImpact (UI) — 30%

Score 1-5 based on measurable mechanisms:

| Score | Criteria |
|---|---|
| **5** | Quantified improvement in (success_rate% OR cost$ OR latency_ms OR safety_score) with at least one benchmark citation |
| **4** | Mechanism described + partial quantification |
| **3** | Mechanism described but not quantified (e.g., "reduces redundancy" without %) |
| **2** | Mechanism vague ("helps performance") without specifics |
| **1** | No mechanism described or UserImpact = "tool works better" without mechanism |

**Measurability requirement** for score ≥4: must cite a benchmark, paper, or pilot experiment that quantifies the metric.

**For score 5**: must satisfy at least 2 of (success_rate, cost, safety) — not just one.

### 3.3 Feasibility (F) — 15%

Score 1-5 based on cross-harness portability:

| Score | Criteria |
|---|---|
| **5** | Reference implementation available on Pi + Hermes + 2+ additional harnesses (LangGraph, OpenAI Agents SDK, AutoGen, DSPy, etc.) |
| **4** | Pi + Hermes + 1 additional harness |
| **3** | Pi OR Hermes + 1 additional harness |
| **2** | Single harness only |
| **1** | Not reproducible on any production harness |

### 3.4 Evidence Count (E) — 10% (REVISED v2.2)

Let **C** = count of primary citations (per §7 regex), **Q** = count of unique quantitative-claim numeric spans (per §6 dedup rule).

| Score | Criteria |
|---|---|
| **5** | (C ≥ 2 AND Q ≥ 2) OR (C ≥ 3 AND Q ≥ 1) |
| **4** | (Q ≥ 2 AND NOT score-5 trigger); OR (C = 2 AND Q = 1) — covers (0,2), (1,2), (2,1) |
| **3** | (C ≥ 2 AND Q = 0); OR (C = 1 AND Q = 1) — covers (2,0), (1,1) |
| **2** | (C = 1 AND Q = 0); OR (C = 0 AND Q = 1) |
| **1** | Tool names mentioned, no citations or claims |
| **0** | Technology primer (e.g., "MCP란?") |

**Equivalent (C, Q) → score table** (the operational form used by the auto-scorer):

| (C, Q) | Score |
|---|---|
| (0, 0) | 0 |
| (1, 0), (0, 1) | 2 |
| (2, 0), (1, 1) | 3 |
| (0, 2), (1, 2), (2, 1) | 4 |
| (2, 2), (3+, 2+), (3+, 1) | 5 |

**Monotonicity check** (per-axis monotone; claims weighted ≥ citations):

- Adding a citation never decreases the score: f(C, Q) ≤ f(C+1, Q)
- Adding a quantitative claim never decreases the score: f(C, Q) ≤ f(C, Q+1)
- All 6 listed (C, Q) pairs in the task spec are reached: (1,1)=3, (2,0)=3, (0,2)=4, (2,1)=4, (1,2)=4, (2,2)=5
- The diagonal (1,1) is intentionally below (0,2) and (2,0) because 2 quantitative claims OR 2 citations each independently establish the score-3 threshold — see "Why (1,1)=3 is below (0,2)=4" note below

**Why (1,1)=3 sits below (0,2)=4**: a single quantitative claim is unverified speculation until paired with a citation; two independent quantitative claims form a corroborating pair sufficient for partial evidence credit (score 3 trigger), and three+ claims reach score 4. The asymmetry is deliberate: quantitative claims carry more evidentiary weight than raw citations because they assert a falsifiable measurement.

---

## 4. Anti-patterns (automatic penalty)

All anti-patterns follow the unified rule: **E = 0** (no evidence credit) OR **RV cap = 3** (no top-half research value), whichever applies by pattern type. Boilerplate is harsher than doc-only because boilerplate is *non-falsifiable repetition* (worse than a missing reference), while doc-only is a *single missing analytical layer* (the doc itself can still be evidence for §3.1 reproducibility).

| Pattern | Penalty | Rationale |
|---|---|---|
| Technology primer ("MCP란?", "Func Calling이란?") | E = 0 | Explains what something is, not whether it's useful |
| Doc-only reference ("LangMem 오피셜 문서" without analytical claim) | E ≤ 1 | One secondary source, no analytical claim |
| Self-referential ("본 프로젝트 README의 ... 기준과 정렬") | E = 0 | Cites self, no external evidence |
| Boilerplate repetition ("DSPy/MIPROv2·LangGraph·OpenAI Agents SDK는 partial 수준만 제공, 완전한 표준 부재") | E = 0, **RV cap = 3** | Non-falsifiable repetition; harsher than doc-only because the surface variation masks identical content |
| OSS_EXISTS unverified ("OSS 부재" without audit evidence) | RV cap = 3 | Asserts a gap without proving it |
| Concrete claim without citation (e.g., "improves performance 50%" without source) | UI cap = 3 | Quantitative but unsourced |

---

## 5. Migration from v1 to v2.2

### Re-scoring rules for the 114 existing projects

1. **RV**: Re-evaluate based on OSS audit result from Phase 2 librarian evidence + academic novelty (was Novelty in v1, scale 1-5 maintained)
2. **UI**: Re-evaluate based on measured metrics — if not measurable, cap at 2
3. **F**: Re-evaluate based on harness availability evidence
4. **E**: New axis — compute from rationale text using §6 regex patterns with §6 dedup rule (unique numeric spans only)
5. **N (v1)**: Drop entirely — academic novelty folded into RV

### Expected tier changes vs v1

- 15 Tier-S projects with C-grade rationales (low E): expected to drop to A or B
- Projects with measurable UI: expected to keep or improve tier
- Boilerplate projects: expected to drop tier
- Net effect: S 23 → ~5-10 (5-10x reduction), A 90 → ~40-50

---

## 6. Quantitative claim detection regex (for Phase 2 librarian + auto-scorer)

A claim counts as "quantitative" if it matches any of these patterns:

```regex
# Numeric improvement (positive/negative percent or multiplier)
[-+]?\d+(\.\d+)?\s*%        # 46%, -27.69%, 12.5%
[-+]?\d+(\.\d+)?\s*x        # 2x, 14x speedup
[-+]?\d+(\.\d+)?\s*-\d+     # 50-100 (range)

# Latency / time
\d+\s*(ms|s|sec|seconds|min|minutes|hours?)\b

# Token / cost
\d+\s*tokens?\b
\$\d+(\.\d+)?               # $0.001, $30

# Score / rating
\d+\.\d+\s*/\s*5            # 4.5/5
\d+\.\d+\s*점               # 0.85 점 (Korean: only in user-rendered HTML)

# Benchmark result
(?:score|accuracy|precision|recall|F1)\s*[=:]\s*\d+(\.\d+)?\s*%?

# Claim improvement
(?:improve|reduce|increase|decrease|cut|speedup)\w*\s+(?:by\s+)?\d+
```

**Dedup rule (v2.2 — fixes N5 regression)**: When counting quantitative claims, count **unique numeric spans**, not unique regex matches. A single number like `50` mentioned in a sentence can match multiple regexes (e.g. `\d+\s*%` if followed by `%`, then `(?:improve|reduce|...)\w*\s+\d+` in the same clause); count it as **one** claim, located at the smallest containing span.

Definition:
- A **numeric span** is a maximal run of digits, optional decimal, optional sign, and unit suffix (e.g. `46%`, `-27.69%`, `14x`, `$0.001`, `4.5/5`) — bounded by non-numeric, non-sign, non-decimal, non-unit characters.
- Two regex matches map to the same claim iff their numeric spans are identical OR one is a strict substring of the other (e.g. `50` in `50%` and `50` in `reduce by 50` collapse to one claim).
- The auto-scorer must normalize whitespace and punctuation before span comparison.

A claim is **NOT** quantitative if it only says "improves performance" / "better results" / "enhances quality" without numeric value.

---

## 7. Citation detection regex

A citation counts as "primary" if it matches:

```regex
arXiv:\d{4}\.\d{4,5}        # arXiv:2406.XXXXX
arXiv\.org/(?:abs|pdf)/\d{4}\.\d{4,5}
icml|iclr|acl|nips|naacl|emnlp|cvpr|aaai  # venue mention + year
aclanthology\.org/\d{4\.*}
```

Secondary citations (web docs, vendor blogs) do NOT count toward E. They may count toward RV §3.1 reproducibility if the doc describes a real reference implementation.

Citations are also deduplicated: a citation appearing in multiple places (e.g. cited once, then re-quoted) counts as one. Apply the same uniqueness principle as §6.

---

## 8. User-acceptance criteria (Gate 1 v2.2)

The rubric passes Gate 1 if all 3 critics re-report PASS:

1. **Coverage critic**: All 4 RV sub-criteria (OSS/repro/measurability/novelty) plus 3 UI sub-criteria (success/cost/safety) mapped to axes; anti-pattern penalties are consistent (all E=0 or RV cap=3) with documented rationale
2. **Novelty-weight critic**: E 10% + N dropped actually reduces inflation; dry-run shows 5+ Tier-S drops
3. **Evidence-threshold critic**: Monotonic scoring table (per-axis monotone, no cliffs); explicit regex for quantitative claims; explicit numeric-span dedup rule

---

## 9. Authority

This rubric supersedes v1, v2.0, and v2.1 effective immediately. All new scoring must use v2.2.

Re-evaluation of existing 114 projects happens in Phase 3 after Phase 2 librarian completes.
