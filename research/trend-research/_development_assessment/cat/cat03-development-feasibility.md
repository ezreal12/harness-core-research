# Category 03 — 추론/Reasoning/Iteration

총 10개 프로젝트. 4분류 결과:
- A. skill-development-feasible: 2개
- B. harness-development-feasible: 3개
- C. both: 1개
- D. neither: 4개

---

### 03-1-0: Typed atomic reasoning node × harness-agnostic envelope
- artifact_type: standard
- tier: S
- portability: 5
- depends_on: []
- 분류 사유: 4-field(`operation/dependency/context_base/prefix_residual`) wGraph 스키마 표준 자체 — 본질이 규약/스키마 문서라 코드 구현 대상이 아닌 표준 산출물 (CRITERIA D #2).
- 선행 의존성: 없음 (선행이지만 다른 모든 cat03 프로젝트의 foundation).
- 구현 참고: manifest_template `schema: 'wGraph-4field'` + `canonicalization: 'RFC8785'` + `verifiers: [graph_isomorphism, replay_determinism]` — JSON Schema + verifier 코드(verifier only, not runtime) 정도.

### 03-1-1: Tree-of-evidence node (ReTree) harness replay
- artifact_type: protocol
- tier: S
- portability: 5
- depends_on: ["03-1-0"]
- 분류 사유: depends_on 03-1-0(standard = D, 미구현)이 선행이 되어야 harness replay가 결정적으로 동작 — 핵심 데이터 컨테이너가 아직 없음 (CRITERIA D #6).
- 선행 의존성: 03-1-0 (D, 미구현) — atomic node container 없이는 evidence node도 못 박음.
- 구현 참고: manifest_template `node_fields: [bounded_summary, evidence_links, atomic_fact_ids, revision_history]`, `replay_modes: [full_trajectory_react, retree]` — 선행 표준이 정해져야 replay기 구현 가능.

### 03-2-3: ReJump 트레이싱 cross-harness envelope 보존
- artifact_type: protocol
- tier: B
- portability: 5
- depends_on: ["03-1-0"]
- 분류 사유: 동일 사유 — 03-1-0 atomic node 스키마가 없으면 jump event를 붙일 container가 없음 (CRITERIA D #6).
- 선행 의존성: 03-1-0 (D, 미구현) — `attrs: [reasoning_jump_kind, jump_distance, overthinking_rate, ...]`이 atomic node에 attach되어야 함.
- 구현 참고: manifest_template `otel_ns: 'gen_ai.reasoning.jump'`, `metrics: [exploration, exploitation, overthinking, forgetting, verification]` — 03-1-0 위에 attribute schema를 얹는 것.

### 03-2-4: Answer-convergence marker typed trace envelope
- artifact_type: protocol
- tier: S
- portability: 5
- depends_on: []
- 분류 사유: 매 step 출력 비교 + `post_convergence_span_drop` 필터로 span을 중간에 잘라내는 행위는 harness trace pipeline에 개입해야만 가능 — 표준 I/O로는 표현 불가 (CRITERIA B #1, #5).
- 선행 의존성: 없음 — 자체 envelope attribute + span filter middleware.
- 구현 참고: manifest_template `attrs: [answer_convergence_step, k_consistent, stop_decision]`, `filter: 'post_convergence_span_drop'`, `otel_ns: 'gen_ai.reasoning.convergence'` — OTel span filter 미들웨어로 stop hook 필요.

### 03-3-6: REFRAIN-style bandit stop envelope
- artifact_type: skill
- tier: A
- portability: 4
- depends_on: []
- 분류 사유: SW-UCB 5-arm bandit 컨트롤러는 per_step_consistency_score 입력과 stop_decision 출력만 가지며 harness 내부를 안 건드림 — 단일 책임 + 표준 I/O + ~수백 LOC (CRITERIA A #1, #2, #5).
- 선행 의존성: 없음 — 독립 controller.
- 구현 참고: manifest_template `arms: [tau_0.60..0.80]`, `attrs: [stopping_threshold, bandit_arm, ucb_score, redundancy_score]`, `training_required: false` — 순수 함수형 controller, 외부 LLM 호출 없이 스코어 계산.

### 03-3-7: Inverse Scaling failure mode catalog replay
- artifact_type: standard
- tier: B
- portability: 5
- depends_on: []
- 분류 사유: 5개 failure mode(distraction/overfit_framing/spurious_correlation/focus_loss/self_preservation)는 본질이 분류 체계/카탈로그 + 안전 가드레일 정의 — 표준 산출물 (CRITERIA D #2).
- 선행 의존성: 없음 — 카탈로그 정의 자체는 의존성 없음.
- 구현 참고: manifest_template `modes: [distraction, overfit_framing, ...]`, `detectors: [per_step_metadata, length_acc_gap]`, `guardrail: 'pre_action_block'` — 분류 체계 문서 + detector placeholder.

### 03-4-9: Iteration 비용-품질 frontier 측정기
- artifact_type: standard
- tier: S
- portability: 5
- depends_on: ["03-1-0"]
- 분류 사유: frontier 측정 방법론(iteration_pattern을 가로지른 Pareto 곡선) + 03-1-0 의존 둘 다 — 본질이 측정 표준이며 container 의존성 있음 (CRITERIA D #2, D #6).
- 선행 의존성: 03-1-0 (D, 미구현) — `attrs: [iteration_pattern, quality, cost_tokens, latency_ms, harness_id]`가 atomic node 위에 부착되어야 측정 가능.
- 구현 참고: manifest_template `patterns: [tot, self_consistency, o1_journey, best_of_n, mcts]`, `outputs: [frontier_curve, pareto_set, replay_delta]` — 측정 runbook + replay 스크립트 산출물.

### 03-4-10: System 1/2 routing entropy envelope
- artifact_type: skill
- tier: A
- portability: 4
- depends_on: []
- 분류 사유: 32-token prefix probe → reliability R_i=0.4·H_i+0.6·σ² → adapter 선택의 결정론적 함수 — 단일 책임 skill, 표준 I/O (CRITERIA A #1, #2, #5).
- 선행 의존성: 없음 — 독립 router.
- 구현 참고: manifest_template `probe: '32_token_prefix'`, `adapters: [system1_fast, system2_rigorous]`, `arbitration: 'argmax_reliability'` — 짧은 probe 호출 + 통계 계산 + arbitration 한 함수.

### 03-5-12: MiCP + REFRAIN cross-harness conformal stop
- artifact_type: harness
- tier: A
- portability: 4
- depends_on: ["03-3-6"]
- 분류 사유: per_turn_alpha_t error budget + coverage_budget_remaining 추적은 매 turn마다 harness loop에 개입해야 동작 — REFRAIN(skill)을 효율 축으로 재사용하되 conformal budget 자체는 harness (CRITERIA B #1, #4).
- 선행 의존성: 03-3-6 (A) — REFRAIN SW-UCB bandit arm 로직을 효율 축으로 import.
- 구현 참고: manifest_template `error_budget: {alpha, per_turn_alpha_t}`, `attrs: [conformal_score, ucb_arm, iteration_count, coverage_budget_remaining]`, `pareto_axes: [coverage, tokens, turns]` — multi-turn harness hook + budget ledger.

### 03-5-13: Task-dependent stop envelope (CCoT + Answer Convergence)
- artifact_type: harness
- tier: S
- portability: 4
- depends_on: ["03-2-4", "03-3-6"]
- 분류 사유: task_router 분류(작은 skill) + chosen_strategy stop 개입(harness hook) 두 층이 모두 자연스러움 — skill로는 분류·라우팅만, harness로는 실제 stop interception까지 가능 (CRITERIA C #1, #2, #4).
- 선행 의존성: 03-2-4 (B, 구현 시), 03-3-6 (A) — 두 stop primitive 모두 있어야 router가 strategy를 골라 부를 수 있음.
- 구현 참고: manifest_template `task_classes: [mcqa, math, search, long_context]`, `strategies: [ccot, answer_convergence, refrain, sleep_time]`, `routing_policy: 'signed_attribute'` — small classifier skill + harness stop-router extension.

---

## 요약 표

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
| 03-5-12 | MiCP + REFRAIN cross-harness conformal stop | A | harness | B | per_turn error budget / coverage_budget 추적에 harness loop 개입 필요 (B #1) |
| 03-5-13 | Task-dependent stop envelope (CCoT + Answer Convergence) | S | harness | C | task_router 분류는 skill + chosen_strategy stop은 harness hook (C #1, #2, #4) |

counts: A=2 / B=3 / C=1 / D=4 / total=10
