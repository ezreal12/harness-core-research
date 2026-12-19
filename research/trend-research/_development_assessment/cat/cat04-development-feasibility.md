# Category 04 — 행동/Action

총 4개 프로젝트. 4분류 결과:
- A. skill-development-feasible: 1개
- B. harness-development-feasible: 1개
- C. both: 2개
- D. neither: 0개

## A. skill-development-feasible

### 04-1-0: Error-Depth-Aware Adaptive Decomposition (EDAD)
- artifact_type: skill
- tier: B
- portability: 4
- depends_on: ["02-2-3 (Cross-harness atomic node schema)"]
- 분류 사유: 사전 진단(Hint_I/deff_I/Recov_I)과 모델 강도 분류를 받아 3축 정책 테이블로 분해 깊이 결정을 출력하는 순수 평가 함수 — 단일 책임, 표준 JSON I/O, 하네스 코드 미수정, 의존성 모두 표준(02-2-3)으로 존재 → A 판정.
- 선행 의존성: 02-2-3 atomic node schema (cat02 S-tier standard, manifest에 존재) — 선행 OK.
- 구현 참고: manifest_template `{name: 'edad-adaptive-decomposition', version: '0.1.0', pre_diagnostics: [Hint_I, deff_I, Recov_I], model_regimes: {low_dH, high_dH}, policy_table: 'complexity_x_strength_x_depth_3axis', envelope_attrs: [hint, deff, recov, model_tier, depth_tier, probe_auroc]}` — Hint/deff/Recov 3개 metric 산출 후 model_tier × depth_tier 매핑 → envelope 부착 형태의 ~500 LOC skill.

## B. harness-development-feasible

### 04-2-2: Critical-Path-Aware Execution DAG Emitter
- artifact_type: harness
- tier: B
- portability: 4
- depends_on: ["02-2-3 (Cross-harness atomic node schema)"]
- 분류 사유: task tree를 결정론적 critical-path DAG로 컴파일하면서 routing decision 7.2ms 안에 Bayesian belief update + (approval/condition/fan_out/parallel/subworkflow) step type을 처리 — 하네스 event loop의 노드 실행 단계에 개입 + 1000+ LOC + 다중 모듈 + cache/dag 사이드 이펙트 → B 판정.
- 선행 의존성: 02-2-3 atomic node schema (S-tier, 존재) — 선행 OK.
- 구현 참고: manifest_template `{name: 'critical-path-dag-emitter', input: 'task_decomposition_tree', output: 'critical_path_aware_dag', node_meta: [latency_est, cost_est, deps], routing_decision_latency_ms: 7.2, belief_update: 'bayes_likelihood_aggregate_update', step_types: [approval, condition, fan_out, parallel, subworkflow], license_note: 'cordum_BUSL_2029 → apache_from_scratch 대안'}` — Cordum BUSL 의존 회피 위해 apache 라이선스로 from-scratch 컴파일러가 필요하므로 harness extension이 자연스러움.

## C. both

### 04-3-4: Representation-Aware Intervention Channel
- artifact_type: protocol (cat04_meta에서는 hybrid로 재분류)
- tier: B
- portability: 4
- depends_on: ["02-4-10 (Persona/payoff 명시 채널)"]
- 분류 사유: 4×2 axis 라벨링 함수(intervention_class, axis_label, signed_hash)는 skill로 wrap 가능하나, structural intervention의 PES trust-domain bridge + approval matrix 연결은 하네스 hook(pre-tool-call 차단)이 필요 — 단계적 도입 가능 → C 판정.
- 선행 의존성: 02-4-10 persona/payoff channel (S-tier protocol, 존재) — 선행 OK.
- 구현 참고: manifest_template `{name: 'representation-aware-intervention-channel', axes: [informational, structural], facets: [persona, payoff, clarify, tool_policy], envelope_attrs: [intervention_class, axis_label, signed_hash], trust_domains: [persona_low_governance, execution_high_governance], bridge: 'typed_contract_PES', approval_matrix_ref: 'cordum_safety_kernel'}` — skill은 축 라벨러 + envelope 작성, harness 확장은 structural intervention의 pre-tool-call 차단 hook.

### 04-4-6: Judge-Consistency-Aware Candidate Reuse
- artifact_type: protocol
- tier: B
- portability: 4
- depends_on: ["02-5-12 (cross-candidate judge interaction 보존 cache 정책)"]
- 분류 사유: JCR 메트릭 계산 + Rautenberg-Schippkus ensemble judge 프로토콜 자체는 skill로 wrap 가능하나, `jcr_risk_gt_0.7` 트리거로 `force_dense_prefill`을 강제하고 candidate_gen/judge phase를 물리 분리하는 것은 vLLM/cache 계층에 hook 필요 — 점진적 도입 가능 → C 판정.
- 선행 의존성: 02-5-12 cross-candidate judge cache policy (A-tier protocol, 존재) — 선행 OK.
- 구현 참고: manifest_template `{name: 'judge-consistency-aware-candidate-reuse', phases: {candidate_gen: 'aggressive_prefix_cache_reuse', judge_infer: 'dense_prefill_forced'}, envelope_attrs: [jcr_score, prefill_mode, density_proof], risk_gate: {trigger: 'jcr_risk_gt_0.7', action: 'force_dense_prefill'}, ensemble_protocol: {ref: 'rautenberg_schippkus_2026', rep_N, judges_K, bound: 'hallucination_selection_exponential_decay'}, aggregation: 'care_confounder_aware'}` — skill은 JCR scorer + ensemble aggregator, harness 확장은 cache prefill 강제 인터셉터.

## D. neither

(없음 — 0개)

## 요약 표

| ID | 이름 | tier | artifact_type | 분류 | 사유 한 줄 |
|---|---|---|---|---|---|
| 04-1-0 | Error-Depth-Aware Adaptive Decomposition (EDAD) | B | skill | A | Hint/deff/Recov 3개 metric → 3축 정책 테이블 → depth decision 순수 평가 함수, 표준 I/O skill |
| 04-2-2 | Critical-Path-Aware Execution DAG Emitter | B | harness | B | 결정론적 DAG 컴파일러 + Bayesian belief update + 7.2ms routing, 하네스 event loop hook 필요 |
| 04-3-4 | Representation-Aware Intervention Channel | B | protocol (hybrid) | C | 4×2 axis 라벨링은 skill, structural intervention PES bridge+approval은 harness hook |
| 04-4-6 | Judge-Consistency-Aware Candidate Reuse | B | protocol | C | JCR scorer + ensemble judge protocol은 skill, force_dense_prefill 강제는 cache hook |
