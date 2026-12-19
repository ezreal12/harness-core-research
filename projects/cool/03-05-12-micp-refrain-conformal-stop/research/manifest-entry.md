# manifest entry — 03-5-12 (verbatim from manifest_v1.json)

원본: `research/trend-research/_skill_assessment/manifest_v1.json`
검색: id = `03-5-12` (zero-padded slug `03-05-12` 는 디렉토리 명명용, manifest 자체는 `03-5-12`)

## entry 통째로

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
  "manifest_template": "{name: 'micp-refrain-conformal-stop', version: '0.1.0', conformal: 'multi_turn_ne_calibration', error_budget: {alpha: float, per_turn_alpha_t: list}, bandit_ref: 'refrain_sw_ucb', attrs: [conformal_score, ucb_arm, iteration_count, coverage_budget_remaining], guarantee: '1_minus_alpha_coverage', pareto_axes: [coverage, tokens, turns]}",
  "one_line_summary": "MiCP 1-minus-alpha coverage guarantee combined with REFRAIN bandit efficiency in one envelope yielding (coverage, tokens, turns) Pareto frontier"
}
```

## 필드 해설

| 필드 | 값 | 비고 |
|---|---|---|
| id | `03-5-12` | manifest의 ID는 leading-zero strip (`03-5-12` not `03-05-12`) |
| rank_in_category | 7 | cat03 10개 중 7위 (상위 70%) |
| cat | `03` | 추론 / Reasoning / Iteration |
| topic_n | 5 | topic 번호 |
| idea_idx | 12 | idea index |
| tier | `A` | 매니페스트 tier (cat03 의 S tier 는 4개: 03-1-0, 03-1-1, 03-2-4, 03-4-9) |
| total | 82 | 매니페스트 score (본 디렉토리 평가의 "cool" score 9와 별개) |
| name | "MiCP plus REFRAIN cross-harness conformal stop combination" | 영문 manifest 이름 |
| artifact_type | `harness` | 본 디렉토리 README에서 정정한 값 (per-project JSON은 `hybrid`로 표기했으나 manifest는 `harness`) |
| skill_portability | 4 | (1~5) |
| hub_integration_effort | 4 | (1~5) |
| depends_on | `["03-3-6"]` | REFRAIN-style bandit stop envelope |
| enables | `[]` | 본 프로젝트가 직접 가능하게 하는 후속 프로젝트는 없음 (단, cat02·15·09 와의 cross-category link 존재, 별도 cat03_meta.json `cross_category_links` 참조) |
| one_line_summary | "MiCP 1-minus-alpha coverage guarantee combined with REFRAIN bandit efficiency in one envelope yielding (coverage, tokens, turns) Pareto frontier" | |

## depends_on 정정 안내

> **사용자 지시문과의 차이**: 지시문에는 `depends_on: ["03-7-6"]` 라고 적혀 있었으나, 본 entry의 실제 값은 **`["03-3-6"]`** 입니다. `03-7-6` ID는 manifest에 존재하지 않습니다 (가장 가까운 후보는 cat07의 `07-3-6` Tool result parsing standard, 의미상 무관). 본 디렉토리의 모든 후속 작업은 manifest 원본 값을 따릅니다.

## 다른 cat03 프로젝트의 depends_on 참조 (cross-check)

cat03 내에서 본 프로젝트 (`03-5-12`) 와 관련 있는 다른 프로젝트:

| id | name | depends_on | 본 프로젝트와의 관계 |
|---|---|---|---|
| `03-3-6` | REFRAIN-style bandit stop | `[]` | 본 프로젝트의 **선행 의존성** (efficiency axis 제공) |
| `03-5-13` | Task-dependent stop envelope | `["03-2-4", "03-3-6"]` | task router — high-risk 도메인 분기에서 본 프로젝트를 auto-route |
| `03-1-0` | Typed atomic reasoning node | `[]` | 본 프로젝트의 `iteration_count` attribute 의 컨테이너 |
| `03-2-4` | Answer-convergence marker | `[]` | 본 프로젝트의 stop 결정 후보 (다른 stop 전략) |

위 표는 `cat03_meta.json` `inter_project_dependencies` 와 직접 대조해 검증.