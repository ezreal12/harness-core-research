# 06 — tool-and-subagent-loops: notes

> 축 06 정리 노트. 출처는 sources.md에 매핑된 raw/ 스냅샷에 근거한다.

## 1. 핵심 발견 (3가지)

### 1.1 도구 명세의 위치는 4가지 계열로 수렴한다

조사한 모든 시스템이 다음 4가지 중 하나로 도구 명세를 위치시킨다. (a) **in-system-message (OpenAI)** — `tools` 배열을 서버가 시스템 메시지 일부로 inject, 매 요청마다 다시 보냄 [6]. (b) **top-level request field (Anthropic)** — 도구 명세를 `tools`로 매번 동봉하고 별도의 tool_use 시스템 프롬프트를 자동 추가 [7]. (c) **retrieved context (Gorilla, MCP, Anthropic tool_search / OpenAI tool_search)** — 벡터 검색 결과로 동적 merge [4][21][7]. (d) **text-spliced in-prompt (ReAct, Toolformer, smolagents CodeAgent)** — 자연어 trajectory 또는 코드 코드 안에서 함수 시그니처로 묘사 [1][3][13][14]. ReWOO와 DSPy는 (a)~(d) 어느 쪽에도 종속되지 않는 메타-계층(Planner/Solver, typed signature)으로 escape한다 [2][15]. 2026년 신규 surface(Anthropic tool_search, OpenAI tool_search)는 (c) 계열 — "처음부터 모든 도구를 expose하지 않고 모델이 search 도구로 더 load" — 로 일관되게 이동 중이다 [6][7].

### 1.2 도구 결과의 위치는 3가지 계열로 갈린다

(a) **구조화된 typed item (OpenAI `function_call_output`)** — call_id로 prior call과 매칭되는 typed slot [6]. (b) **메시지 안의 content block (Anthropic `tool_result`)** — user-role 메시지 안에 `tool_use_id` 링크를 가진 block으로 위치 [7]. (c) **natural-language splice (ReAct/Toolformer/Smolagents/ReWOO)** — 도구 결과를 plain text로 trajectory에 축적 [1][3][13]. 다중 도구 호출 한 turn 순서는 OpenAI는 `output_index`로 보존되고, Anthropic은 parallel tool use 옵션으로 보존되며, ReAct 계열은 모델이 텍스트로 순서를 유지해야 한다 [6][7]. Anthropic은 2026년 도입한 "tool result clearing" compaction이 도구 결과를 가장 안전하게 제거할 수 있는 대상임을 명시적으로 인정한다 — 도구 결과는 parent context에서 가장 비싸고 가장 노이즈 많은 슬롯이다 [18].

### 1.3 서브에이전트 결과 재구성 패턴은 모두 "요약 + 제한된 표면" 으로 수렴한다

조사한 모든 production 시스템에서 서브에이전트 결과가 부모 컨텍스트로 다시 합쳐질 때는 raw trajectory가 아니라 1k–2k 토큰의 condensed summary로 들어간다 (Anthropic [17][18], Cognition [20]). 구체적 메커니즘은 5가지로 분류된다: (i) **autogen의 `AgentTool(return_value_as_last_message=True)`** — 서브에이전트의 마지막 메시지만 부모의 tool result 슬롯으로 [10]. (ii) **CrewAI hierarchical process + Flow** — manager LLM이 위임·검증, Flow가 crew 결과를 `{placeholder}` 치환으로 다음 crew의 task description에 합성 [12]. (iii) **LangGraph subgraph + `Command(goto, graph=PARENT)` + reducer** — 자식 state가 부모 state channel에 명시적 reducer로 합류 [8][9]. (iv) **Anthropic multi-agent research** — subagent가 findings를 반환하고, 선택적으로 artifact를 filesystem에 써서 reference만 부모로 보냄 [17]. (v) **Anthropic Managed Agents / Cognition compression sub-agent** — 외부 session log / 별도 LLM이 trajectory를 압축해 부모 context에 주입 [19][20]. 가장 강력한 비판은 Cognition [20]의 두 가지 원칙 — (1) full trace 공유, (2) actions carry implicit decisions — 이며, Claude Code (2025-06 시점)는 이 비판을 받아들여 subagent가 read-only Q&A만 하도록 제한한다 [20].

## 2. 검증 가능한 주장 vs 미검증 주장

### 검증 가능 (1차 자료 raw 스냅샷에 인용 있음)
- OpenAI Responses API: `function_call_output`은 call_id로 prior call과 매칭되는 typed item이다 [6, raw §"Tool result positioning"].
- Anthropic Messages API: 도구 사용 시 자동 추가되는 시스템 프롬프트 토큰 수는 모델별로 264~804 토큰 범위 [7, raw §"Tool use system prompt tokens"].
- Anthropic Research: subagent는 "1,000-2,000 tokens" 요약을 반환한다 [17, raw §"Sub-agent architectures"].
- Anthropic Research: multi-agent는 chat 대비 약 15× 토큰 사용 [17, raw §"Performance and cost"].
- Anthropic Research: BrowseComp variance의 80%는 token usage로 설명됨 [17, raw §"Performance and cost"].
- AutoGen: 서브에이전트 출력이 `return_value_as_last_message=True`일 때 tool result로 합류 [10, raw §"Sub-agent composition"].
- Smolagents: CodeAgent는 도구 호출을 Python 코드 안에 inline [13, raw §"Code-as-actions rationale"].
- LangGraph: `Command(update, goto, graph=Command.PARENT)`는 서브그래프에서 부모 노드로 라우팅하는 explicit primitive [9, raw §"Command / Subgraph re-composition"].
- Microsoft Agent Framework: OpenTelemetry 기반 observability는 빌트인 [11, raw §"Key features"].
- Microsoft Agent Framework: Foundry Hosted Agents는 2줄 추가로 deploy 가능 [11, raw §"Key features"].
- Cognition/Devin: Claude Code subagent는 read-only Q&A만 수행 [20, raw §"Claude Code sub-agent pattern"].

### 미검증 / 추정 (1차 자료에서 직접 확인 안 됨, 추정)
- "Claude Code 내부에서 subagent는 user prompt가 아니라 메인 에이전트의 메시지로부터 spawn된다" — Cognition 글은 "the main agent that would otherwise be needed to do anything beyond answering a well-defined question"이라 표현하지만 정확한 prompt 출처는 미공개 [20].
- LangGraph subgraph의 reducer가 sub-agent 메시지를 append할 때 tool_result id 충돌이 일어나는지 — 공식 문서가 conflict 시 동작을 명시하지 않음.
- MAF (Microsoft Agent Framework)가 sub-agent를 부모 context에 합류시킬 때의 정확한 메시지 채널 명세 — README에서 primitives만 명시.
- Anthropic Managed Agents의 `getEvents()` slice 의미가 어떤 prompt caching prefix를 보존하는지 — Session ≠ context window 설명이 있지만 KV cache 거동은 미공개 [19].
- smolagents CodeAgent가 multi-turn에서 누적된 `print()` stdout이 cache hit에 어떤 영향을 주는지 — launch blog에 없음.
- 2025-2026 사이에 OpenAI Responses API의 `tool_search`이 실제 어떤 server-side ranking으로 deferred tool을 선택하는지 — vendor docs에 구체 알고리즘 미공개 [6].
- CrewAI hierarchical process의 manager LLM이 tool call 결과를 어떻게 합성하는지 — README는 placeholder 치환만 보임 [12].
- DSPy의 `ReAct` 모듈이 tool spec을 system prompt에 어떻게 render하는지 — module 수준 doc에 추가 fetch 필요.

## 3. 측정 후보 (FlowProbe 관점)

본 프로젝트 (01-flow-optimization)가 측정할 가치가 있는 후보들:

| 후보 | 무엇을 보는가 | 축 06 관점 |
|------|-----------|------------|
| **Tool-spec 위치 표면** | 도구 명세 JSON이 시스템 메시지 / top-level field / retrieval 결과 / in-prompt 코드 중 어디로 들어가는지 | 06 직접 |
| **Tool-result role 표면** | `function_call_output` / `tool_result` block / natural-language splice / typed message | 06 직접 |
| **다중 tool call 순서 보존** | 같은 turn에 N개 tool call이 있을 때 부모 컨텍스트에 들어오는 순서가 emission 순서와 일치하는지 (output_index 등) | 06 직접 |
| **Sub-agent 결과 라인리지** | sub-agent가 부모에게 반환한 요약이 어떤 원본 tool result를 포함/누락하는지 (token-level diff) | 06 직접 |
| **Sub-agent trace가 parent에 보이는 비율** | sub-agent의 전체 토큰 중 부모 컨텍스트에 합류하는 비율 (Anthropic의 1k–2k 요약 vs raw trajectory) | 06 + 04 |
| **Tool spec 압축 효율** | 100개 도구를 모두 expose 했을 때와 tool_search / namespace로 분할했을 때의 입력 토큰 차이 | 06 + 05 |
| **Tool-call 직렬 vs 병렬 cost** | OpenAI/Anthropic parallel tool use 토큰 비용 vs single tool call × N | 06 + 09 |
| **Sub-agent artifact 패턴 비용** | filesystem artifact + reference vs raw text — 토큰·지연 차이 | 06 + 09 |
| **Session log → context 변환 cost** | Anthropic Managed Agents의 getEvents() slicing이 캐시 적중에 미치는 영향 | 06 + 05 |

## 4. 핵심 출처 매트릭스 (축 06 관점)

| 시스템 | 도구 명세 위치 | 도구 결과 위치 | 서브에이전트 재구성 | 출처 |
|---|---|---|---|---|
| ReAct | in-prompt trajectory | natural-language | N/A | [1] |
| ReWOO | in-prompt (Planner only) | 외부 context (Worker→Solver) | Solver 모듈로 분리 합류 | [2] |
| Toolformer | in-prompt special token | in-prompt text splice | 미지원 | [3] |
| Gorilla | retrieved (RAG) | Python program output | 미지원 | [4] |
| Tool Learning survey | N/A (survey) | N/A | N/A | [5] |
| OpenAI Responses / Agents SDK | top-level `tools` inject to system | `function_call_output` typed item | handoff / agent-as-tool | [6][22] |
| Anthropic Messages API | top-level `tools` field | user message의 `tool_result` block | multi-agent research (subagent returns condensed summary) | [7][17] |
| LangGraph | via `bind_tools` / state channel | `ToolMessage` in state | subgraph + `add_messages` reducer + `Command(PARENT)` | [8][9] |
| AutoGen | constructor `tools=[...]` | tool result via ToolMessage | `AgentTool(return_value_as_last_message=True)` | [10] |
| Microsoft Agent Framework | constructor `tools=[...]` | workflow edge | handoff / group chat workflow | [11] |
| CrewAI | `agent.tools=[...]` | tool result message | hierarchical process + Flow placeholder 치환 | [12] |
| Smolagents | system prompt code block | execution logs (stdout) | `managed_agents=` | [13][14] |
| DSPy | typed signature → compile | adapter-specific | module composition | [15] |
| MCP | wire-format JSON-RPC | wire-format | n/a (transport) | [21] |
| Anthropic Managed Agents | harness-decided | session log entry | session log + `getEvents()` slice | [19] |
| Cognition / Devin | (read-only sub-agent) | n/a | compression sub-agent | [20] |
| GEPA | n/a (prompt-optimizer) | n/a | reflective LLM rewrites trajectory-derived prompt | [23] |

## 5. 핵심 주장 인용 정리 (axis 06 인용 가능한 문장)

- **ReAct (2022)** — "actions allow it to interface with external sources, such as knowledge bases or environments, to gather additional information." [1]
- **ReWOO (2023)** — "ReWOO (Reasoning WithOut Observation) that detaches the reasoning process from external observations" [2]
- **Toolformer (2023)** — "decide which APIs to call, when to call them, what arguments to pass, and how to best incorporate the results into future token prediction." [3]
- **OpenAI (2026)** — "Under the hood, functions are injected into the system message in a syntax the model has been trained on." [6]
- **Anthropic (2026)** — "When you use tools, the API also automatically includes a special system prompt for the model that enables tool use." [7]
- **LangGraph (2026)** — "Reducers are key to understanding how updates from nodes are applied to the State ... particularly useful when implementing multi-agent handoffs." [9]
- **Anthropic Multi-Agent (2025)** — "Each subagent might explore extensively, using tens of thousands of tokens or more, but returns only a condensed, distilled summary of its work (often 1,000-2,000 tokens)." [17]
- **Anthropic Context Engineering (2025)** — "One of the safest lightest touch forms of compaction is tool result clearing." [18]
- **Anthropic Managed Agents (2026)** — "Decoupling the brain from the hands makes each hand a tool, execute(name, input) → string." [19]
- **Cognition / Devin (2025)** — "Share context, and share full agent traces, not just individual messages ... Actions carry implicit decisions, and conflicting decisions carry bad results." [20]
- **Smolagents (2024)** — "Writing actions in code rather than JSON-like snippets provides better: Composability ... Object management ... Generality ... Representation in LLM training data." [14]

## 6. cross_axis_links

### → 축 01 (harness-implementations)
- 같은 "도구 명세/결과/서브에이전트 합성" 문제가 harness별 (Claude Code, OpenHands, Cline, Aider, Hermes, Open Interpreter 등)에서 어떻게 구현되는지가 직접 비교 대상. 축 01 OSS 조사에서 가져올 정보:
  - Claude Code의 subagent는 read-only Q&A로 제한된다는 사실 [20]
  - AutoGen / LangGraph / Smolagents / CrewAI / DSPy 자체도 OSS harness로 축 01에 등장
- 본 축의 survey 결과를 축 01에 "Cross-axis 발견"으로 기록할 항목:
  - 모든 vendor가 동일하게 도구 명세를 "지연 로딩"으로 옮기고 있다 (tool_search, namespace, deferred loading)
  - 모든 vendor가 동일하게 tool-result clearing을 가장 안전한 compaction으로 본다

### → 축 03 (observability)
- Tool spec과 tool result의 표면적 가시화는 직접적으로 observability 범위:
  - Microsoft Agent Framework의 OpenTelemetry 기본 통합 [11]
  - Anthropic Managed Agents의 session log + getEvents() [19]
  - CrewAI AMP의 tracing & observability [12]
- 측정 후보: sub-agent 결과 라인리지 (축 03의 span/trace와 어떻게 align되는지)

### → 축 07 (memory-architectures)
- 서브에이전트 결과 재구성은 사실상 memory-architecture 문제의 한 변형:
  - Anthropic Multi-Agent의 "external memory to persist plan" [17]
  - Anthropic Context Engineering의 "structured note-taking" [18]
  - Cognition의 compression sub-agent [20]
- 측정 후보: long-horizon agent에서 sub-agent trace의 보존 비율 — 축 07의 memory streaming과 비교 가능