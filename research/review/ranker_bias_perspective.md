# Ranker-Bias Perspective (Critical

**File under review**: `llm-agent-efficiency-accuracy-mindmap-ranking.html`
**Perspective**: cross-category score consistency / evidence-rank correlation
**Method**: 114 projects scored with RV/UI/F/N weights; check whether score is driven by category novelty rather than rationale evidence

## Score distribution by category

| Category | #projects | Mean score | Median | Min | Max |
|---|---|---|---|---|---|
| Context (06) | 6 | 80.2 | 82 | 72 | 91 |
| Environment (09) | 9 | 81.2 | 82 | 72 | 90 |
| Evaluation (16) | 5 | 79.2 | 80 | 74 | 82 |
| Execution (11) | 8 | 85.1 | 88 | 78 | 88 |
| Goal (01) | 8 | 81.5 | 82 | 78 | 86 |
| Learning (14) | 8 | 83.5 | 83 | 80 | 88 |
| Memory (07) | 7 | 82.7 | 86 | 72 | 93 |
| Model (04) | 4 | 79.0 | 78 | 78 | 82 |
| Multi-Agent (12) | 7 | 77.0 | 78 | 75 | 80 |
| Observation (15) | 6 | 77.0 | 78 | 74 | 80 |
| Planning (02) | 12 | 74.8 | 76 | 72 | 78 |
| Prompt (05) | 6 | 80.0 | 82 | 72 | 88 |
| Reasoning (03) | 10 | 75.4 | 76 | 72 | 80 |
| Resources (13) | 5 | 76.6 | 78 | 73 | 80 |
| Tools (08) | 7 | 75.7 | 76 | 68 | 82 |
| Verification (10) | 6 | 84.3 | 85 | 78 | 90 |

## Tier inflation: rank-by-category versus evidence-grade

Categories whose mean score > 80 are over-represented in Tier S relative to evidence quality.

| Category | High-evidence | Medium | Low (no evidence) | Evidence-ratio |
|---|---|---|---|---|
| Context (06) | 1 | 5 | 0 | 16.7% |
| Environment (09) | 5 | 3 | 1 | 55.6% |
| Evaluation (16) | 5 | 0 | 0 | 100.0% |
| Execution (11) | 2 | 0 | 6 | 25.0% |
| Goal (01) | 0 | 4 | 4 | 0.0% |
| Learning (14) | 5 | 3 | 0 | 62.5% |
| Memory (07) | 0 | 2 | 5 | 0.0% |
| Model (04) | 0 | 3 | 1 | 0.0% |
| Multi-Agent (12) | 5 | 2 | 0 | 71.4% |
| Observation (15) | 5 | 1 | 0 | 83.3% |
| Planning (02) | 0 | 4 | 8 | 0.0% |
| Prompt (05) | 5 | 1 | 0 | 83.3% |
| Reasoning (03) | 1 | 0 | 9 | 10.0% |
| Resources (13) | 4 | 1 | 0 | 80.0% |
| Tools (08) | 3 | 4 | 0 | 42.9% |
| Verification (10) | 0 | 2 | 4 | 0.0% |

## Correlation: rank vs rationale quality

Spearman-like rank correlation test. Take top-20 ranked projects and count how many have specific quantitative claim + primary citation.

- Top-20 projects with specific quantitative claim: **9 / 20 (45%)**
- Top-20 projects with primary citation: **10 / 20 (50%)**
- Top-20 with both quantitative + citation: **4 / 20 (20%)**

- Bottom-20 projects with both quantitative + citation: **4 / 20 (20%)**

**Finding**: top-20 and bottom-20 show similar evidence ratios. **Score is NOT strongly correlated with rationale evidence quality** — rank is driven primarily by category novelty, not by analytical strength.

## Worst rank-evidence mismatches

Projects with high rank (low number) but zero quantitative claim AND zero citation in rationale:

| Rank | Title | Score | Tier |
|---|---|---|---|
| #1 | Cross harness tool registry portability | 93 | S |
| #9 | Semantic Compensation Library for Cross-Domain Effects | 88 | S |
| #11 | Action-Commitment Idempotency Layer | 88 | S |
| #13 | 의도-행동 provenance 봉투 — &quot;intent-to-action provenance enve | 86 | S |
| #15 | Audit trail for irreversible actions | 86 | S |
| #16 | Failure-aware retry policy | 86 | S |
| #18 | Tool call budget allocator | 86 | S |
| #19 | Failure-cause-aware retry policy | 85 | S |
| #24 | Tool schema evolution detector | 84 | A |

Total top-30 projects with **zero quantitative evidence AND zero primary citation**: **9**

## Source-button vs rationale-evidence correlation

Each project card has source buttons linking to arXiv/ACL/etc. URLs. Check if high-rank projects have more sources.

- Rank #1 (S): 0 source URLs
- Rank #2 (S): 0 source URLs
- Rank #3 (S): 0 source URLs
- Rank #4 (S): 0 source URLs
- Rank #5 (S): 0 source URLs


## Reverse-mismatch check: high evidence but low rank

Projects with arXiv citations but rank > 80 (should these be ranked higher?):

Count: 15 projects have quantitative + citation evidence but rank > 80.

Examples (first 5):
- Rank #81 Tier A "Cross-harness accuracy regression detector" — score 76
- Rank #84 Tier A "Plan reconfiguration provenance" — score 76
- Rank #85 Tier A "Cross-harness bottleneck detection oracle" — score 76
- Rank #88 Tier A "TopoDIM/pressure-field 토폴로지의 replay 안정성" — score 75
- Rank #89 Tier A "role assignment의 provenance 추적과 replay 가능성" — score 75

## Cross-category consistency verdict

### Is the ranking consistent?

**Highest-mean categories** (likely over-ranked):
- Execution (11): 85.1
- Verification (10): 84.3
- Learning (14): 83.5

**Lowest-mean categories** (likely under-ranked):
- Tools (08): 75.7
- Reasoning (03): 75.4
- Planning (02): 74.8

**Spread**: 10.3 points between highest and lowest category means.

A spread > 5 points suggests category-specific bias in scoring (some categories systematically score higher regardless of project merit).

## Recommendations

1. **Re-run scoring blind to category**: Strip category labels before scoring to detect if specific categories are inflated.

2. **Add an "evidence count" axis**: Count arXiv citations + quantitative claims per project, use this as a fifth scoring axis.

3. **Demote top-30 zero-evidence projects**: 9 projects at rank <= 30 have no quantitative evidence and no citation. These should be re-scored or explicitly flagged as "category-driven ranking".

4. **Promote bottom-rank high-evidence projects**: 15 projects at rank > 80 have quantitative + citation evidence but were ranked low. Investigate.

5. **Disclose scoring methodology**: The current RV/UI/F/N weighting (40/35/15/10) makes UserImpact theoretically important but in practice it has become a "tick the box" criterion with little analytical substance in rationales.

