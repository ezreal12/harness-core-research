# Category 13 — 자원/Resource

총 5개 프로젝트. 4분류 결과:
- A. skill-development-feasible: 2개
- B. harness-development-feasible: 0개
- C. both: 1개
- D. neither: 2개

## A. skill-development-feasible

### 13-1-0: Adaptive token budget allocator
- artifact_type: skill
- tier: B
- portability: 5
- depends_on: []
- 분류 사유: LLM-call 경계에 앉는 priority-weighted 토큰 재할당자로, 표준 OTel span + priority ledger로 I/O가 단순하고 단일 책임. hub_integration_effort=2(최소)로 wrapping 가능. A 판정 5조항 모두 충족.
- 선행 의존성: 없음 (leaf node — 다른 cat13 프로젝트들이 이로부터 enabled).
- 구현 참고: `{skill=token-budget-allocator; ledger=priority-weighted; reserves=min_reserve; est=[tiktoken,anthropic-tokenizer]; envelope=otel-signed-span; adapters=[langgraph,crewai]}`

### 13-5-8: Dynamic compute allocator
- artifact_type: skill
- tier: B
- portability: 4
- depends_on: [13-1-0]
- 분류 사유: complexity estimator + Lagrangian oracle + confidence-gated early stop을 단일 capability로 wrap 가능. 입력(complexity_estimates, budget)은 표준 JSON, 출력(allocation_vector, signed decision envelope)은 OTel span으로 환원 가능. 13-1-0이 선행이지만 그것도 skill이므로 A 판정 유지.
- 선행 의존성: 13-1-0 (Adaptive token budget allocator) — 같은 카테고리 내 skill로 존재, 구현되면 자연스럽게 연결.
- 구현 참고: `{skill=dynamic-compute-allocator; estimator=info-theoretic-or-gbm; stops=[budget-exhaust,confidence-gate]; envelope=signed-compute-decision; offline-stage=acc-matrix}`

## C. both

### 13-2-2: Latency-aware execution DAG compiler
- artifact_type: hybrid
- tier: A
- portability: 3
- depends_on: [13-5-8, 13-1-0]
- 분류 사유: per-project 평가가 명시적으로 "compiler library plus a decision-envelope protocol. Has both an installable skill (compiler IR passes) and a portable contract (signed provenance)"라고 기술. artifact_type=hybrid이면서 C 판정 4조항(작은 skill wrapper + harness IR adapters + hybrid artifact_type + 점진적 도입) 모두 충족.
- 선행 의존성: 13-5-8(Dynamic compute allocator), 13-1-0(Adaptive token budget allocator) — 둘 다 같은 cat13 내 skill로 존재.
- 구현 참고: `{compiler=latency-aware-dag; ir=execution-graph-v1; passes=[parallel-merge,batch,speculative]; envelope=signed-dag-decision; targets=[pi,hermes]}`

## D. neither

### 13-3-4: Semantic cache coherence oracle
- artifact_type: standard
- tier: B
- portability: 3
- depends_on: [13-4-6]
- 분류 사유: 본질이 GPTCache/Redis LangCache/vLLM APC 등 stackable cache layer들에 대한 cross-cache hit/miss/staleness 벤치마크 표준화. D #3(벤치마크/평가 환경) 충족. (negative-hit detector는 진짜 재사용 가능한 부분이지만 프로젝트 자체는 oracle 표준.)
- 선행 의존성: 13-4-6 (Cost-accuracy frontier oracle cross-harness) — 같은 cat13에 artifact_type=standard로 존재, 선행이지만 그것도 D 판정.
- 구현 참고: `{oracle=cache-coherence; caches=[gptcache,langcache,vllm-apc]; stream=dual-write; checks=[hit-coherence,negative-hit,staleness]; output=coherence-matrix}`

### 13-4-6: Cost-accuracy frontier oracle cross-harness
- artifact_type: standard
- tier: A
- portability: 3
- depends_on: [13-2-2, 13-3-4, 13-5-8]
- 분류 사유: "Cross-harness benchmark oracle" — 명시적으로 벤치마크이며 LangGraph/OpenAI Agents SDK 다중 harness에서 동일 workload을 돌려 comparable Pareto curve를 산출하는 표준/벤치마크. D #3(벤치마크 데이터셋/평가 환경) 충족.
- 선행 의존성: 13-2-2(DAG compiler), 13-3-4(cache coherence), 13-5-8(compute allocator) — 모두 cat13 내에 존재하지만 본 프로젝트 자체는 벤치마크 오라클이므로 그것들의 구현 여부와 무관하게 D.
- 구현 참고: `{oracle=cost-accuracy-frontier; workload=multi-domain; harnesses=[langgraph,openai-agents,sdk-x]; metrics=[cost,quality,p95,hit-rate]; outputs=[pareto-curve,decision-log]}`

## 요약 표

| ID | 이름 | tier | artifact_type | 분류 | 사유 한 줄 |
|---|---|---|---|---|---|
| 13-1-0 | Adaptive token budget allocator | B | skill | A | LLM-call 경계에서 OTel span만 emit, hub_effort=2의 최소 wrapping, leaf node |
| 13-2-2 | Latency-aware execution DAG compiler | A | hybrid | C | compiler library(skill) + signed-provenance protocol(harness) — hybrid artifact |
| 13-3-4 | Semantic cache coherence oracle | B | standard | D | cross-cache hit/miss/staleness 벤치마크 표준 — 본질이 benchmark spec |
| 13-4-6 | Cost-accuracy frontier oracle cross-harness | A | standard | D | multi-harness Pareto 비교 벤치마크 — 본질이 benchmark oracle |
| 13-5-8 | Dynamic compute allocator | B | skill | A | complexity estimator + signed decision envelope — 13-1-0만 선행이고 둘 다 skill |
