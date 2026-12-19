# per-project assessment — 03-5-12 (verbatim from cat03_projects.json)

원본: `research/trend-research/_skill_assessment/per_project/cat03_projects.json`
검색: id = `03-5-12` (per-project JSON의 id 필드도 manifest와 동일하게 `03-5-12` 로 strip 된 형태)

## entry 통째로

```json
{
  "id": "03-5-12",
  "rank": 7,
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

## manifest_v1.json vs cat03_projects.json 차이점

본 entry 는 `manifest_v1.json` 의 entry 와 **필드 1개 차이** 외에는 완전히 동일:

| 필드 | manifest_v1.json | cat03_projects.json |
|---|---|---|
| `rank_in_category` | 7 | — |
| `rank` | — | 7 |

다른 모든 필드 (`id`, `cat`, `topic_n`, `idea_idx`, `tier`, `total`, `name`, `artifact_type`, `skill_portability`, `hub_integration_effort`, `depends_on`, `enables`, `manifest_template`, `one_line_summary`) 는 **동일**.

## artifact_type 불일치 가능성

`cat03_meta.json` 의 `projects[]` 에서 본 프로젝트의 `artifact_type` 은 `"hybrid"` 으로 표기되어 있음. 그러나 `manifest_v1.json` 와 `cat03_projects.json` 양쪽 모두에서는 `"harness"` 로 표기.

- `manifest_v1.json`: `"artifact_type": "harness"`
- `cat03_projects.json`: `"artifact_type": "harness"`
- `cat03_meta.json` `projects[].artifact_type`: `"hybrid"`

CRITERIA 4분류 판정 (`cat03-development-feasibility.md` §03-5-12) 은 `harness` 분류를 따르므로, 본 디렉토리에서는 **`harness`** 를 canonical 값으로 채택.

## depends_on 재확인

3개 원자료에서 본 프로젝트의 depends_on 은 **`["03-3-6"]`** 으로 완전히 일치:

- `manifest_v1.json` §projects[].depends_on: `["03-3-6"]`
- `cat03_projects.json` §projects[].depends_on: `["03-3-6"]`
- `cat03_meta.json` §projects[].depends_on: `["03-3-6"]`

`03-7-6` 이라는 ID는 3개 원자료 어디에도 등장하지 않음.

## manifest_template 재확인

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
  "pareto_axes": [
    "coverage",
    "tokens",
    "turns"
  ]
}
```

해설:
- `conformal: 'multi_turn_ne_calibration'` — MiCP 의 multi-turn calibration 모드 가정
- `error_budget` 가 두 필드로 분해됨: 전체 α 와 per_turn α_t. Σα_t ≤ α 불변식.
- `bandit_ref: 'refrain_sw_ucb'` — 03-3-6 의 SW-UCB 5-arm bandit 을 efficiency 축으로 import
- `attrs` 4개 중 `ucb_arm` 은 REFRAIN 의 `bandit_arm` 슬롯과 의미 일치
- `guarantee: '1_minus_alpha_coverage'` — coverage 의 *worst-case* 상한을 보장하는 의미
- `pareto_axes: [coverage, tokens, turns]` — (보장, 자원, 작업 길이) 3축