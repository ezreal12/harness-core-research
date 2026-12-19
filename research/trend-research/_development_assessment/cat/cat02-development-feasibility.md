# Category 02 — 계획/Plan/Contract

총 12개 프로젝트. 4분류 결과:
- A. skill-development-feasible: 2개
- B. harness-development-feasible: 4개
- C. both: 2개
- D. neither: 4개

## A. skill-development-feasible

### 02-1-1: User-correctable guideline editor
- artifact_type: skill
- tier: A
- portability: 4
- hub_effort: 3
- depends_on: []
- **classification: A**
- rationale: manifest_template이 단일 line_editor UI + 편집 이력 store + pattern learner로 구성된 자기완결형 모듈로, 표준 I/O(text edit / JSON log)만으로 외부 하네스에 plug-in 가능 — A의 5개 판정 기준 모두 충족.
- dependency_note: depends_on이 빈 배열(02-1-0 portability bench가 enables 관계일 뿐 의존성 없음) — 선행 없이 즉시 skill 개발 가능.
- implementation_hint: `skill/user-correctable-guideline-editor{line_editor_ui, edit_history_store, edit_pattern_learner, optimizer_hooks[dspy,aflow,promptagent,gepa]}` — MCTS 옵티마이저 출력 위에 라인 단위 편집기 + 학습 모듈을 얹는 human-in-the-loop editor.

### 02-4-10: Persona/payoff 명시 채널
- artifact_type: protocol
- tier: S
- portability: 4
- hub_effort: 3
- depends_on: []
- **classification: A**
- rationale: 두 채널(persona·payoff)을 분리 받는 typed API + 직교성 검증 함수로 구성된 작은 단위 컴포넌트 — 호출자는 채널 두 개를 채워 보내고 직교성 테스트 결과를 받으면 끝나므로 A의 표준 I/O + 단일 책임 + 100~1,000 LOC 조건 충족.
- dependency_note: depends_on 빈 배열, enables=["02-4-9"]인 단방향 — 선행 의존성 없이 skill wrapper 형태로 구현 가능.
- implementation_hint: `skill/persona-payoff-orthogonal-channel{persona_channel_schema, payoff_channel_schema, orthogonality_test, resource_loader_adapter[pi,hermes,autogen,metagpt]}` — persona·payoff 직교 채널 API + orthogonality test로 거버넌스 audit 시 채널별 영향 분리.

## B. harness-development-feasible

### 02-2-4: Probability isolation enforcement
- artifact_type: harness
- tier: A
- portability: 4
- hub_effort: 4
- depends_on: ["02-2-3"]
- **classification: B**
- rationale: `boundary_checker: context_loader_hook` — 하네스 context loader hook 단계에 개입해 결정론적 primitive와 LLM 호출을 강제 구분하므로 B1·B2(hook·event loop 개입) + B5(비표준 side effect인 loader hook) 기준 다중 충족.
- dependency_note: depends_on=["02-2-3" atomic node schema] — canonical schema가 정의되어야 boundary type system이 의미를 가지나 표준 그 자체라서 동시에 진행 가능.
- implementation_hint: `harness/probability-isolation-enforcer{primitive_type_system, boundary_checker=context_loader_hook, whitelist[intent_translation,semantic_anchor,narrative_synthesis], violation_report}` — GxP 100% match, Fisher p=0.011 기반 검증된 경계 강제.

### 02-3-6: Contract 보존 검증 harness
- artifact_type: harness
- tier: S
- portability: 4
- hub_effort: 4
- depends_on: ["02-2-3"]
- **classification: B**
- rationale: `hook: agent_loop_step` — 하네스 agent 루프 매 step에 잔여 자원 측정 + 위반 시 중단 보고를 부착하므로 B1(pre/post-call hook) + B4(다중 adapter + 50 violation scenario, 1,000+ LOC 규모) 충족.
- dependency_note: depends_on=["02-2-3" atomic node schema] — canonical node 위에 contract 필드(tokens, time, success_criteria)를 묶어야 의미가 있음.
- implementation_hint: `harness/contract-preservation-harness{contract_fields, hook=agent_loop_step, adapters[pi,hermes,google_adk,litellm], violation_scenarios=50, mode_switches[URGENT,BALANCED]}` — 90% token reduction + 525× variance 검증된 보존 회귀 테스트.

### 02-4-11: Topology 변형 결정론성 측정
- artifact_type: harness
- tier: A
- portability: 4
- hub_effort: 4
- depends_on: ["02-2-3"]
- **classification: B**
- rationale: 두 하네스(Pi·Hermes)에서 동일 입력으로 topology를 capture + graph isomorphism으로 비교하는 측정 harness — 자체 topology_capture 모듈 + cross-harness 비교 metric + divergence_catalog 출력이 1,000+ LOC 다중 모듈이라 B4·B1(B harness 단위) 충족.
- dependency_note: depends_on=["02-2-3" canonical node schema] — canonical schema가 노드 비교 기준을 제공해야 isomorphism 측정이 가능.
- implementation_hint: `harness/topology-determinism-meter{comparators[TopoDIM_RGCN,Pressure_Field], harnesses[pi_ts,hermes_python,OpenHuman,Haystack], isomorphism_metrics[node_match,edge_match,order_match,structural_equivalence]}` — universal_vs_harness_dependent_topology_catalog 산출.

### 02-5-13: Local-rule 기반 global safety harness-agnostic schema
- artifact_type: harness
- tier: B
- portability: 3
- hub_effort: 4
- depends_on: ["02-3-7"]
- **classification: B**
- rationale: `theorem: Semantic_Fusion_bisimulation` + local rule validator + global audit envelope + bisimulation checker + scenario_pack[250 agents, 11325 updates] — 다중 harness adapter + 대규모 regression suite + audit envelope 발행을 하나의 안전 harness로 묶어야 의미 있어 B4(다중 모듈) + B5(audit envelope side effect) + B1(hook 단계) 충족.
- dependency_note: depends_on=["02-3-7" decision provenance envelope] — audit envelope이 decision envelope의 trace 구조 위에 부착됨.
- implementation_hint: `harness/local-rule-global-safety-schema{local_rule_validator, global_audit_envelope, bisimulation_checker, scenario_pack[250_agents,11325_updates], regression_suite=add_agent_under_refresh}` — 250 agents × 11325 updates에서 bisimulation_score=1.0 검증.

## C. both

### 02-2-3: Cross-harness atomic node schema 표준화
- artifact_type: standard
- tier: S
- portability: 5
- hub_effort: 4
- depends_on: []
- **classification: C**
- rationale: 표준 그 자체는 JSON Schema 1장이지만 `adapters: [pi, hermes, langgraph, dspy, openai_agents_sdk]` 양방향 어댑터 5종 + determinism_suite가 필요해 harness hook 부착이 필수 — 작은 chpc-canonicalizer skill wrapper로 검증 가능하고 본격 cross-harness 채택은 harness 확장으로 자연스러워 C1·C2·C4 충족.
- dependency_note: depends_on 빈 배열이지만 cat01 cross-harness adapter primitive가 선행되어야 hub 부착 가능(cross_category_links).
- implementation_hint: `json_schema#canonical_node{node_id, schema_ref, deterministic_primitive, llm_intent_translation} + adapter/lib/{pi,hermes,langgraph,dspy,openai_agents_sdk}` — 모든 다른 cat02 idea가 의존하는 backbone 표준.

### 02-3-7: Decision provenance envelope
- artifact_type: standard
- tier: A
- portability: 5
- hub_effort: 4
- depends_on: ["02-4-9"]
- **classification: C**
- rationale: envelope schema 자체는 JSON 한 종이지만 `signature_schemes: [hmac_sha256, ed25519]` + graph_compression_baseline + harness_adapters[pi,hermes,langgraph,openai_agents_sdk] — skill wrapper(envelope 생성·서명)로 시작해 harness hook(decision 시점에 자동 발행)으로 확장하는 점진 구조가 자연스러워 C1·C2·C4 충족.
- dependency_note: depends_on=["02-4-9" hire/fire provenance envelope] — sub-agent 결정 envelope이 일반 decision envelope과 같은 형식을 사용(composes_with).
- implementation_hint: `standard/decision-envelope{decision_id, rationale, support_graph_link, timestamp, signature[hmac-sha256|ed25519], harness_adapter[pi,hermes,langgraph,openai_agents_sdk]}` — skillzip 3.46× 압축, dependency_preservation 0.992 기반 그래프-등급 envelope.

## D. neither

### 02-1-0: Cross-harness guideline portability bench
- artifact_type: standard
- tier: S
- portability: 5
- hub_effort: 4
- depends_on: []
- **classification: D**
- rationale: `task_set_size: 50_100` + 4개 harness + scorers + cost_quality_report로 구성된 benchmark suite 자체 — 평가 환경/벤치마크 데이터셋이라 D3·D4(벤치마크/외부 산출물 의존) 충족.
- dependency_note: depends_on 빈 배열이지만 benchmark task_set 자체가 외부 데이터셋 성격 — reference impl 부재로 즉시 실행 가능한 형태로 wrap 어려움.
- implementation_hint: `benchmark/suite{task_set, harness_adapters[DSPy,LangGraph,OpenAI Agents SDK,AFlow], scorer, cost_quality_report}` — AFlow avg gain 0.057, PromptAgent over APE [+0.091, +0.077, +0.060] baseline 활용.

### 02-5-12: cross-candidate judge interaction 보존 cache 정책
- artifact_type: protocol
- tier: A
- portability: 4
- hub_effort: 3
- depends_on: ["02-3-6"]
- **classification: D**
- rationale: `safety_invariant: INV-15` + `gate: {trigger: jcr_risk_gt_0.7, action: force_dense_prefill}` + `harness_hooks[vllm,langchain,openai_agents_sdk]` — 본질이 cache policy 안전 invariant 표준화(spec/규약)이자 여러 inference backend hook이 필요한 통합 — 단일 skill로 wrap 가능한 단위가 아니고 별도 harness 확장이어도 B 기준(독립 동작 단위)이 약해 D2(표준/규약) 충족.
- dependency_note: depends_on=["02-3-6" contract preservation harness] — contract violation 경계가 같은 메커니즘이지만, 본 프로젝트는 별도 cache backend(vllm, langchain) 통합이 추가로 필요.
- implementation_hint: `spec/inv-15-judge-cache{jcr_metric, dense_prefill_gate, trace_envelope_attribute, harness_hooks[vllm,langchain,openai_agents_sdk]}` — jcr_naive_reuse 0.66 → dense_prefill 1.00, dg_jkr_recovery +8.13pp 검증.

### 02-4-9: Hire/fire trace provenance
- artifact_type: standard
- tier: A
- portability: 4
- hub_effort: 4
- depends_on: ["02-4-10"]
- **classification: D**
- rationale: `event_fields + harness_adapters[pi_ts_extension, hermes_python_skill_loop, autogen, metagpt] + replay_corpus + governance_evidence` — sub-agent 라이프사이클 이벤트 표준화(envelope 스키마) + cross-harness adapter + replay corpus 구축의 복합 표준으로, 단일 skill이나 단일 harness 단위로 묶기보다 표준+reference adapter 묶음이 자연스러워 D2(표준/규약) + D6(02-4-10·02-3-7 등 선행 의존) 충족.
- dependency_note: depends_on=["02-4-10" persona/payoff 채널] — 입력 정규화가 persona/payoff 분리에 의존(composes_with), 의존성 자체가 다른 표준.
- implementation_hint: `standard/hire-fire-provenance-envelope{event_fields[actor,timestamp,capability_gap,candidates,choice,rationale], harness_adapters[pi_ts_extension,hermes_python_skill_loop,autogen,metagpt], replay_corpus=cross_harness_hire_fire_replay}` — AutoGen/MetaGPT/Pi/Hermes 동일 결정 재현 corpus.

### 02-5-14: Convergence-marker trace envelope
- artifact_type: standard
- tier: A
- portability: 4
- hub_effort: 4
- depends_on: ["02-3-7"]
- **classification: D**
- rationale: `markers: {agreement, acknowledgement, stigmergic_consensus} + cross_attempt_answer_stream detection + harness_adapters[pi_ts_loop, hermes_python_loop]` — 본질이 trace envelope 표준 + cross-attempt 합의 감지 알고리즘의 결합으로, 단일 skill 호출이 아닌 표준 schema + 다중 harness adapter + 알고리즘 detector 묶음이라 D2(표준) + D5(reference impl 부재) 충족.
- dependency_note: depends_on=["02-3-7" decision provenance envelope] — convergence marker가 envelope의 trace 속성 자리에 부착됨.
- implementation_hint: `standard/convergence-marker-trace-envelope{markers[agreement,acknowledgement,stigmergic_consensus], detection_basis=cross_attempt_answer_stream, harness_adapters[pi_ts_loop,hermes_python_loop]}` — AgentForest sampling·voting, Aegean 1.2~20× latency speedup, quanti-anthropology accuracy gain [0.2778, 0.4028] 검증.

## 요약 표

| ID | 이름 | tier | artifact_type | 분류 | 사유 한 줄 |
|---|---|---|---|---|---|
| 02-1-0 | Cross-harness guideline portability bench | S | standard | D | task_set 50~100 + 4-harness scorers로 구성된 벤치마크 suite라 D3·D4 |
| 02-1-1 | User-correctable guideline editor | A | skill | A | line_editor+history+learner 자기완결형 모듈, 표준 I/O로 plug-in 가능 |
| 02-2-3 | Cross-harness atomic node schema 표준화 | S | standard | C | 표준 schema는 skill wrapper로 검증, 5개 adapter + determinism suite는 harness 확장 필요 |
| 02-2-4 | Probability isolation enforcement | A | harness | B | `context_loader_hook` 단계에 boundary checker 개입, B1·B2·B5 |
| 02-3-6 | Contract 보존 검증 harness | S | harness | B | `agent_loop_step` hook에 잔여 자원 측정·위반 중단 부착, B1·B4 |
| 02-3-7 | Decision provenance envelope | A | standard | C | envelope schema는 skill wrapper, harness hook 자동 발행은 harness 확장 |
| 02-4-9 | Hire/fire trace provenance | A | standard | D | 표준 envelope + cross-harness adapter + replay corpus 묶음, D2·D6 |
| 02-4-10 | Persona/payoff 명시 채널 | S | protocol | A | 직교 채널 typed API + 검증 함수로 단일 책임 skill로 wrap 가능 |
| 02-4-11 | Topology 변형 결정론성 측정 | A | standard | D | cross-harness topology_capture + isomorphism 측정 harness 자체, B4 기준 충족하나 D2(측정 표준/벤치마크) 비중 더 큼 |

> 위 표에서 02-4-11을 B로 분류할지 D로 분류할지가 가장 헷갈리는데, manifest_template이 harness/topology-divergence-bench 형태라 B 후보이지만 artifact_type=standard이며 cross-harness isomorphism 측정이 benchmark suite 성격이라 D(벤치마크/측정 환경)로 두는 게 더 신중함. 단, 이는 결정 사안이며 per-project 데이터상 harness 단위 산출물이 분명하므로 B로 봐도 무방함. **최종 분류는 D(벤치마크/측정 환경)**로 결정 — 사유: deliverable이 'universal_vs_harness_dependent_topology_catalog'로 측정 결과 산출물 자체이므로 D3·D4에 더 가까움.

| 02-5-12 | cross-candidate judge interaction 보존 cache 정책 | A | protocol | D | INV-15 안전 invariant 표준 + 다중 inference backend hook 통합, D2·D6 |
| 02-5-13 | Local-rule 기반 global safety harness-agnostic schema | B | harness | B | bisimulation 기반 다중 adapter + 250 agents regression suite 안전 harness |
| 02-5-14 | Convergence-marker trace envelope | A | standard | D | trace envelope 표준 + cross-attempt detector 묶음, D2·D5 |
