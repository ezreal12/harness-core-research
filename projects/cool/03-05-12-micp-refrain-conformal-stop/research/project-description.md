# project description — 03-5-12 (verbatim from _projects_descriptions/cat03.json)

원본: `research/trend-research/_projects_descriptions/cat03.json`
검색: cat03.json 의 projects[] 중 rank=7 인 entry

## entry 통째로 (verbatim)

```json
{
  "rank": 7,
  "cat": "03",
  "topic_n": 5,
  "idea_idx": 12,
  "tier": "A",
  "total": 82,
  "name": "MiCP + REFRAIN의 cross-harness conformal stop 결합",
  "one_liner": "통계 보장 + 자원 효율을 동시에 잡는 중단",
  "what_is_this": "MiCP(Multi-turn Conformal Prediction, 2026-04)는 매 turn마다 정해진 오류 예산을 분배해 coverage를 1−α로 보장하며 조기 종료합니다. REFRAIN은 bandit으로 토큰을 20~55% 절감합니다. 이 프로젝트는 둘을 한 envelope 안에서 결합해 매 span에 (conformal_score, UCB_arm, iteration_count, coverage_budget) 4속성을 signed로 부착합니다. 보험 보장(coverage)과 가성비(자원)를 동시에 따지는 자동 항해 시스템과 비슷합니다.",
  "what_to_build": "입력은 multi-turn QA 코퍼스와 MiCP·REFRAIN 알고리즘 사양. turn별 오류 예산 α_t를 Σα_t ≤ α로 관리하는 conformal 할당자, REFRAIN bandit arm 선택 로직, 두 결정이 동시에 기록되는 단일 envelope 스키마를 만듭니다. 출력은 (coverage, tokens, turns) 3축 Pareto frontier와 harness 비교 리포트입니다.",
  "why_it_matters": "금융·의료처럼 오답 비용이 큰 영역에서는 '보장된 정확도 범위 안에서만 답하라'를 코드 수준으로 강제해야 합니다. MiCP의 formal coverage guarantee와 REFRAIN의 실증적 효율을 합치면 컴플라이언스 요건과 비용 절감을 한 트레이스로 동시에 입증할 수 있어 고위험 도메일수록 가치가 큽니다.",
  "tech_keywords": ["MiCP", "conformal prediction", "REFRAIN", "multi-turn stop", "coverage guarantee"],
  "oss_competition": "MiCP와 REFRAIN 둘 다 2026년 9월 기준 공식 코드 저장소가 없어, 두 방법을 결합한 cross-harness envelope은 직접 비교할 OSS 부재 상태입니다."
}
```

## 핵심 발췌

### what_is_this

> MiCP(Multi-turn Conformal Prediction, 2026-04)는 매 turn마다 정해진 오류 예산을 분배해 coverage를 1−α로 보장하며 조기 종료합니다. REFRAIN은 bandit으로 토큰을 20~55% 절감합니다. 이 프로젝트는 둘을 한 envelope 안에서 결합해 매 span에 (conformal_score, UCB_arm, iteration_count, coverage_budget) 4속성을 signed로 부착합니다. 보험 보장(coverage)과 가성비(자원)를 동시에 따지는 자동 항해 시스템과 비슷합니다.

### what_to_build

> 입력은 multi-turn QA 코퍼스와 MiCP·REFRAIN 알고리즘 사양. turn별 오류 예산 α_t를 Σα_t ≤ α로 관리하는 conformal 할당자, REFRAIN bandit arm 선택 로직, 두 결정이 동시에 기록되는 단일 envelope 스키마를 만듭니다. 출력은 (coverage, tokens, turns) 3축 Pareto frontier와 harness 비교 리포트입니다.

### why_it_matters

> 금융·의료처럼 오답 비용이 큰 영역에서는 '보장된 정확도 범위 안에서만 답하라'를 코드 수준으로 강제해야 합니다. MiCP의 formal coverage guarantee와 REFRAIN의 실증적 효율을 합치면 컴플라이언스 요건과 비용 절감을 한 트레이스로 동시에 입증할 수 있어 고위험 도메일수록 가치가 큽니다.

### oss_competition (OSS 경쟁 상황)

> MiCP와 REFRAIN 둘 다 2026년 9월 기준 공식 코드 저장소가 없어, 두 방법을 결합한 cross-harness envelope은 직접 비교할 OSS 부재 상태입니다.

이 oss_competition 한 줄이 본 프로젝트의 핵심 가치 중 하나:
- paper-only OSS 부재 → 본 프로젝트가 사실상 **최초의 cross-harness envelope reference implementation** 이 됨
- 후속 프로젝트가 본 프로젝트의 envelope 을 그대로 import 가능 (단, 이 또한 별도 디렉토리화 필요)

## manifest_template 와의 1:1 매핑 검증

project description 의 `what_to_build` 가 명시하는 envelope 4속성 (`conformal_score, UCB_arm, iteration_count, coverage_budget`) 은 `manifest_v1.json` 의 `attrs` 와 직접 일치. project description 에서는 `coverage_budget` 로, manifest 에서는 `coverage_budget_remaining` 으로 표기 — 의미는 동일 (`coverage_budget_remaining` 이 더 정확한 표기. 본 디렉토리에서는 manifest 의 표현을 canonical 로 사용).

## tech_keywords

- MiCP
- conformal prediction
- REFRAIN
- multi-turn stop
- coverage guarantee

## 산출물 (output) 정리

본 프로젝트가 만들어야 하는 것 (`what_to_build` + manifest_template 발췌):

| 산출물 | 형태 | 내용 |
|---|---|---|
| 입력 | multi-turn QA 코퍼스 | MiCP·REFRAIN 알고리즘 사양 |
| 핵심 모듈 | conformal 할당자 | per_turn α_t 분배 + Σα_t ≤ α 불변식 |
| 핵심 모듈 | REFRAIN bandit arm 선택 로직 | 03-3-6 import |
| 핵심 모듈 | envelope 스키마 | 4속성 typed attribute + signed |
| 출력 | (coverage, tokens, turns) Pareto frontier | 3축 곡선 |
| 출력 | harness 비교 리포트 | Pi vs Hermes 동일 frontier 측정 |