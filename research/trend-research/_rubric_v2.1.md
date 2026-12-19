# Rubric v2.1 — Evidence-Weighted Scoring for LLM Agent Efficiency/Accuracy Research Projects

**Date**: 2026-09-03
**Version**: 2.1 (revised after Gate 1 critic feedback)
**Replaces**: v1 (RV/UI/F/N = 40/35/15/10) and v2.0 (RV/UI/F/N/E = 40/35/15/5/5)

---

## 1. Changes from v2.0 to v2.1

3 Gate 1 critics found the following issues — all addressed:

| Issue | Source critic | Fix in v2.1 |
|---|---|---|
| "Academic novelty" misrouted to N (5%) | coverage critic | Added academic novelty as sub-criterion inside RV §3.1 |
| Doc-only reference penalty missing | coverage critic | Added penalty in §4 (E ≤ 1) |
| E 5% too low to be structural gate | novelty-weight critic | E 5% → **10%**; N 5% → **0%** (dropped) |
| AND/OR cliffs in Evidence Count | evidence-threshold critic | Citation-only path added (2+ citations → E=4) |
| No regex for "quantitative claim" | evidence-threshold critic | Explicit detection patterns in §6 |

---

## 2. Rubric v2.1 definition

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

### 3.4 Evidence Count (E) — 10% (REVISED)

| Score | Criteria |
|---|---|
| **5** | 3+ primary citations AND 2+ quantitative claims |
| **4** | 2+ citations OR 2 quantitative claims (citation-only path now reachable) |
| **3** | 1+ citation AND 1 quantitative claim |
| **2** | 1 citation only OR 1 quantitative claim only |
| **1** | Tool names mentioned, no citations or claims |
| **0** | Technology primer (e.g., "MCP란?") |

**Monotonicity check** (addressing evidence-threshold cliff criticism):
- (0,0)=0 → (0,1)=2 → (1,0)=2 → (0,2)=4 → (2,0)=4 → (1,1)=3 → (1,2)=4 → (2,1)=4 → (2,2)=5 → (3+,2+)=5

---

## 4. Anti-patterns (automatic penalty)

| Pattern | Penalty |
|---|---|
| Technology primer ("MCP란?", "Func Calling이란?") | E = 0 |
| Doc-only reference ("LangMem 오피셜 문서" without analytical claim) | E ≤ 1 |
| Self-referential ("본 프로젝트 README의 ... 기준과 정렬") | E = 0 |
| Boilerplate repetition ("DSPy/MIPROv2·LangGraph·OpenAI Agents SDK는 partial 수준만 제공, 완전한 표준 부재") | E = 0, **RV cap = 3** |
| OSS_EXISTS unverified ("OSS 부재" without audit evidence) | RV cap = 3 |
| Concrete claim without citation (e.g., "improves performance 50%" without source) | UI cap = 3 |

---

## 5. Migration from v1 to v2.1

### Re-scoring rules for the 114 existing projects

1. **RV**: Re-evaluate based on OSS audit result from Phase 2 librarian evidence + academic novelty (was Novelty in v1, scale 1-5 maintained)
2. **UI**: Re-evaluate based on measured metrics — if not measurable, cap at 2
3. **F**: Re-evaluate based on harness availability evidence
4. **E**: New axis — compute from rationale text using §6 regex patterns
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

---

## 8. User-acceptance criteria (Gate 1 v2.1)

The rubric passes Gate 1 if all 3 critics re-report PASS:

1. **Coverage critic**: All 4 RV sub-criteria (OSS/repro/measurability/novelty) plus 3 UI sub-criteria (success/cost/safety) mapped to axes
2. **Novelty-weight critic**: E 10% + N dropped actually reduces inflation; dry-run shows 5+ Tier-S drops
3. **Evidence-threshold critic**: Monotonic scoring table (no cliffs); explicit regex for quantitative claims

---

## 9. Authority

This rubric supersedes v1 and v2.0 effective immediately. All new scoring must use v2.1.

Re-evaluation of existing 114 projects happens in Phase 3 after Phase 2 librarian completes.
