# Category 16 — 평가/Evaluation

총 5개 프로젝트. 4분류 결과:
- A. skill-development-feasible: 2개
- B. harness-development-feasible: 1개
- C. both: 1개
- D. neither: 1개

## A. skill-development-feasible

### 16-1-0: Multi-modal success criteria oracle
- artifact_type: skill
- tier: A
- portability: 5
- depends_on: []
- 분류 사유: 5채널(text/db/ui/api/fs) typed success 스키마 + oracle 컴포저는 단일 책임(채널별 성공 채점)·표준 입출력(typed_success_score JSON)·하네스 비의존이며 100~1,000 LOC 내 skill로 plug-in 가능.
- 선행 의존성: 없음 — 바로 개발 가능.
- 구현 참고: `{name, version, schema: 'TypedSuccessSchema v1', fields: [success_text, success_db, success_ui, success_api, success_fs, confidence_interval], substrate: 'inspect_ai_scoring_registry_plus_agentbench_oracles', scoring_methods: ['fail_to_pass','state_diff','functional_oracle','llm_judge']}` — inspect_ai scorer 슬롯에 끼우는 scoring oracle wrapper.

### 16-2-2: Cross-domain accuracy benchmark
- artifact_type: skill
- tier: A
- portability: 4
- depends_on: ["16-01-0"]
- 분류 사유: 8도메인 × 5모델 × 다중 LLM-judge 매트릭스를 paired t-test + clustered SE로 산출하는 pluggable 정확도 매트릭스로, 단일 책임(정확도 행렬)·표준 I/O(JSON matrix)·하네스 비의존이며 선행(16-01-0)도 skill로 구현 가능.
- 선행 의존성: 16-01-0 (skill로 feasible, 미구현이지만 즉시 개발 가능).
- 구현 참고: `{name, version, inputs: [domain_taxonomy, model_list, judge_pool], outputs: [accuracy_matrix, judge_disagreement_matrix, paired_t_pvalues], domains_min: 8, models_min: 5, judges_min: 3, statistical_method: 'paired_t_with_clustered_se'}`.

## B. harness-development-feasible

### 16-5-8: Cross-harness real-user evaluation oracle
- artifact_type: protocol
- tier: A
- portability: 2
- depends_on: ["03-harness-abstraction-layer", "16-01-0"]
- 분류 사유: 인과 추적 RCT + self-normalized IPW로 LangGraph/OpenHands/OpenAI Agents SDK 3개 하네스 인간 선호 Elo를 10,000+ 세션 기반으로 산출 — 하네스 내부 session logging hook·multi-harness 환경 구성이 필수이며 1,000+ LOC + 다중 모듈이 필요한 표준 skill I/O로 표현 불가능한 side effect(process spawn, network intercept)를 수반.
- 선행 의존성: `03-harness-abstraction-layer` (외부 cat03 의존), `16-01-0` (skill feasible).
- 구현 참고: `{name, version, inputs: [harness_list, user_task_log], outputs: [harness_elo, point_signals], method: 'causal_tracing_rct_with_self_normalized_ipw', signals: ['confirmed_success','praise_vs_complaint','steerability','bash_recovery','tool_hallucination'], minimum_sessions: 10000}` — harness extension으로만 의미가 있음.

## C. both

### 16-3-4: Pareto frontier oracle
- artifact_type: harness
- tier: S
- portability: 2
- depends_on: ["16-02-2", "16-01-0"]
- 분류 사유: 최소 코어(paired bootstrap CI 기반 4축 frontier 산출 + SLA 추천)는 skill로 wrap 가능하지만, 의미 있는 cost/latency 프로파일링을 위해 하네스 내부 이벤트 단계에 hook이 필요 — skill wrapper(frontier computation) + harness extension(cost/latency profiler) 조합이 모두 자연스러우며 단계적 도입 가능.
- 선행 의존성: 16-02-2, 16-01-0 모두 skill로 feasible.
- 구현 참고: `{name, version, inputs: [task_suite, cost_latency_profile], outputs: [pareto_frontier, sla_recommendation, axis_p_values], axes: [accuracy, efficiency, cost, latency], statistical_test: 'paired_bootstrap_ci', substrate: ['agent_bench', 'theagentcompany']}` — skill은 statistical computation, harness는 cost/latency 캡처 hook.

## D. neither

### 16-4-6: Long-horizon cross-domain benchmark
- artifact_type: standard
- tier: S
- portability: 3
- depends_on: ["13-agentbench-integration", "16-01-0"]
- 분류 사유: 본질이 벤치마크 오케스트레이션 표준 — METR HCAST·AgentBench·TheAgentCompany·OSWorld·ToolBench라는 외부 substrate를 1h/4h/8h horizon으로 통합 평가하는 벤치마크 환경 명세이며, 의존하는 `13-agentbench-integration` 같은 외부 substrate가 선행되어야만 완전한 구현이 가능 (CRITERIA 예시에서도 16-04-6을 D로 명시).
- 선행 의존성: `13-agentbench-integration` (외부 cat13 substrate), `16-01-0` (skill feasible).
- 구현 참고: `{name, version, inputs: [task_pool_sampler, harness_spec], outputs: [horizon_curve, sustained_success_rate, jagged_profile], domains: ['swe','ml','security','ui','api'], horizon_levels: ['1h','4h','8h'], substrates: ['metr_hcast','agentbench','theagentcompany','osworld','toolbench']}` — 외부 substrate reuse 명세로서 평가 환경/벤치마크 데이터셋 의존.

## 요약 표

| ID | 이름 | tier | artifact_type | 분류 | 사유 한 줄 |
|---|---|---|---|---|---|
| 16-01-0 | Multi-modal success criteria oracle | A | skill | A | 5채널 typed success schema + oracle 컴포저는 단일 책임 표준 I/O skill로 plug-in 가능 |
| 16-02-2 | Cross-domain accuracy benchmark | A | skill | A | 8×5×3 매트릭스 + paired t-test는 pluggable skill feasibility (16-01-0 의존) |
| 16-03-4 | Pareto frontier oracle | S | harness | C | frontier computation은 skill, cost/latency capture는 harness hook 필요 |
| 16-04-6 | Long-horizon cross-domain benchmark | S | standard | D | 외부 substrate(METR/AgentBench/OSWorld/ToolBench) 통합 벤치마크 환경 명세 |
| 16-05-8 | Cross-harness real-user evaluation oracle | A | protocol | B | 인과 RCT + IPW + 10K 세션 multi-harness hook은 harness extension으로만 의미 |