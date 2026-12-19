# Category 15 — 관측/Observability

총 6개 프로젝트. 4분류 결과:
- A. skill-development-feasible: 1개
- B. harness-development-feasible: 2개
- C. both: 2개
- D. neither: 1개

---

## A. skill-development-feasible

### 15-2-3: Waste pattern catalog
- artifact_type: skill
- tier: A
- portability: 5
- depends_on: ["15-1-0"]
- 분류 사유: 순수 read-only detector 15종으로 trace 이벤트 입력 → waste findings + savings 출력. 단일 책임, 표준 I/O, 하네스 코드 비침습, ~수백 LOC 규모로 port-in 가능 (rubric A 5/5 충족). 다만 depends_on인 15-1-0 표준이 미구현 상태이므로, native trace 입력으로 우회 가능하나 cross-harness 합의 점수는 산출 불가.
- 선행 의존성: 15-1-0 (envelope 표준)이 자리잡으면 cross-harness 합의가 정확해지지만, 단일 하네스 trace에서 즉시 가동 가능.
- 구현 참고: `manifest_template = "skill.waste_pattern_catalog.detector.v1"` — 15+ 결정론적 detector(retry_loop, context_bloat, tool_fanout, model_overkill, latency_spike 등) + 4-regime classifier + savings_estimate 출력.

---

## B. harness-development-feasible

### 15-2-2: Cross-harness bottleneck detection oracle
- artifact_type: protocol
- tier: B
- portability: 4
- depends_on: ["15-1-0"]
- 분류 사유: 동일 trajectory를 N vendor 시스템에 동시 ingest → bottleneck span 추출·합의 점수 산출 (rubric B #5 — 표준 skill I/O로 표현 불가능한 side effect: 다중 vendor process spawn + network intercept + per-vendor adapter). reference oracle 구현 + 프로토콜 계약 정의로 구성되며, hub integration effort=3.
- 선행 의존성: 15-1-0 (envelope 표준)이 있어야 vendor 간 span 위치 비교가 안정화됨.
- 구현 참고: `manifest_template = "protocol.bottleneck_oracle.compare.v1"` — span_taxonomy [chain, llm, tool, retriever, parser, OpenInference-span, OTel-export], consensus_metric p95_alignment_score, vendor별 adapter 필요.

### 15-4-6: Cross-harness reproducibility benchmark
- artifact_type: harness
- tier: A
- portability: 2
- depends_on: ["15-1-0", "15-2-K"]
- 분류 사유: sandboxed task runner + replay engine + W3C trace-context stitching + checkpoint capture가 필요하며, harness release pipeline에 gating hook으로 개입해야 의미 발생 (rubric B #1·#2·#4 — 1,000+ LOC + multi-module + harness hook). portability 2, hub_integration_effort 5로 명시.
- 선행 의존성: 15-1-0 (envelope 표준) + 15-2-K(replay 관련 선행). manifest에서는 15-02-K로 표기되어 있으나 cat15 6개 프로젝트 중 정확한 매칭은 모호 (meta에는 15-2-3 waste catalog가 depends에 등장 — 매니페스트/메타 간 표기 불일치).
- 구현 참고: `manifest_template = "harness.replay_benchmark.runtime.v1"` — Harness-Bench-106 sandboxed tasks, W3C traceparent-tracestate 컨텍스트, determinism_envelope, lock_in_strength_days 출력.

---

## C. both

### 15-3-4: Cross-harness accuracy regression detector
- artifact_type: hybrid
- tier: S
- portability: 4
- depends_on: ["15-1-0", "15-6-K"]  ← 15-6-K는 manifest에 존재하지 않음 (broken depends_on)
- 분류 사유: artifact_type=hybrid. read-only 회귀 detector 자체는 skill로 wrap 가능(작은 skill wrapper: task suite + LLM-as-judge + Cohen's kappa), 하지만 hub-level eval gate로 승격하려면 harness의 task-suite curation + judge-model registry 배선 필요 (rubric C #1·#2·#3·#4 모두 충족).
- 선행 의존성: 15-1-0 (envelope) + 15-6-K (manifest에 미존재 — broken reference). 15-6-K가 무엇인지 manifest에는 등재되어 있지 않아 의존성 해결이 불확실.
- 구현 참고: `manifest_template = "skill.cross_harness_accuracy_regression_detector.v1"` — threshold 0.03, bootstrap_ci, judges [claude-sonnet-4.6, gpt-5.2, deepseek-v3.2, grok-4.1-fast], oracle_basis AgentCompass+Harness-Bench+XiaonaFaithBench.

### 15-3-5: Root cause envelope
- artifact_type: standard
- tier: S
- portability: 5
- depends_on: ["15-1-0"]
- 분류 사유: 4-class verdict(HARNESS/TRAINING/PRODUCT/BOTH/CLEAN) + regime tag schema 자체는 표준화 대상이지만, verdict를 채우는 결정론적 LLM judge + regime classifier는 skill로 wrap 가능 (artifact_type=standard이지만 per-project 평가가 "thin skill fills the verdict via deterministic LLM judge"를 명시). 표준 채택은 생태계가 필요하므로 harness extension(필드 추가)으로 확장하는 양면성 (rubric C #1·#2·#4 충족).
- 선행 의존성: 15-1-0 (envelope 표준)이 표준화돼야 verdict 라벨이 cross-harness로 이동 가능.
- 구현 참고: `manifest_template = "std.root_cause_envelope.schema.v1"` — fields [outcome.verdict, regime, tcr, esr, sci, zt_similarity, confidence], judge_template Gemini-2.5-Flash-4pt, held_out_validation required, cross_harness_adapters [ClaudeCode, Codex, Antigravity, LangGraph].

---

## D. neither

### 15-1-0: Cross-harness trace envelope 호환성
- artifact_type: standard
- tier: S
- portability: 5
- depends_on: []
- 분류 사유: 본질이 표준/규약 — LangSmith·Phoenix·Helicone·Langfuse의 vendor별 trace schema를 OpenTelemetry GenAI semantic convention 63 attribute key로 정규화 (rubric D #2 "본질이 표준/규약/문서"). 모든 vendor가 mapping을 게시하거나 수용해야 효력 발생 → hub_integration_effort 4 (vendor 협력 필요). cat15의 load-bearing 프로젝트이나 외부 생태계 채택이 전제이므로 단독 구현 불가.
- 선행 의존성: 없음 (단, OTel GenAI semantic convention이 development stability를 넘어 stabilize돼야 완전 신뢰 가능).
- 구현 참고: `manifest_template = "std.cross_harness_trace_envelope.compat.v1"` — fields 63, conformance_corpus OpenTrajectory-24cases + held-out-14cases, capture_adapters [ClaudeCode, Codex, Antigravity, LangGraph], ingest_targets [LangSmith, Phoenix, Helicone, Langfuse], field_by_field_compatibility_matrix.

---

## 요약 표

| ID | 이름 | tier | artifact_type | 분류 | 사유 한 줄 |
|---|---|---|---|---|---|
| 15-1-0 | Cross-harness trace envelope 호환성 | S | standard | D | 본질이 vendor 간 표준화 — 단독 구현 불가, 생태계 채택 필요 (rubric D #2) |
| 15-2-2 | Cross-harness bottleneck detection oracle | B | protocol | B | 다중 vendor 동시 ingest의 process spawn/network 효과로 harness-grade (rubric B #5) |
| 15-2-3 | Waste pattern catalog | A | skill | A | 순수 read-only detector, 표준 I/O, hub_integration_effort 1 (rubric A 전부) |
| 15-3-4 | Cross-harness accuracy regression detector | S | hybrid | C | artifact_type=hybrid, skill wrapper + harness eval gate 모두 자연스러움 (rubric C) |
| 15-3-5 | Root cause envelope | S | standard | C | 표준 schema + verdict 채우는 thin skill 둘 다 가능 (rubric C #1·#2·#4) |
| 15-4-6 | Cross-harness reproducibility benchmark | A | harness | B | sandboxed runner + replay engine + gating hook 필요 (rubric B #1·#2·#4) |