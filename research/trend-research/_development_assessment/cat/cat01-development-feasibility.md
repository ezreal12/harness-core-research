# Category 01 — 의도/Goal/Intent

총 8개 프로젝트. 4분류 결과:
- A. skill-development-feasible: 5개
- B. harness-development-feasible: 1개
- C. both: 1개
- D. neither: 1개

---

### 01-1-0: 의도-행동 provenance 봉투 — "intent-to-action provenance envelope"
- artifact_type: protocol
- tier: A
- portability: 4
- hub_effort: 3
- depends_on: []
- **classification: C**
- rationale: 본질이 RFC8785+SHA-256 해시체인 프로토콜이지만 verifier는 표준 JSON I/O skill로 wrap 가능하고, 본격 도입은 summary/memory/sub-agent/tool 경계에 hook이 필요하므로 A+B 모두 자연스러움 (CRITERIA의 C 예시 인용).
- dependency_note: depends_on=[] 이므로 선행 cat01 프로젝트 없이 자기 완결적으로 진행 가능.
- implementation_hint: `{name: 'intent-action-envelope', schema: 'RFC8785-canonicalized JSON', chain: 'sha256-hash-chain', fields: [intent_unit_id, constraints, priority, prev_hash, sig], verifier_outputs: [preservation_rate, modified_units]}` — 봉투 canonicalize/서명/체인 검증기를 skill로, 봉투를 trajectory 노드에 부착하는 후크를 harness 확장으로.

### 01-1-1: 장기 세션 의도 드리프트 계측기 — "intent drift meter"
- artifact_type: skill
- tier: A
- portability: 4
- hub_effort: 4
- depends_on: ["01-1-0"]
- **classification: A**
- rationale: 단일 책임 scorer(turn_embeddings + ground_truth_intent → divergence_series + regrounding_trigger), 표준 JSON I/O, 다른 하네스 코드를 건드리지 않는 외부 호출형 — A 5개 기준 모두 충족.
- dependency_note: depends_on=["01-1-0"] 은 동일 cat01의 C 프로젝트로 자체 개발 가능하므로 선행성 확보됨.
- implementation_hint: `{name: 'intent-drift-meter', inputs: [turn_embeddings, ground_truth_intent], outputs: [divergence_series, drift_gradient, regrounding_trigger], metrics: [jaccard, embedding_distance], policies: [never|always|threshold]}` — per-turn 점수 함수 + 임계치 정책 평가기.

### 01-2-5: 삼치 불확실성 기반 실행 게이트 — "indeterminacy gate"
- artifact_type: harness
- tier: A
- portability: 4
- hub_effort: 3
- depends_on: ["01-1-0"]
- **classification: B**
- rationale: `hook: 'pre_tool_call'` 명시로 하네스 pre-call 단계에 개입해야 실행 게이트가 동작하고, OOB 승인 라우팅까지 표준 skill I/O로 표현 불가 — B 기준 1·5 충족 (CRITERIA의 B 예시 인용).
- dependency_note: depends_on=["01-1-0"] 은 동일 cat01의 C 프로젝트로 선행성 확보됨.
- implementation_hint: `{name: 'indeterminacy-gate', hook: 'pre_tool_call', classifier: 'IbrahimTIF', threshold_default: 0.7, thresholds: [0.5, 0.7, 0.9], outputs: [execute|hold|approve_oob], envelope_input: '01-1-0'}` — harness module + pre_tool_call hook + OOB dispatcher.

### 01-2-6: 사양 커버리지 대 안전 커버리지 격차계 — "spec-vs-safety coverage gap meter"
- artifact_type: standard
- tier: A
- portability: 5
- hub_effort: 4
- depends_on: ["01-1-0"]
- **classification: A**
- rationale: spec_doc → functional_pct/safety_pct/gap 시계열을 산출하는 단일 책임 분석기로 JSON I/O만으로 동작(spec_kit_adapter는 입력 파서일 뿐), 100~1,000 LOC — A 기준 모두 충족; cat01_meta의 example_skills에 명시됨.
- dependency_note: depends_on=["01-1-0"] (cat01 내 C 프로젝트) 선행성 확보됨.
- implementation_hint: `{name: 'spec-safety-gap-meter', inputs: [spec_doc], outputs: [functional_pct, safety_pct, gap], counters: {functional: int, non_functional: int}, harness_adapters: [pi, hermes, spec-kit], refinement_step: int}` — spec 파서 + functional/non-functional 분류 + 정제 단계별 카운터 추적기.

### 01-3-10: Cross-Task Metacognitive State Vector (MSV) 벤치마크
- artifact_type: standard
- tier: A
- portability: 5
- hub_effort: 3
- depends_on: []
- **classification: D**
- rationale: artifact_type=standard 이며 본질이 5차원 × 4 task family 벤치마크 데이터셋과 측정 절차 — reference impl 없이 task 데이터셋·주석자 절차에 의존하므로 D 기준 2·3·5 충족.
- dependency_note: depends_on=[] 이지만 표준/벤치마크 본질이라 self-implementation이 아니라 외부 reference set 준비가 선결.
- implementation_hint: `{name: 'cross-task-msv-benchmark', dimensions: [emotional, correctness, experience_match, conflict_awareness, problem_importance], task_families: [code, web, data_analysis, multimodal], outputs: [msv_vector, cross_task_invariance, act_dont_act_gap]}` — 4개 작업 계열 데이터셋 + 5차원 채점 루브릭 + cross-task invariance 계산 절차.

### 01-3-11: Discover vs Ask 사용자 경험 비대칭성 분리 평가
- artifact_type: protocol
- tier: A
- portability: 4
- hub_effort: 3
- depends_on: []
- **classification: A**
- rationale: 시나리오 + 사용자 시뮬레이터 로그 → behavior_change_delta/intent_settling_time/satisfaction_delta/rubric을 산출하는 점수 함수로, JSON I/O + 외부 호출만으로 단일 책임 수행 — A 기준 충족; protocols 중 본질이 평가 절차 정의라 skill wrapper로 자연스러움.
- dependency_note: depends_on=[] 이며 user_simulator와 sycophancy_pipeline은 외부 라이브러리(DiscoverLLM, 3-agent sycophancy)에 의존하나 scoring function 자체는 자체 구현 가능.
- implementation_hint: `{name: 'discover-vs-ask-eval', modes: [discover, ask], user_simulator: 'DiscoverLLM-hierarchy', behavior_metrics: [intent_settling_time, refinement_stops, satisfaction_delta], sycophancy_pipeline: '3-agent'}` — 로그 입력 → 모드별 행동 메트릭 산출기 + sycophancy 3-agent 보조 호출.

### 01-4-15: Open-Ended Completion Grading — 인간 검증 의존 탈피
- artifact_type: skill
- tier: S
- portability: 4
- hub_effort: 4
- depends_on: ["01-4-16"]
- **classification: A**
- rationale: rubric 3-5d + agent_output → dimension_scores/total_score/rationale + Cohen kappa 보정 루프 단일 책임 채점기, Inspect AI scorer 슬롯에 plug-in — A 5개 기준 모두 충족 (CRITERIA의 직접 인용은 없으나 형태 정확히 일치).
- dependency_note: depends_on=["01-4-16"] 은 cat01 내 A 프로젝트로 선행성 확보됨.
- implementation_hint: `{name: 'open-ended-rubric-grader', inputs: [agent_output, rubric: 3-5d], outputs: [dimension_scores, total_score, rationale], scorer_class: 'InspectAIModelGradedScorer', calibration: 'cohens_kappa_loop'}` — model-graded scorer + 보정 루프 wrapper.

### 01-4-16: Corrupt-Success 정량 분류기 + Inspect AI Scorer 통합
- artifact_type: skill
- tier: S
- portability: 4
- hub_effort: 4
- depends_on: []
- **classification: A**
- rationale: trajectory → corrupt_success_score + 4축 axis_scores를 산출해 Inspect AI scorer 슬롯에 plug-in하는 단일 책임 분류기, 표준 JSON I/O, 다른 하네스 코드 미수정 — A 5개 기준 모두 충족 (CRITERIA의 직접 인용은 없으나 9-3-X quality telemetry skill 예시와 같은 형태).
- dependency_note: depends_on=[] (per_project 파일 기준) 이므로 자기 완결적으로 개발 가능.
- implementation_hint: `{name: 'corrupt-success-classifier', inputs: [trajectory], outputs: [corrupt_success_score: float, axis_scores: {utility, efficiency, interaction, integrity}], scorer_class: 'InspectAI4AxisClassifier', training_data: 540}` — 4축 분류 모델 + Inspect AI adapter.

---

## 요약 표

| ID | 이름 | tier | artifact_type | 분류 | 사유 한 줄 |
|---|---|---|---|---|---|
| 01-1-0 | 의도-행동 provenance 봉투 | A | protocol | C | 프로토콜이지만 verifier는 skill, 본격 도입은 harness hook 필요 |
| 01-1-1 | 장기 세션 의도 드리프트 계측기 | A | skill | A | 단일 책임 drift scorer, 표준 JSON I/O로 외부 호출만 |
| 01-2-5 | 삼치 불확실성 기반 실행 게이트 | A | harness | B | pre_tool_call hook·OOB 라우팅에 harness 개입 필수 |
| 01-2-6 | 사양 커버리지 대 안전 커버리지 격차계 | A | standard | A | spec_doc → coverage/gap 시계열 단일 책임 분석기, JSON I/O |
| 01-3-10 | Cross-Task MSV 벤치마크 | A | standard | D | 5차원 × 4 task family 벤치마크 데이터셋/절차 본질 |
| 01-3-11 | Discover vs Ask 비대칭성 분리 평가 | A | protocol | A | 로그 → 행동 메트릭 점수 함수, single-responsibility scorer |
| 01-4-15 | Open-Ended Completion Grading | S | skill | A | rubric 입력 → 3-5d score + Cohen kappa, Inspect AI scorer plug-in |
| 01-4-16 | Corrupt-Success 정량 분류기 | S | skill | A | trajectory → 4축 corrupt-success 점수, Inspect AI scorer plug-in |
