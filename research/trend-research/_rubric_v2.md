# Rubric v2 — Evidence-Weighted Scoring for LLM Agent Efficiency/Accuracy Research Projects

**Date**: 2026-09-03
**Version**: 2.0
**Replaces**: v1 (RV/UI/F/N = 40/35/15/10)

---

## 1. Motivation

v1 rubric produced 114 projects with the following distribution:
- Tier S (85+): 23 projects
- Tier A (70-84): 90 projects
- Tier B (55-69): 1 project

**Critical issue**: 15/23 (65%) Tier-S projects had C-grade rationales (no quantitative claim, no primary citation). The Novelty axis (10%) inflated categories that "looked exciting" without evidence of impact.

User's explicit standard (verbatim):
- ResearchValue: "OSS/commercial products already covered? Reproducibility, measurability, academic novelty"
- UserImpact: "Improvement in actual LLM agent user task success rate / cost / safety"

v2 increases evidence-based measurement and reduces category-driven inflation.

---

## 2. Rubric v2 definition

### Five axes

| Axis | Weight | Description | Score range |
|---|---|---|---|
| **ResearchValue (RV)** | **40%** | OSS/commercial coverage audit + reproducibility + academic novelty | 1-5 |
| **UserImpact (UI)** | **35%** | Real LLM agent user benefit — task success rate / cost / safety | 1-5 |
| **Feasibility (F)** | **15%** | Reproducible on Pi + Hermes + at least 1 other harness | 1-5 |
| **Novelty (N)** | **5%** | Concurrent work in 2026 (down from 10%) | 1-5 |
| **Evidence Count (E)** | **5%** | Rationale density (NEW axis) | 0-5 |

### Formula

```
total = (0.40*RV + 0.35*UI + 0.15*F + 0.05*N + 0.05*E) * 20
```

### Tier mapping (unchanged)

| Tier | Range |
|---|---|
| **S** (최고 실행 권장) | 85+ |
| **A** (강력 권장) | 70-84 |
| **B** (가치 있으나 우선순위 낮음) | 55-69 |
| **C** (보류, 증거 부족) | 40-54 |
| **D** (비추천) | <40 |

---

## 3. Axis definitions in detail

### 3.1 ResearchValue (RV) — 40%

Score 1-5 based on:

| Score | Criteria |
|---|---|
| **5** | OSS audit confirms gap; reproducibility proven via open dataset + harness-agnostic measurement; 3+ primary citations (arXiv/ACL/ICLR/NeurIPS) |
| **4** | OSS audit confirms gap; reproducibility demonstrated; 2 primary citations |
| **3** | Partial OSS coverage (commercial OR OSS exists but limited); 1 primary citation or 2+ secondary |
| **2** | OSS exists but with limited scope; 1 secondary citation only |
| **1** | OSS/commercial coverage unverified or already complete |

### 3.2 UserImpact (UI) — 35%

Score 1-5 based on measurable mechanisms:

| Score | Criteria |
|---|---|
| **5** | Quantified improvement in (success_rate% OR cost$ OR latency_ms OR safety_score) with at least one benchmark citation |
| **4** | Mechanism described + partial quantification |
| **3** | Mechanism described but not quantified (e.g., "reduces redundancy" without %) |
| **2** | Mechanism vague ("helps performance") without specifics |
| **1** | No mechanism described or UserImpact = "tool works better" without mechanism |

**Measurability requirement** for score ≥4: must cite a benchmark, paper, or pilot experiment that quantifies the metric.

### 3.3 Feasibility (F) — 15%

Score 1-5 based on cross-harness portability:

| Score | Criteria |
|---|---|
| **5** | Reference implementation available on Pi + Hermes + 2+ additional harnesses (LangGraph, OpenAI Agents SDK, AutoGen, DSPy, etc.) |
| **4** | Pi + Hermes + 1 additional harness |
| **3** | Pi OR Hermes + 1 additional harness |
| **2** | Single harness only |
| **1** | Not reproducible on any production harness |

### 3.4 Novelty (N) — 5%

Score 1-5 based on concurrent research activity:

| Score | Criteria |
|---|---|
| **5** | No concurrent work; first-of-kind |
| **4** | Limited concurrent work (1-2 papers in same direction) |
| **3** | Active concurrent work but different angle |
| **2** | Established active research area |
| **1** | Saturated research area (5+ papers) |

### 3.5 Evidence Count (E) — 5% (NEW)

Score 0-5 based on rationale density:

| Score | Criteria |
|---|---|
| **5** | 3+ arXiv/ACL/ICLR/NeurIPS citations AND 2+ quantitative claims in rationale |
| **4** | 2+ citations AND 1+ quantitative claim |
| **3** | 1+ citation OR 2+ quantitative claims |
| **2** | 1 quantitative claim only |
| **1** | Tool names mentioned, no citations or claims |
| **0** | Technology primer (e.g., "MCP란?") |

---

## 4. Anti-patterns (automatic penalty)

The following patterns in rationale text trigger automatic penalty:
- **Boilerplate repetition**: "DSPy/MIPROv2·LangGraph·OpenAI Agents SDK는 partial 수준만 제공" etc. — applied to projects.html only, but if detected in ranking.html, demote by 1 tier
- **Technology primer**: "MCP란?", "Func Calling이란?" — applies E = 0
- **Self-referential**: "본 프로젝트 README의 ... 기준과 정렬" — applies E = 0
- **OSS_EXISTS unverified**: "OSS 부재" without audit evidence — cap RV at 3

---

## 5. Migration from v1 to v2

### Existing 114 projects re-scoring rules

1. **RV**: Re-evaluate based on OSS audit result from Phase 2 librarian evidence
2. **UI**: Re-evaluate based on measured metrics — if not measurable, cap at 2
3. **F**: Re-evaluate based on harness availability evidence
4. **N**: Reduce from v1 score by 50% (since weight changed from 10% to 5%)
5. **E**: New axis, computed from rationale text

### Expected tier changes

- 15 Tier-S projects with C-grade rationales (low E): expected to drop to A or B
- Projects with measurable UI: expected to keep or improve tier
- Projects with boilerplate: expected to drop tier

---

## 6. Evidence collection template (for Phase 2 librarian)

Each librarian subagent must collect for each project:

```json
{
  "idea_idx": 0,
  "evidence": {
    "primary_citations": [
      {
        "type": "arxiv" | "acl" | "iclr" | "neurips",
        "id": "2406.XXXXX",
        "title": "...",
        "authors": "...",
        "year": 2026,
        "url": "..."
      }
    ],
    "oss_audit": {
      "search_terms_used": ["library name", "tool name"],
      "repos_found": [
        {"url": "...", "stars": 1234, "last_commit": "2026-08-XX", "matches_claim": true|false}
      ],
      "oss_exists_verified": true|false,
      "commercial_exists": true|false
    },
    "user_impact_metrics": [
      {
        "metric": "success_rate_improvement" | "cost_reduction" | "latency_reduction" | "safety_improvement",
        "value": "+12%" | "-30% tokens" | "-150ms" | "+0.05 trust score",
        "baseline": "...",
        "source": "..."
      }
    ],
    "novelty_check": {
      "concurrent_papers_2026": 0,
      "first_of_kind": true|false
    },
    "feasibility": {
      "pi_supported": true|false,
      "hermes_supported": true|false,
      "additional_harnesses": ["LangGraph", "OpenAI Agents SDK"],
      "reference_implementation_url": "..."
    }
  },
  "rationale_v2": "Specific evidence-grounded rationale, 200-500 chars",
  "rationale_v2_score": {
    "RV": 4,
    "UI": 5,
    "F": 4,
    "N": 3,
    "E": 4
  }
}
```

---

## 7. User-acceptance criteria (Gate 1)

The rubric passes Gate 1 if:
1. **Coverage**: User's original criteria (RV: OSS/repro/novelty; UI: success/cost/safety) are all present
2. **No inflation**: Dry-run with existing 23 Tier-S projects — at least 5 of those should drop to A tier due to E=0 or low E
3. **Threshold sanity**: Max 3 citation points + max 2 quantitative claim points — neither too lax nor too strict

---

## 8. Authority

This rubric supersedes v1 effective immediately. All new scoring must use v2.

Re-evaluation of existing 114 projects happens in Phase 3 after Phase 2 librarian completes.
