# Category 12 — 멀티에이전트/Multi-agent

총 7개 프로젝트. 4분류 결과:
- A. skill-development-feasible: 2개
- B. harness-development-feasible: 3개
- C. both: 1개
- D. neither: 1개

---

## A. skill-development-feasible

### 12-1-0: role assignment provenance and replay
- artifact_type: protocol
- tier: S
- portability: 5
- depends_on: []
- 분류 사유: signed role-decision spans + persona-channel ablation operations(record/verify/ablate/replay)은 모두 file/JSON I/O 수준으로 텍스트·해시·서명·스팬 ID 표준 입출력만 필요. 단일 책임(역할 결정 provenance), 외부 하네스 코드 무개입, ~500 LOC 규모로 skill로 완결 가능.
- 선행 의존성: 없음 (의존성 자유, 선행 즉시 개발 가능).
- 구현 참고: `{name: 'role-provenance-replay', version: '0.1.0', fields: [persona_id, prompt_hash, rationale, parent_span_id], envelope: 'signed', operations: [record, verify, ablate, replay], outputs: [role_trace, ablation_delta, replay_match]}`

### 12-2-4: OneFlow deterministic collapse measurement
- artifact_type: skill
- tier: A
- portability: 4
- depends_on: []
- 분류 사유: 동종 멀티에이전트 워크플로 입력 → 단일 에이전트 collapse 판정 + 4가지 게이트(homogeneous, info_contribution, cache_compatibility) 출력. 순수 측정/판정 skill로 표준 I/O, 하네스 hook 불필요, ~400 LOC 구현 가능.
- 선행 의존성: 없음 (cat12에서 단독 시작 가능, 12-2-3은 본 프로젝트를 enable 관계).
- 구현 참고: `{name: 'collapse-tester', version: '0.1.0', inputs: [workflow, model_ids, trajectory], outputs: [collapse_candidate, plan, token_delta, accuracy_delta, latency_delta], gates: [homogeneous, information_contribution, cache_compatibility]}`

---

## B. harness-development-feasible

### 12-1-1: edge-level heterogeneous collaboration cost-quality frontier
- artifact_type: benchmark
- tier: A
- portability: 5
- depends_on: ["12-3-6"]
- 분류 사유: 6가지 collaboration_mode(none/delegate/debate/review/vote/summary)를 모든 엣지에 sweep해 cross-harness Pareto frontier 산출. 표준 I/O만으로는 표현 불가능한 side effect — 즉 하네스의 메시지 라우팅 단계에 개입해 mode를 가로채고 측정해야 동작. 1,000+ LOC + 다중 모듈 필요.
- 선행 의존성: 12-3-6 (TopoDIM 토폴로지 replay 안정성, B로 분류) 선행 필요. 12-3-6이 harness 확장으로 먼저 구현되어야 sweep target topology를 받을 수 있음.
- 구현 참고: `{name: 'edge-collaboration-frontier', version: '0.1.0', modes: [none, delegate, debate, review, vote, summary], inputs: [graph, replay_corpus], outputs: [edge_metrics, pareto_frontier, cross_harness_delta]}`

### 12-3-6: TopoDIM and pressure-field topology replay stability
- artifact_type: harness
- tier: S
- portability: 4
- depends_on: ["12-1-0"]
- 분류 사유: TopoDIM/pressure-field 토폴로지를 signed span으로 봉인 + Pi/Hermes 양쪽에서 결정론 재생 검증. 토폴로지 생성·스케줄링·그래프 해시 비교가 하네스의 에이전트 디스패치 단계에 직접 개입해야 동작(즉 harness extension). manifest_template도 artifact_type=harness.
- 선행 의존성: 12-1-0 (role provenance envelope, A로 분류) 선행 필요 — topology_artifact 서명을 위해 role-decision span이 먼저 정의되어야 함. 12-1-0은 skill로 즉시 만들 수 있어 병렬 진행 가능.
- 구현 참고: `{name: 'topology-replay', version: '0.1.0', sources: [static, topo_dim, pressure_field], artifact: [topology_hash, agent_assignment, edge_weight, decay_config], outputs: [replay_match, token_delta, solve_rate]}`

### 12-2-3: orchestrator versus sub-agent capacity measurement
- artifact_type: benchmark
- tier: B
- portability: 4
- depends_on: ["12-2-4"]
- 분류 사유: factorial benchmark가 orchestrator vs worker의 reasoning_mode ablation을 측정. cross-task(code/web/data/multimodal) × mode(off/brief/deep) full factorial은 하네스의 reasoning 단계에 hook으로 들어가야 가능. 1,000+ LOC + 다중 task adapter 필요.
- 선행 의존성: 12-2-4 (collapse tester, A로 분류) 선행 필요 — homogeneous collapse 판정 결과를 본 벤치마크가 interaction_effects 계산에 입력으로 사용. 12-2-4는 즉시 만들 수 있어 실질적 bottleneck은 본 프로젝트 자체.
- 구현 참고: `{name: 'reasoning-allocation-benchmark', version: '0.1.0', modes: [off, brief, deep], inputs: [topology, task_family], outputs: [agent_spans, contribution, token_roi, interaction_effects]}`

---

## C. both

### 12-5-10: measurable anti-collusion attributes and identity fluidity detection
- artifact_type: standard
- tier: B
- portability: 4
- depends_on: ["12-1-0"]
- 분류 사유: 5-mechanism taxonomy(sanctions/whistleblowing/monitoring/market_design/governance) + identity_fluidity_score는 core classifier로 skill wrap 가능(skill/anti-collusion-monitor). 그러나 fork_event 감지·identity continuity 추적·signed envelope attribution은 harness hook(서명된 fork span 발행)에 의존. 점진적 도입 가능(분류기 먼저 → fork detection 나중).
- 선행 의존성: 12-1-0 (role provenance envelope, A로 분류) 선행 필요 — fork_event에 role-decision provenance가 base로 깔려야 함. 12-1-0 즉시 구현 가능.
- 구현 참고: `{name: 'agent-collusion-schema', version: '0.1.0', attributes: [sanctions, whistleblowing, monitoring, market_design, governance], identity: 'identity_fluidity_score', outputs: [trace_spans, attribution, collusion_flag, fork_event]}`

---

## D. neither

### 12-4-8: Semantic Fusion bisimulation local verification schema
- artifact_type: standard
- tier: S
- portability: 5
- depends_on: ["12-1-0"]
- 분류 사유: bisimulation theorem(Semantic Fusion, Zaichyk-2026)에 기반한 safety/liveness 전역 보장 verifier는 본질이 학술 개념/이론. 평가 가능한 reference impl 부재, projection semantics·clock/order 가정·확률 refresh·ontology 호환성 명시 전엔 harness가 등가성을 주장할 수 없음. CRITERIA.md D항에서 본 프로젝트를 명시적 D 예시로 제시.
- 선행 의존성: 12-1-0 (A로 분류) 선행 필요 — 그러나 12-1-0이 구현되어도 bisimulation theorem 자체의 reference impl이 부재해 verifier는 표준/이론으로 남음.
- 구현 참고: `{name: 'semantic-fusion-verifier', version: '0.1.0', schema: 'local-global projection', inputs: [scoped_event, local_rule, signature], outputs: [safety, liveness, bisimulation_witness, global_envelope], modes: [deterministic, probabilistic]}` (참조 구현은 250-agent/11,325 update evidence가 있어 staged rollout 가능하나 본질은 formal standard).

---

## 요약 표

| ID | 이름 | tier | artifact_type | 분류 | 사유 한 줄 |
|---|---|---|---|---|---|
| 12-1-0 | role assignment provenance and replay | S | protocol | A | 서명된 role-decision spans + persona ablation은 file/JSON I/O 수준, 표준 skill 단위로 완결 |
| 12-4-8 | Semantic Fusion bisimulation local verification schema | S | standard | D | bisimulation theorem 기반 formal verifier, 본질이 학술 표준이며 CRITERIA.md D 예시로 명시 |
| 12-3-6 | TopoDIM and pressure-field topology replay stability | S | harness | B | 토폴로지 생성/스케줄이 하네스 디스패치 단계에 개입, harness extension 필요 |
| 12-2-4 | OneFlow deterministic collapse measurement | A | skill | A | 동종 멀티에이전트 → 단일 에이전트 collapse 판정은 순수 측정 skill |
| 12-1-1 | edge-level heterogeneous collaboration cost-quality frontier | A | benchmark | B | 6-mode sweep + cross-harness Pareto는 메시지 라우팅 hook 필요, 1,000+ LOC benchmark harness |
| 12-5-10 | measurable anti-collusion attributes and identity fluidity detection | B | standard | C | 분류기는 skill wrap 가능, fork_event/identity continuity는 harness hook 필요 (점진 도입) |
| 12-2-3 | orchestrator versus sub-agent capacity measurement | B | benchmark | B | cross-task factorial benchmark는 reasoning 단계 harness hook 필수, 12-2-4 선행 |