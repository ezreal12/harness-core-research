# SUMMARY — 03-05-12 (오류 예산 기반 정지)

## 5-line summary

1. **정의**: MiCP 의 1−α coverage 보장 (통계 축) 과 REFRAIN SW-UCB bandit 의 토큰 20~55% 절감 (효율 축) 을 한 envelope 안에서 결합한 cross-harness stop controller.
2. **envelope 4속성**: `conformal_score`, `ucb_arm`, `iteration_count`, `coverage_budget_remaining` — 매 span 마다 signed attribute 로 부착.
3. **분류**: CRITERIA B (harness-development-feasible). 매 turn 의 conformal budget 추적이 harness loop 에 개입해야 하므로 skill 만으로는 불가.
4. **선행 의존성**: 단 하나 — `03-3-6 (REFRAIN-style bandit stop envelope)` 의 bandit arm 선택 로직을 efficiency axis 로 재사용.
5. **가치**: 금융/의료 등 고위험 도메인에서 "worst-case error rate 상한 + 자원 절감" 을 한 trace 로 동시 입증. 2026년 9월 기준 MiCP·REFRAIN 둘 다 paper-only OSS 부재 → 본 프로젝트가 사실상 최초 cross-harness envelope 구현.

## A/B "cool" score justification

### A축 (LLM fundamentals): 5/5

LLM 추론의 가장 근본적인 두 메커니즘 — *언제 답을 확신하는가* (answer convergence / consistency probe) 와 *얼마나 길게 생각하는가* (iteration pattern / token budget) — 의 cross-harness 측정을 envelope 표준으로 박는 일. 본 프로젝트는 그 중 *통계적 보장* 의 축을 추가한다. 그래프 표준 (03-1-0), envelope 표준 (cat02·cat03 공통), coverage 수학 (conformal prediction) 이 모두 다 다른 LLM 논문의 공통 기반 위에 서 있고, 본 프로젝트는 그것들의 *교차점* 에 위치한다. **fundamentals 의 fundamentals** 라고 평가.

### B축 (2026 unsolved): 4/5

- ✅ multi-turn conformal prediction (MiCP, 2026-04) 의 분배 정책이 REFRAIN bandit 과 결합했을 때의 *joint Pareto* 가 아직 실증 안 됨.
- ✅ coverage_budget 소진 → out-of-band approval 자동 escalate 의 인터페이스 표준 부재.
- ✅ cross-harness 동일 (coverage, tokens, turns) frontier 비교 도구 부재.
- ⚠️ calibration data 수명주기 정책 (모델 업데이트 시 어떻게 갱신할지) 은 2026년 9월 기준 community-wide 미해결 — 본 프로젝트도 직접 답하지 않음.

한 축이 미해결 (calibration lifecycle) 이라 5점이 아닌 4점.

## 매니페스트 템플릿 발췌 (verbatim)

`manifest_v1.json` 의 `manifest_template` 필드 (id=`03-5-12`):

```json
{
  "name": "micp-refrain-conformal-stop",
  "version": "0.1.0",
  "conformal": "multi_turn_ne_calibration",
  "error_budget": {
    "alpha": "float",
    "per_turn_alpha_t": "list"
  },
  "bandit_ref": "refrain_sw_ucb",
  "attrs": [
    "conformal_score",
    "ucb_arm",
    "iteration_count",
    "coverage_budget_remaining"
  ],
  "guarantee": "1_minus_alpha_coverage",
  "pareto_axes": ["coverage", "tokens", "turns"]
}
```

### manifest_v1.json entry 통째로

```json
{
  "id": "03-5-12",
  "rank_in_category": 7,
  "cat": "03",
  "topic_n": 5,
  "idea_idx": 12,
  "tier": "A",
  "total": 82,
  "name": "MiCP plus REFRAIN cross-harness conformal stop combination",
  "artifact_type": "harness",
  "skill_portability": 4,
  "hub_integration_effort": 4,
  "depends_on": ["03-3-6"],
  "enables": [],
  "manifest_template": "...",
  "one_line_summary": "MiCP 1-minus-alpha coverage guarantee combined with REFRAIN bandit efficiency in one envelope yielding (coverage, tokens, turns) Pareto frontier"
}
```

### depends_on 정정

> 사용자 지시문: `depends_on: ["03-7-6"]`
> 실제 manifest_v1.json: `depends_on: ["03-3-6"]`

원본 매니페스트를 우선시한다. `03-7-6` ID는 manifest에 존재하지 않음 (가장 가까운 후보는 cat07의 `07-3-6` Tool result parsing standard, 의미상 무관).

## 의존성 그래프 (dep diagram)

cat03 카테고리 안에서의 본 프로젝트 위치:

```
                       ┌──────────────────────────────────────────┐
                       │  03-5-12  MiCP + REFRAIN cross-harness   │
                       │           conformal stop (this project)  │
                       │  tier A · total 82 · artifact harness    │
                       │  4속성: conformal_score, ucb_arm,        │
                       │         iteration_count,                 │
                       │         coverage_budget_remaining        │
                       └──────────────────────────────────────────┘
                              ▲                            ▲
                              │                            │
                              │ (efficiency axis,          │ (route to high-risk,
                              │  bandit arm reuse)         │  cross-cat link)
                              │                            │
       ┌──────────────────────┴────────┐       ┌───────────┴───────────────┐
       │  03-3-6  REFRAIN bandit stop   │       │  03-5-13  task-dependent   │
       │  tier A · artifact skill       │       │  stop envelope            │
       │  5 arms: τ∈[0.60, 0.80]        │       │  tier S · artifact harness │
       │  20~55% token reduction        │       │  task → strategy router    │
       │  benchmark: gsm8k, math500,    │       │                            │
       │            csqa, gpqa_diamond  │       │                            │
       └───────────────────────────────┘       └────────────────────────────┘
```

Cross-category 영향 (cat03_meta.cross_category_links):

```
03-5-12 ──▶ cat02-out-of-band-approval
            (coverage budget 소진 시 auto-escalate)
03-5-12 ──▶ cat15-authority-gate
            (coverage-conditional approval)
03-5-12 ──▶ cat09-NearMiss-Audit
            (worst-case error near-miss 기록)
```

## 한 줄 분류 (cat03-development-feasibility.md 표에서)

| ID | 이름 | tier | artifact_type | 분류 | 사유 |
|---|---|---|---|---|---|
| 03-5-12 | MiCP + REFRAIN cross-harness conformal stop | A | harness | **B** | per_turn error budget / coverage_budget 추적에 harness loop 개입 필요 (B #1) |

CRITERIA 카운트: cat03 전체 A=2 / B=3 / C=1 / D=4. 본 프로젝트는 B 3개 중 하나.