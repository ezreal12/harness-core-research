# cat feasibility verdict — 03-5-12 (verbatim from cat03-development-feasibility.md)

원본: `research/trend-research/_development_assessment/cat/cat03-development-feasibility.md`
검색: `### 03-5-12` 섹션

## §03-5-12 (verbatim)

```
### 03-5-12: MiCP + REFRAIN cross-harness conformal stop
- artifact_type: harness
- tier: A
- portability: 4
- depends_on: ["03-3-6"]
- 분류 사유: per_turn_alpha_t error budget + coverage_budget_remaining 추적은 매 turn마다 harness loop에 개입해야 동작 — REFRAIN(skill)을 효율 축으로 재사용하되 conformal budget 자체는 harness (CRITERIA B #1, #4).
- 선행 의존성: 03-3-6 (A) — REFRAIN SW-UCB bandit arm 로직을 효율 축으로 import.
- 구현 참고: manifest_template `error_budget: {alpha, per_turn_alpha_t}`, `attrs: [conformal_score, ucb_arm, iteration_count, coverage_budget_remaining]`, `pareto_axes: [coverage, tokens, turns]` — multi-turn harness hook + budget ledger.
```

## CRITERIA 분류 사유 해석

원문이 참조하는 CRITERIA 두 조항:

### CRITERIA B #1: "harness 내부 hook/pre/post-call 단계에 개입해야 동작"

본 프로젝트는 매 turn 의 conformal budget (Σα_t ≤ α) 을 매 turn 끝에서 차감하고, exhaustion 시 out-of-band escalation event 를 발생시켜야 함. 이는 harness 의 step loop 안에서 *post-turn* hook 으로만 가능. 표준 skill I/O (텍스트/JSON/file path) 만으로는 표현 불가.

### CRITERIA B #4: "1,000+ LOC 규모 + 다중 모듈이 필요"

- 모듈 1: MiCP allocation module (per_turn_alpha_t 분배 + 불변식 검증)
- 모듈 2: REFRAIN bandit module (03-3-6 import 또는 자체 port)
- 모듈 3: conformal scoring module (calibration set 관리 + score 계산)
- 모듈 4: envelope adapter module (4속성 typed attribute 부착)
- 모듈 5: cross-harness comparison module (Pi/Hermes Pareto frontier 비교)

5개 모듈 × 평균 200 LOC = 약 1,000 LOC 추정. CRITERIA B #4 의 "1,000+ LOC" 임계치 충족.

## 분류 결과

**B (harness-development-feasible)** — 한 쪽.

## cat03 카테고리 전체 4분류 카운트

원문 표 발췌:

```
A. skill-development-feasible: 2개
B. harness-development-feasible: 3개
C. both: 1개
D. neither: 4개
```

본 프로젝트는 B 3개 중 하나. cat03 의 다른 B 분류 프로젝트: `03-2-4` (Answer-convergence marker, post_convergence_span_drop 필터), `03-5-13` (Task-dependent stop envelope, chosen_strategy stop).

## cat03 전체 요약 표 (verbatim)

| ID | 이름 | tier | artifact_type | 분류 | 사유 한 줄 |
|---|---|---|---|---|---|
| 03-1-0 | Typed atomic reasoning node × harness-agnostic envelope | S | standard | D | 4-field 스키마 표준 자체 — 본질이 규약 문서 (D #2) |
| 03-1-1 | Tree-of-evidence node (ReTree) harness replay | S | protocol | D | 03-1-0(D, 미구현) container 없이는 evidence node 결정 불가 (D #6) |
| 03-2-3 | ReJump 트레이싱 cross-harness envelope 보존 | B | protocol | D | 동일 사유 — atomic node container 의존 미충족 (D #6) |
| 03-2-4 | Answer-convergence marker typed trace envelope | S | protocol | B | `post_convergence_span_drop` 필터는 harness trace pipeline 개입 필요 (B #1, #5) |
| 03-3-6 | REFRAIN-style bandit stop envelope | A | skill | A | SW-UCB 5-arm controller, 단일 책임 + 표준 I/O (A #1, #2) |
| 03-3-7 | Inverse Scaling failure mode catalog replay | B | standard | D | 5개 failure mode 분류 체계 자체가 본질 (D #2) |
| 03-4-9 | Iteration 비용-품질 frontier 측정기 | S | standard | D | frontier 측정 방법론 표준 + 03-1-0 의존 미충족 (D #2, D #6) |
| 03-4-10 | System 1/2 routing entropy envelope | A | skill | A | 32-token probe → reliability score → arbitration 결정론적 skill (A #1, #2) |
| **03-5-12** | **MiCP + REFRAIN cross-harness conformal stop** | **A** | **harness** | **B** | **per_turn error budget / coverage_budget 추적에 harness loop 개입 필요 (B #1)** |
| 03-5-13 | Task-dependent stop envelope (CCoT + Answer Convergence) | S | harness | C | task_router 분류는 skill + chosen_strategy stop은 harness hook (C #1, #2, #4) |

`counts: A=2 / B=3 / C=1 / D=4 / total=10` (원문 마지막 줄)