# Category 10 — 오류/Error

총 6개 프로젝트. 4분류 결과:
- A. skill-development-feasible: 1개
- B. harness-development-feasible: 0개
- C. both: 4개
- D. neither: 1개

---

## A. skill-development-feasible

### 10-1-0: Failure Mode Severity Quantifier
- artifact_type: skill
- tier: A
- portability: 4
- depends_on: []
- 분류 사유: 순수 점수 함수(trace + business_context → severity 0..1)로 LLM-judge prompt + calibration layer 만으로 구현 가능, 표준 I/O(text/JSON)이고 100~1,000 LOC 규모로 단일 책임(skill A의 5개 기준 모두 충족).
- 선행 의존성: 없음 (per-project에서 depends_on=[], manifest 동일). 단, calibration 데이터셋(refund+payment+compliance-2026Q3)이 안정적으로 label 되어야 신뢰 가능한데 이는 데이터셋 준비 작업이며 구현 차단 요인은 아님.
- 구현 참고: `skill/severity-head-adapter{inputs:[trace, mast_classification, business_context], outputs:[severity_score, impact_label], llm_judge_base:'MAST_llm_judge_pipeline', human_kappa_baseline:0.88, llm_judge_kappa:0.77, calibration_loop:required}` — judge_prompt.txt + modes.json(MAST+IS 분류) + scorer.py(CLI+lib) + labeled_outcomes.jsonl로 구성.

---

## C. both

### 10-2-2: Failure-cause-aware retry policy
- artifact_type: skill
- tier: A
- portability: 4
- depends_on: [10-1-0]
- 분류 사유: mode→action 결정 테이블 + backoff 곡선은 skill(순수 함수)로 wrap 가능하지만, 실제 retry 실행은 harness의 retry hook(LangGraph RetryPolicy, Temporal retry_policy)에 개입해야 하므로 harness 확장도 필수 — C의 4 기준 모두 충족.
- 선행 의존성: 10-1-0(severity quantifier)이 선행되어야 mode별 라우팅 입력으로 활용 가능. 10-1-0은 동일 카테고리 내 의존성으로 같은 평가 묶음에서 함께 빌드.
- 구현 참고: `skill/cause-aware-retry-router{inputs:[trace, mast_classification], outputs:[retry_decision, dlq_route, prompt_template, backoff_curve], mode_to_strategy_table:required, langgraph_bridge:'RetryPolicy(max_attempts, backoff_factor, error_handler)', temporal_bridge:'ModelActivityParameters(start_to_close_timeout, retry_policy)'}` — modes_to_actions.json + policy_runner.py + harness_adapters/{langgraph,langchain,temporal}.py.

### 10-3-4: Dead-letter queue with retry envelope
- artifact_type: skill
- tier: A
- portability: 5
- depends_on: [10-2-2, 10-4-5]
- 분류 사유: 7필드 envelope 스키마 + pluggable sink는 skill로 wrap 가능(pluggable I/O, ~500 LOC)이지만, terminal-failure 콜백에 hook을 걸어야 실제 DLQ가 채워지므로 harness hook이 필요 — C의 4 기준 모두 충족(skill wrapper + harness hook 조합).
- 선행 의존성: 10-2-2(retry policy)와 10-4-5(audit trail envelope)에 의존. 양쪽 모두 동일 카테고리 내에서 선행 빌드 필요. cat10_meta build_order에서 "10-04-05 → 10-02-02 → 10-03-04" 순서로 명시.
- 구현 참고: `skill/dlq-envelope-stamper{inputs:[non_recoverable_event, retry_state], outputs:[dlq_envelope, replay_pointer], envelope_schema:{timestamp, original_input_hash, error_class, attempt_count, last_state_hash, decision, decision_reason}, backends:['PostgreSQL','S3','Kafka','SQLite']}` — envelope_schema.json + dlq_writer.py(pluggable sink) + dlq_query_cli.py + harness_terminal_hooks/{langgraph,langchain,openai_agents,temporal}.py.

### 10-4-5: Audit trail for irreversible actions
- artifact_type: hybrid (per-project) / standard (per-cat10_meta / manifest)
- tier: A
- portability: 5
- depends_on: []
- 분류 사유: RFC8785 JCS 스키마 + Ed25519 signer + pluggable sink는 순수 라이브러리(skill A 기준 충족)이지만, hash-chained 기록을 위해 harness의 pre-action hook이 필요 — 또한 스키마 자체는 standard로 별도 정의물. minimal core(signer+CLI verifier)는 skill, full integration은 harness로 두 형태 모두 자연스러움 → C.
- 선행 의존성: 없음. cat10_notes에서 "highest-leverage build"로 명시, oracle/replay/idempotency의 foundation.
- 구현 참고: `standard/audit-trail-envelope-v1{schema:'RFC8785_JCS', chain:'SHA-256', signature:'Ed25519', merkle_tree:'RFC6962', anchor:'Rekor_transparency_log', fields:[record_id, timestamp, agent_id, agent_version, session_id, action_type, action_detail, outcome, trust_level, parent_record_id, prev_hash, record_phase], compliance:['EU_AI_Act_Art12','SOC2_TSC','ISO_IEC_42001','PCI_DSS_v4.0.1']}` — aat_schema.json + audit_log.py + verify_cli.py + harness_hooks/{langgraph,openai_agents,openhands,temporal}.py.

### 10-5-6: Effect verification oracle cross-harness
- artifact_type: harness (per-project) / skill (per-cat10_meta)
- tier: A
- portability: 4
- depends_on: [10-4-5] (per-cat10_meta/manifest) / [12-XX-cross-harness-adapter] (per-project)
- 분류 사유: 시나리오 runner + world-state capture는 skill(테스트 함수)로 wrap 가능하지만, target harness runtime 내부에서 sandbox를 spawn해 tool을 실행해야 하므로 harness 확장이 필수 — 또한 per-harness sandbox API 차이로 adapter가 단순하지 않음(1,000+ LOC 추정). C의 4 기준 모두 충족.
- 선행 의존성: cat10_meta 기준 10-4-5(audit trail envelope), per-project 기준 12-XX-cross-harness-adapter. 두 의존성 모두 동일 평가 묶음에서 빌드 순서 관리 필요. cat10_notes build_order는 10-4-5 → 10-5-6 순서.
- 구현 참고: `skill/cross-harness-effect-oracle{inputs:[scenario, tool_spec, sandbox_config], outputs:[world_state_delta, harness_parity_report], harness_adapters:['langgraph','openhands','openai_agents','temporal'], external_effect_capture:['stripe_charge_id','sendgrid_message_id','filesystem_diff']}` — scenarios/{refund,email,file_rotate}/ + oracle_core.py + harness_adapters/{langgraph,openai_agents,openhands}_adapter.py + report_generator.py.

---

## D. neither

### 10-6-7: Cross-harness effect replay bench
- artifact_type: protocol (per-cat10_meta/manifest) / harness (per-project)
- tier: A
- portability: 3
- depends_on: [10-5-6]
- 분류 사유: 본질이 cross-harness replay 어댑터 + 비교 벤치마크 환경(시나리오 suite + harness replay 어댑터 + harness_parity_report 생성기)이며, 4개 harness(LangGraph time-travel, OpenAI Sessions, OpenHands conversation persistence, Temporal workflow replay)의 replay semantics 차이가 어댑터 구현 복잡도를 1,000+ LOC 다중 모듈 수준으로 끌어올림. 또한 artifact_type이 protocol(벤치마크 환경 정의)로 분류되어 표준·벤치마크 의존(D의 4번 기준)에 해당. 10-5-6(선행 oracle)과 cat12-cross-harness-adapter 양쪽 의존 + 외부 harness runtime 의존 → 평가 가능한 reference impl이 자급되지 못함.
- 선행 의존성: 10-5-06(oracle)이 baseline world-state delta를 제공해야 replay 비교 기준선이 성립. cat10_notes build_order에서 "마지막 빌드"로 명시. cat12-cross-harness-adapter도 함께 필요 — 둘 다 미구현.
- 구현 참고: `protocol/cross-harness-replay-bench{inputs:[scenario, replay_target_harness], outputs:[replay_diff, harness_parity, regression_flag], adapters:['langgraph_time_travel','openai_sessions','openhands_conversation_persistence','temporal_workflow_replay'], external_effect_capture:required, version_drift_detection:required}` — replay_orchestrator.py + harness_replay_adapters/{langgraph,openai_agents,openhands,temporal}.py + scenario_suite/(oracle 공유) + upgrade_diff_report.md generator. 단, 본질이 벤치마크 환경이므로 reference benchmark dataset/replay oracle suite가 외부 자원으로 필요.

---

## 요약 표

| ID | 이름 | tier | artifact_type | 분류 | 사유 한 줄 |
|---|---|---|---|---|---|
| 10-01-00 | Failure Mode Severity Quantifier | A | skill | A | 순수 점수 함수(LLM-judge + calibration), 표준 I/O, 단일 책임 — A의 5기준 충족 |
| 10-02-02 | Failure-cause-aware retry policy | A | skill | C | mode→action 결정 테이블은 skill, 실제 retry 실행은 harness hook 필수 |
| 10-03-04 | Dead-letter queue with retry envelope | A | skill | C | envelope 스키마+sink는 skill, terminal-failure hook은 harness 필요 |
| 10-04-05 | Audit trail for irreversible actions | A | hybrid/standard | C | signer+verifier CLI는 skill, pre-action hook은 harness, 스키마는 standard |
| 10-05-06 | Effect verification oracle cross-harness | A | harness/skill | C | 시나리오 runner는 skill, harness sandbox spawn은 harness — 둘 다 자연스러움 |
| 10-06-07 | Cross-harness effect replay bench | A | protocol/harness | D | 본질이 cross-harness 벤치마크 환경 + 1,000+ LOC 다중 어댑터 + protocol 표준 |