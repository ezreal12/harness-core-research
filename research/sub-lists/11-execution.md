# 11 실행 하위 리스트

> 1차 카테고리 11 실행의 2차 주제들에 대한 3단계 하위 항목입니다.
> 모든 항목은 2024-2026 자료에 기반하며 출처를 인용합니다.
> 카테고리 11의 2차 주제는 (1) 중복 행동 방지, (2) 실패 복구와 안전한 재개, (3) 병렬 실행과 일정 관리, (4) 외부 효과의 성공 여부 확인의 네 가지입니다.

## 11.01 중복 행동 방지
- LangGraph 노드 단위 `retry_policy`의 `retry_on` 선택과 `error_handler`(Saga 보상) 조합으로 동일 외부 호출의 중복 실행 방지 [s1]
- LangGraph Platform GA의 "rewind, edit, rerun failure points without frustration" — 같은 trajectory를 처음부터 다시 돌리지 않고 마지막 정상 checkpoint에서 이어서 실행 [s2]
- "Production agents need cycles: retrying failed tool calls, asking users for missing information, revising answers after validation … they are likely not DAGs" — 그래프의 cycle 구조에서 발생하는 중복 행동 위험을 LangGraph의 persistent state + `Send`로 흡수 [s3]
- OpenAI Agents SDK의 Manifest + Capability 분리 + Memory/Outputs 단일 진실 — LLM이 같은 사실을 두 곳에 저장하거나 같은 외부 효과를 두 번 호출하는 일을 도구-제도 수준에서 차단 [s4]

### 인용
- [s1] https://docs.langchain.com/oss/python/langgraph/fault-tolerance — LangGraph Fault tolerance docs (LangChain, 2026)
- [s2] https://blog.langchain.com/langgraph-platform-ga/ — LangGraph Platform is now Generally Available (LangChain Team, 2025-05-14)
- [s3] https://blog.langchain.com/3-years-of-graph-engineering-with-langgraph/ — 3 Years of Graph Engineering with LangGraph (Runkle & Chase, 2026-07-22)
- [s4] https://developers.openai.com/cookbook/examples/agents_sdk/building_reliable_agents_memory_compaction — Building Reliable Agents with Memory and Compaction (OpenAI Cookbook, 2026)

---

## 11.02 실패 복구와 안전한 재개
- LangGraph의 `RunControl` / `GraphDrained` / `request_drain()` — SIGTERM 같은 외부 신호에 대해 superstep 경계에서 멈추고 resumable checkpoint를 남기는 cooperative shutdown, `graph.invoke(None, config)`로 재개 [s1]
- OpenHands SDK의 event-sourced state — `base_state.json` + Event 디렉터리 dual-path persistence, replay로 자동 재개, 15일 운영 비교에서 V0 대비 system-attributable failure 61% 감소, crash recovery under 20 ms [s5]
- OpenAI `OpenAIResponsesCompactionSession.run_compaction({"force": True})` — 작업 의미 경계(phase boundary)에서 compaction checkpoint를 강제하는 표준 패턴; underlying items before/after 측정으로 checkpoint 효과 검증 [s4]
- Microsoft Learn Compensating Transaction 패턴 — 각 단계마다 미리 보상 명령 저장, 보상 단계는 idempotent하게 설계, 보상 그 자체 실패 시 dead-letter queue + alert로 격상, 부분 실패 시 보상보다 대안 경로 우선 [s9]

### 인용
- [s1] https://docs.langchain.com/oss/python/langgraph/fault-tolerance — LangGraph Fault tolerance docs
- [s4] https://developers.openai.com/cookbook/examples/agents_sdk/building_reliable_agents_memory_compaction — OpenAI Cookbook
- [s5] https://arxiv.org/html/2511.03690v2 — The OpenHands Software Agent SDK (Wang et al., MLSys 2026, arXiv:2511.03690)
- [s9] https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction — Compensating Transaction Pattern (Microsoft Azure Architecture Center, 2026)

---

## 11.03 병렬 실행과 일정 관리
- LangGraph의 `Send` API — 노드 단위 runtime fan-out, item별 `timeout=` override, 동시 실행 시 동일 state 키의 `Overwrite`는 한 노드만 허용 (InvalidUpdateError 방지) [s6]
- CrewAI의 `async_execution=True` + `context=[task_1, task_2]` — task-level fork/join barrier, `guardrail` + `guardrail_max_retries`로 출력 후 검증을 명시적 단계로 노출, `Process.hierarchical`로 역할 기반 동적 라우팅 [s7]
- AWS Strands Agents의 retrieve-tool + workflow/graph/swarm 도구 — 6,000개 이상 도구를 모두 노출하지 않고 semantic search로 relevant subset만 노출, sub-agent를 LLM이 도구로 호출하는 패턴, A2A 프로토콜 지원 예정 [s8]
- OpenHands SDK의 sub-agent delegation을 `openhands.tools` 패키지의 표준 tool로 노출 — 부모가 모든 sub-agent를 모니터하는 blocking parallel, sub-agent가 부모의 LLM 설정과 workspace를 상속, event-sourced 상태 덕분에 sub-millisecond persist와 20ms 복구로 fan-out overhead를 LLM latency 이하로 유지 [s5]

### 인용
- [s5] https://arxiv.org/html/2511.03690v2 — OpenHands Software Agent SDK
- [s6] https://docs.langchain.com/oss/python/langgraph/use-graph-api — Use the graph API (LangChain docs)
- [s7] https://docs.crewai.com/concepts/tasks — Tasks (CrewAI docs, 2026)
- [s8] https://aws.amazon.com/blogs/opensource/introducing-strands-agents-an-open-source-ai-agents-sdk/ — Introducing Strands Agents (Clare Liguori, AWS Open Source Blog, 2025-05-16)

---

## 11.04 외부 효과의 성공 여부 확인
- OpenHands SDK의 Action-Execution-Observation 패턴과 SecurityAnalyzer + ConfirmationPolicy — Pydantic schema 검증, type-safe ToolExecutor 실행, LLM-readable Observation 캡처, high-risk 동작에 사용자 승인 강제, 모든 실행이 event log로 영구 보존되어 replay·재검증 가능 [s5]
- OpenAI Cookbook의 Sandbox Manifest + outputs 검증 프로토콜 — Manifest가 fresh-session workspace contract로 외부 효과 범위를 선언하고, capability list가 효과를 한정, `outputs/`가 canonical 외부 산출물, `memories/`·`sessions/` 분리, manifest.csv의 doc_id로 citation traceability 확보, post-run `find`+`read`로 LLM final_output과 디스크 artifact 교차 검증 [s4]
- Saga 패턴 (Garcia-Molina & Salem, 1987) 정의 — 보상은 단순 rollback이 아닌 도메인 규칙에 따른 business-specific compensation, compensable step과 irreversible step의 구분, coordinator가 각 단계 성공 여부 결정; Wikipedia가 표준 학술 근거로 정리 [s10]
- Microsoft Learn Compensating Transaction — compensable vs irreversible step 분류를 irreversible 단계 직전에 모든 중요 검증이 통과된 후 배치하도록 디자인, retry exhaustion + dead-letter queue + correlation ID 기반 structured telemetry로 Application Insights에 강제 기록, 외부 효과 "성공"은 응답 코드(200 OK)가 아니라 보상 가능성·retry 누적·application-level 감사 로그로 판정 [s9]
- SWE-bench (Jimenez et al., ICLR 2024) — 2,294개 실제 GitHub 이슈/PR의 검증 기준이 실행 가능한 테스트 통과 여부(FAIL_TO_PASS + PASS_TO_PASS 회귀 없음); 사람/LLM 판단 없이 자동·결정적·재현 가능; LLM 하네스 외부 효과 검증 = 실행 가능한 oracle의 대표 사례 [s11]

### 인용
- [s4] https://developers.openai.com/cookbook/examples/agents_sdk/building_reliable_agents_memory_compaction — OpenAI Cookbook
- [s5] https://arxiv.org/html/2511.03690v2 — OpenHands Software Agent SDK
- [s9] https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction — Microsoft Learn Compensating Transaction Pattern
- [s10] https://en.wikipedia.org/wiki/Saga_pattern — Long-running transaction (Wikipedia)
- [s11] https://arxiv.org/abs/2310.06770 — SWE-bench (Jimenez et al., ICLR 2024, arXiv:2310.06770)

---

## 카테고리 전체 출처 인덱스
- [s1] LangGraph Fault tolerance — Retries, timeouts, error handlers, graceful shutdown (LangChain docs, 2026) — https://docs.langchain.com/oss/python/langgraph/fault-tolerance
- [s2] LangGraph Platform is now Generally Available (LangChain Team, 2025) — https://blog.langchain.com/langgraph-platform-ga/
- [s3] 3 Years of Graph Engineering with LangGraph (Runkle & Chase, 2026) — https://blog.langchain.com/3-years-of-graph-engineering-with-langgraph/
- [s4] Building Reliable Agents with Memory and Compaction (OpenAI Cookbook, 2026) — https://developers.openai.com/cookbook/examples/agents_sdk/building_reliable_agents_memory_compaction
- [s5] The OpenHands Software Agent SDK (Wang et al., MLSys 2026, arXiv:2511.03690) — https://arxiv.org/html/2511.03690v2
- [s6] Use the graph API — Send API for map-reduce (LangChain docs) — https://docs.langchain.com/oss/python/langgraph/use-graph-api
- [s7] CrewAI Tasks docs (CrewAI, 2026) — https://docs.crewai.com/concepts/tasks
- [s8] Introducing Strands Agents, an Open Source AI Agents SDK (Clare Liguori, AWS, 2025) — https://aws.amazon.com/blogs/opensource/introducing-strands-agents-an-open-source-ai-agents-sdk/
- [s9] Compensating Transaction Pattern (Microsoft Azure Architecture Center, 2026) — https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction
- [s10] Long-running transaction / Saga pattern (Wikipedia, 2026) — https://en.wikipedia.org/wiki/Saga_pattern
- [s11] SWE-bench: Can Language Models Resolve Real-World GitHub Issues? (Jimenez et al., ICLR 2024, arXiv:2310.06770) — https://arxiv.org/abs/2310.06770
