# cat meta snippet — cat03_meta.json (03-5-12 관련 발췌)

원본: `research/trend-research/_skill_assessment/per_category/cat03_meta.json`

본 디렉토리에서 필요한 부분만 발췌. JSON 원본은 변경하지 않음.

## A. projects[] 중 본 프로젝트 entry

```json
{
  "rank": 7,
  "cat": "03",
  "topic_n": 5,
  "idea_idx": 12,
  "tier": "A",
  "total": 82,
  "name": "MiCP + REFRAIN cross-harness conformal stop",
  "artifact_type": "hybrid",
  "skill_portability": 4,
  "hub_integration_effort": 5,
  "depends_on": ["03-3-6"],
  "enables": ["cat02-out-of-band-approval", "cat15-authority-gate", "cat09-NearMiss-Audit"],
  "manifest_template": "{name, version, inputs: [multi_turn_corpus], outputs: [coverage_achieved, turns_used, tokens_used], conformal_alpha: required, envelope_fields: [conformal_score, ucb_arm, iteration_count, coverage_budget], coverage_guarantee: '1-alpha'}",
  "one_line_summary": "MiCP conformal 1-α coverage 보장과 REFRAIN SW-UCB 효율을 4속성으로 묶어 고위험 도메인용 (보장·자원) Pareto frontier를 그리는 hybrid skill/protocol."
}
```

> **불일치 노트**: `cat03_meta.json` 의 본 entry 에서 `artifact_type` 은 `"hybrid"` 로 표기. 그러나 manifest_v1.json·cat03_projects.json 에서는 `"harness"`. CRITERIA 4분류는 `harness` 를 따르므로 본 디렉토리 canonical 은 `harness`.

## B. inter_project_dependencies 중 본 프로젝트 관련 edge

```json
{
  "from": "03-3-6",
  "to": "03-5-12",
  "why": "REFRAIN bandit arm logic reused as efficiency axis in MiCP 결합"
},
{
  "from": "03-5-13",
  "to": "03-5-12",
  "why": "task router auto-routes to MiCP for high-risk 도메인"
}
```

해설:
- **`03-3-6 → 03-5-12`**: 선행 의존성 edge. REFRAIN bandit 의 arm 선택 로직이 본 프로젝트의 efficiency axis 로 재사용됨. `manifest_v1.json` 의 `bandit_ref: 'refrain_sw_ucb'` 와 직접 대응.
- **`03-5-13 → 03-5-12`**: 후행 라우팅 edge. task-dependent stop envelope (03-5-13) 의 task router 가 작업 종류가 high-risk 로 분류되면 본 프로젝트를 auto-route 함. 본 프로젝트는 그 router 의 *sink*.

## C. cross_category_links 중 본 프로젝트 관련 edge

```json
{
  "from": "03-5-12",
  "to": "cat15-authority-gate",
  "why": "MiCP conformal stop links coverage-conditional approval to authority gate"
},
{
  "from": "03-5-12",
  "to": "cat02-out-of-band-approval",
  "why": "coverage budget 소진 auto-escalates to out-of-band approval"
}
```

해설:
- **`03-5-12 → cat15-authority-gate`**: 본 프로젝트가 발생시키는 coverage-conditional approval 신호가 cat15 (authority gate) 의 입력으로 들어감. 즉, 본 프로젝트의 `coverage_budget_remaining` 이 어떤 수준 이하로 떨어지면 authority gate 에게 "coverage 부족 — 승인 필요" 알림을 보냄.
- **`03-5-12 → cat02-out-of-band-approval`**: budget 이 *완전히* 소진되면 cat02 (out-of-band approval) 으로 자동 escalate. 본 프로젝트는 budget exhaustion *event* 를 발생시키는 측이고, 실제 escalation *정책* 은 cat02 영역.

## D. cat03 카테고리 전체 archetype (배경)

```json
{
  "category": "03",
  "category_title_ko": "추론",
  "category_title_en": "Reasoning / Iteration",
  "project_count": 10,
  "category_archetype": "Cross-harness 메타-계측: atomic reasoning node schema 위에 iteration pattern, convergence marker, REFRAIN/MiCP/sleep-time stop signal, System 1/2 entropy routing, inverse-scaling failure-mode catalog를 OTel GenAI 호환 envelope으로 묶음."
}
```

본 프로젝트는 category_archetype 에서 명시한 "REFRAIN/MiCP stop signal" 의 결합에 해당.

## E. shared_interface proposal 중 stop_signal 부분

```json
{
  "inputs": [
    ...,
    "stop_signal: convergence_step/k_consistent/conformal_score/ucb_arm/coverage_budget",
    ...
  ],
  "outputs": [
    ...,
    "stop_decision_record: REFRAIN 또는 MiCP 4속성",
    ...
  ],
  "events": [
    ...,
    "coverage-budget-allocated",
    "coverage-budget-consumed",
    ...
  ]
}
```

해설: cat03 의 shared_interface 가 본 프로젝트의 4속성과 직접 호환되는 stop_signal 슬롯, stop_decision_record 출력, coverage-budget-allocated/consumed 두 이벤트를 정의함. 본 envelope 구현 시 이 슬롯/이벤트 명세를 따라야 다른 cat03·cat02 프로젝트와 상호운용 가능.

## F. skill_potential_count 등 카테고리 통계

```json
{
  "skill_potential_count": 7,
  "harness_potential_count": 1,
  "standard_potential_count": 1,
  "protocol_potential_count": 1
}
```

cat03 의 10개 프로젝트 분류 카운트 (본 entry 가 hybrid artifact 인 이유: skill+harness 모두 가능하다는 cat03_meta 의 평가). CRITERIA B 분류 (harness-dev-feasible) 와는 다른 *메타 평가* 분류임에 주의.