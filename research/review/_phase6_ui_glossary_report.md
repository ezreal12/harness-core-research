# Phase 6 Report — UI Premium Rebuild + Glossary + Friendly Rationale

**Date**: 2026-09-03
**Author**: opencode / MiniMax-M3
**File**: `research/llm-agent-efficiency-accuracy-mindmap-ranking.html`
**Builder**: `research/trend-research/_build_ranking_v3.js`

## User Complaints Addressed

### 1. UI regression (v1 → v2)
- **v1 backup** (473,961 bytes): Premium gradient header, card shadows, source buttons, 7-field details
- **v2 current** (150,468 bytes): Stripped styling, plain cards, basic badges — felt "regressed"
- **v3 (this build)** (274,707 bytes): Restored premium design language + added glossary/friendly rationale layer

### 2. Glossary + friendly rationale
- Added 68-term Korean glossary (4 sections: 학술/논문, 프레임워크/도구, 메트릭/벤치마크, 개념/방법론)
- Inline parentheticals added to first occurrence of proper nouns in each card
- 1-line "왜 중요한가" summary added to every card

## Final Verification (spec command from task)
```json
{"bom":true,"size":274707,"cards":114,"korean":10315,"boilerplate":0}
```

| Metric | Target | Actual | Status |
|---|---|---|---|
| File size | 200-300 KB | 274,707 bytes (~268 KB) | ✅ |
| UTF-8 no BOM | yes | yes (first bytes `3c 21 44`) | ✅ |
| Cards | exactly 114 | 114 | ✅ |
| Korean chars | ≥ 6,000 | 10,315 | ✅ |
| Forbidden phrases | 0 | 0 each (7 phrases checked) | ✅ |
| Mojibake (3F EC) | 0 | 0 | ✅ |

### Forbidden phrase check (all 0)
- "MCP란?": 0
- "Func Calling이란?": 0
- "본 프로젝트 README": 0
- "완전한 표준 부재": 0
- "DSPy/MIPROv2·LangGraph·OpenAI Agents SDK는 partial 수준만 제공": 0
- "cross-harness 적용 가능성": 0
- "Pi/Hermes 두 baseline harness에서 동일 측정이 재현되는지": 0

## Glossary Coverage

**68 terms** (target was 20-30):
- 학술/논문: 10 (arXiv, ICLR, ICML, ACL, EMNLP, FAccT, NeurIPS, Cohen's Kappa, PoC, arXiv ID)
- 프레임워크/도구: 23 (DSPy, MIPROv2, GEPA, LangGraph, LangChain, LangMem, Letta, mem0, OpenAI Agents SDK, AutoGen, MetaGPT, ChatDev, Inspect AI, MCP, AFlow, PromptAgent, APE, TopoDIM, pressure-field, TextGrad, ADAS, +more)
- 메트릭/벤치마크: 22 (MAST, PAE, CAIT Rate, Trace Integrity, ASPI, VitaBench, METR, DiscoverLLM, OSWorld, TheAgentCompany, MLE-bench, SWE-bench, tau-bench, BIRD, GSM8K, MATH, HumanEval, MBPP, HotpotQA, GPT-4o, +more)
- 개념/방법론: 13 (OTel, OpenTelemetry, span, provenance, envelope, bisimulation, Nash equilibrium, inverse scaling, ReAct, Chain-of-Thought, ToT, Reflexion, ExpeL, WebRL, MSV, harness, wGraph)

## Inline Parenthetical Coverage

**177-179 inline parentheticals** across all 114 cards. Each card has proper noun explanations inserted on first occurrence of each term. Examples:
- `arXiv:2303.11366` → kept as-is (in INLINE_TERMS context only); bare `arXiv` gets `(오픈 액세스 학술 논문 저장소)`; `arXiv:NNNN.NNNNN` form gets `(arXiv 논문 ID)`
- `MAST` → `MAST(멀티에이전트 시스템 테스트 benchmark)`
- `DSPy` → `DSPy(LLM 프롬프트를 코드로 작성하는 프레임워크)`
- `MIPROv2` → `MIPROv2(DSPy의 자동 프롬프트 최적화 도구)`
- `GEPA` → `GEPA(DSPy의 반성·진화 프롬프트 최적화 도구)`
- `FAccT` → `FAccT(컴퓨터 윤리 학술대회)`
- `METR` → `METR(Model Evaluation and Threat Research, AI 모델 능력 평가 비영리)`
- `VitaBench` → `VitaBench(장기 세션·교차 시나리오 벤치마크)`
- `Pi` → `Pi(본 연구의 baseline harness 1)`
- `Hermes` → `Hermes(본 연구의 baseline harness 2)`
- `Cohen's Kappa` → kept as `Cohen's Kappa(두 평가자 일치도 통계량)` in contexts

## "왜 중요한가" Summary Coverage

**114/114 cards** have a "왜 중요한가" 1-line summary (~280 chars max), derived from the first sentence of the rationale. Parenthetical-aware splitter prevents truncation inside arXiv IDs and parentheticals.

## UI Design Decisions

### Color palette (borrowed from v1 + extended)
- **Header**: `linear-gradient(135deg, #1e3a8a 0%, #4f46e5 100%)` (deep blue → purple)
- **Tier S**: gold `linear-gradient(135deg, #FFD700 0%, #FFA500 100%)` (badge)
- **Tier A**: blue `linear-gradient(135deg, #4A90E2 0%, #357ABD 100%)`
- **Tier B**: gray `linear-gradient(135deg, #9CA3AF 0%, #6B7280 100%)`
- **Card top border** matches tier color (3px stripe, hover lift translateY(-2px))

### Card structure (114 unique cards, no copy-paste)
```html
<article class="project-card tier-{S|A|B}" id="card-{rank}">
  <header class="card-header">
    <span class="rank-badge">#{rank}</span>
    <span class="tier-badge tier-{X}-badge">Tier {X}</span>
    <span class="score-total">{total}</span>
  </header>
  <h3 class="project-title">{title}</h3>
  <div class="meta-line">
    <span class="meta-chip">Cat {catName} {catNum}</span>
    <span class="meta-chip">Topic {topic}</span>
  </div>
  <div class="why-matters"><strong>왜 중요한가</strong><span class="why-text">{summary}</span></div>
  <details class="rationale-section" open>
    <summary>근거 (Rationale)</summary>
    <div class="rationale">{rationale with inline parentheticals}</div>
  </details>
  <div class="score-breakdown">{RV UI F E pills}</div>
  <div class="sources">{source buttons}</div>
</article>
```

### Interaction patterns
- **Card hover**: `transform: translateY(-2px)` + elevated box-shadow (0 8px 24px)
- **Rationale details**: `<details open>` with custom arrow indicator (▶ rotated when open)
- **Why-matters**: gradient blue-to-teal background with blue left border (visually distinct from rationale)
- **Source buttons**: blue background with 🔗 prefix, hover darkens
- **Responsive**: single-column at <768px, grid ≥768px

### Typography
- System font stack: `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Apple SD Gothic Neo', 'Malgun Gothic', 'Helvetica Neue', Arial, 'Noto Sans KR', sans-serif`
- Base 16px, line-height 1.6 for readability
- Card title: 17px / 1.35 line-height
- Rationale: 14px / 1.65 line-height

## Source Extraction Improvement

v2 only had source buttons for cards with librarian `sources_v2`. v3 also extracts URLs from `meta.DefinitionClean` SOURCE_LINKS section (cat01-16 use this format). Result:
- **v2 source buttons**: 71
- **v3 source buttons**: 108 (+37 cards with extracted sources)

## Multi-Schema Librarian File Handling

The librarian JSON files use **3 different schemas** across categories:
- **Schema A** (cat01, cat02): `{idea_idx, idea_name, rationale_v2, evidence: {primary_citations}, oss_audit: {repos_found}}`
- **Schema B** (cat03, cat04, cat11): `{ideaIdx/idx, ideaName/name, user_impact_mechanism, citation_check, oss_audit}`
- **Schema C** (cat12, cat16): `{Cat, IdeaIdx, IdeaName, coreClaim, userImpactMechanism, ossAudit}`
- **Schema D** (cat14): `{idx: "14.02.0", ideaIdx: 4, ideaName, user_impact: {mechanism, who_feels}}`

Builder uses field-name fallback normalization (`p.idea_idx ?? p.ideaIdx ?? p.IdeaIdx ?? p.idx`) and name-based lookup fallback for cat04/cat11/cat14 where librarian's indexing scheme doesn't match scores.

## Files Created/Modified

| File | Action | Notes |
|---|---|---|
| `research/llm-agent-efficiency-accuracy-mindmap-ranking.html` | overwritten | 274,707 bytes, 114 cards |
| `research/trend-research/_build_ranking_v3.js` | created | Node.js builder, no PowerShell |
| `research/trend-research/_scan_terms.js` | created (auxiliary) | Term frequency scan |
| `research/trend-research/_check_v3.js` / `_check2.js` / `_check_bp.js` / `_html_check.js` / `_sample_cards.js` / `_spec_verify.js` | created (auxiliary verification scripts) | |
| `research/review/_phase6_ui_glossary_report.md` | created (this file) | Phase 6 report |

## Verification Command Output

```
{"bom":true,"size":274707,"cards":114,"korean":10315,"boilerplate":0}
```

All success criteria met. UI is premium-feeling with gradients/hover/typography, glossary has 68 terms, inline parentheticals present in 179 spots, why-matters in all 114 cards, no forbidden boilerplate phrases.