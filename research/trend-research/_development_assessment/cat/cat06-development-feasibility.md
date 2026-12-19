# Category 06 — 기억/Memory

A=4 / B=1 / C=0 / D=1 / total=6

### 06-1-0: Cross-harness memory portability bench

- 분류: **A — skill-development-feasible**
- 분류 사유: 단일 책임의 벤치마크이며 memory dump·사용자 이력 corpus를 입력으로 compatibility score·schema diff를 출력한다. 표준 파일/JSON I/O로 동작하고, 대상별 adapter를 포함해 100~1,000 LOC 단위의 plug-in skill로 구현 가능하므로 rubric A(1~5)를 충족한다.
- 의존성: `depends_on: []` — 선행 프로젝트 없음.
- 구현 참고: `memory-portability-bench`; inputs `[memory_dump, user_history_corpus]`, outputs `[compatibility_score, schema_diff_report]`, 대상 `LangMem/mem0/Letta/Zep`, 데이터셋 `BEAM/LoCoMo/LongMemEval`, fixed judge, target별 약 340 LOC adapter.

### 06-2-2: Self-RAG / Corrective RAG cross-harness oracle

- 분류: **A — skill-development-feasible**
- 분류 사유: QA pair와 문서 corpus를 받아 groundedness·rewrite·failure mode를 산출하는 단일 oracle이다. harness 자체의 event loop를 변경하지 않고 외부 adapter 호출과 표준 결과 출력으로 구현할 수 있어 rubric A의 단일 책임·표준 I/O·skill 규모 조건에 맞는다.
- 의존성: `depends_on: [06-1-0]` — portability bench의 공통 benchmark 인프라가 선행되어야 하나, 선행 항목도 A로 구현 가능하다.
- 구현 참고: `rag-self-correction-oracle`; inputs `[qa_pairs, doc_corpus]`, outputs `[groundedness_score, rewrite_count, failure_modes]`, LangGraph/OpenAI Agents SDK, Self-RAG·CRAG·Adaptive-RAG, fixed external judge.

### 06-3-4: Time-aware memory decay oracle

- 분류: **A — skill-development-feasible**
- 분류 사유: timestamp가 붙은 synthetic log에서 stale/fresh agreement와 harness별 precision을 계산하는 평가 oracle이다. 표준 입력·출력과 adapter만 필요하며 harness 내부 hook이나 context assembly 변경 없이 독립 skill로 구현 가능하므로 rubric A에 해당한다.
- 의존성: `depends_on: [06-1-0]` — neutral corpus/portability 인프라 의존이며 구현 가능한 A 프로젝트에 대한 의존이다.
- 구현 참고: `memory-decay-oracle`; inputs `[synthetic_user_log, timestamp_annotations]`, outputs `[stale_fresh_agreement, precision_per_harness]`, LangMem/mem0/Letta/Zep, decay models `Ebbinghaus/FSRS_v4/Letta_dream/Zep_bitemporal`.

### 06-4-6: Memory contradiction oracle

- 분류: **A — skill-development-feasible**
- 분류 사유: preference-flip 시나리오와 adversary suite를 입력으로 conflict precision/recall 및 supersession judgment를 출력하는 단일 oracle이다. ForgetEval adapter 재사용과 표준 I/O로 구현할 수 있고, 하네스 정책·event loop를 새로 만들 필요가 없으므로 rubric A에 해당한다.
- 의존성: `depends_on: [06-1-0]` — 공통 neutral corpus/portability bench에 의존하며, 선행 프로젝트는 A로 개발 가능하다.
- 구현 참고: `contradiction-oracle`; inputs `[preference_flip_scenarios, adversary_suite]`, outputs `[conflict_precision, conflict_recall, supersession_judgment]`, LangMem/mem0/Letta/Zep, `ForgetEval_protocol_arXiv_2606.15903` adapter reference.

### 06-5-8: DP-LLM memory standard

- 분류: **D — neither**
- 분류 사유: 핵심 산출물이 DP-SGD·DP-MemView·FlashDP·Opacus를 잇는 표준/규약이며, rubric D의 “본질이 표준/규약” 기준에 직접 해당한다. 또한 현재 meta가 privacy 프로젝트를 paper-only/Tier-2로 보고하므로 독립 skill 또는 harness 구현물로 분류할 수 없다.
- 의존성: `depends_on: [06-6-10]` — RTF 프로토콜이 선행되어야 하며, 해당 선행 프로젝트도 D로 분류된다.
- 구현 참고: `dp-memory-pipeline-standard`; fields `[privacy_budget_id, dp_accountant, audit_gate, noise_calibration]`, interfaces `[DP-SGD, DP-MemView, FlashDP, Opacus]`, per-record epsilon-DP guarantee, arXiv 2508.06041 양자화 논문과의 명칭 충돌을 명시적으로 해소.

### 06-6-10: Right-to-be-forgotten protocol for memory systems

- 분류: **B — harness-development-feasible**
- 분류 사유: 삭제 요청을 vector store·knowledge graph·adapter weights·audit log·downstream tools의 5계층으로 전파하고 signed manifest를 발행해야 한다. 이는 rubric B의 harness 정책/permission 구조와 다중 계층 side effect를 요구하며, 표준 skill I/O만으로 완결할 수 없으므로 harness 확장으로 개발하는 것이 적합하다.
- 의존성: `depends_on: [10-1-0]` — provenance label propagation을 제공하는 선행 프로젝트가 필요하다. manifest상 10-1-0은 구현 가능한 skill이지만, 이 프로젝트의 실제 통합은 그 선행 hook/정보를 전제로 한다.
- 구현 참고: `rtf-memory-protocol`; layers `[vector_store, knowledge_graph, adapter_weights, audit_log, downstream_tools]`, triggers `[GDPR_Art_17, user_deletion_request]`, signed-manifest propagation, `ReplayFilter_32B_per_microbatch` WAL format, jurisdictions `[GDPR, PIPA, APPI]`.

## 요약 표

| ID | 이름 | tier | artifact_type | 분류 | 사유 한 줄 |
|---|---|---:|---|---|---|
| 06-1-0 | Cross-harness memory portability bench | S | skill | A | 표준 dump/corpus 입력과 점수·schema 보고서 출력의 독립 벤치마크 skill |
| 06-2-2 | Self-RAG / Corrective RAG cross-harness oracle | A | skill | A | QA·문서 입력 기반 oracle로 harness 코어 변경 없이 구현 가능 |
| 06-3-4 | Time-aware memory decay oracle | A | skill | A | timestamp log를 평가하는 독립 stale/fresh oracle |
| 06-4-6 | Memory contradiction oracle | A | skill | A | 시나리오·adversary 입력과 precision/recall 출력의 단일 oracle |
| 06-5-8 | DP-LLM memory standard | A | standard | D | 본질이 프라이버시 메타데이터·보장 규약인 표준 |
| 06-6-10 | Right-to-be-forgotten protocol for memory systems | A | protocol | B | 다섯 메모리 계층에 삭제를 전파하는 harness side effect 확장 |
