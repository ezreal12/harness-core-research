# 06 — tool-and-subagent-loops: sources

> 축 06 (도구 명세 / 도구 결과 / 서브에이전트 결과의 메시지 흐름상 위치).
> 최소 15개 entry. 모든 항목은 webfetch로 raw 스냅샷이 raw/ 폴더에 저장되어 있다.

## [1] ReAct: Synergizing Reasoning and Acting in Language Models (Yao et al. 2022)
- URL: https://arxiv.org/abs/2210.03629
- source_type: paper
- recency: pre-2024 (작성) / 2024-2026 범위에서 토대로 인용
- license: CC BY 4.0
- axis: 06
- one_line: Thought/Action/Observation을 자연어 텍스트로 interleave하여 단일 trajectory에 누적하는 최초의 tool-loop 패턴.
- raw: ./raw/2026-08-25_react-paper.md
- quote_for_axis: "We explore the use of LLMs to generate both reasoning traces and task-specific actions in an interleaved manner ... actions allow it to interface with external sources, such as knowledge bases or environments, to gather additional information."

## [2] ReWOO: Decoupling Reasoning from Observations for Efficient Augmented Language Models (Xu et al. 2023)
- URL: https://arxiv.org/abs/2305.18323
- source_type: paper
- recency: pre-2024 (작성) / 2024-2026 범위에서 토대로 인용
- license: CC BY 4.0
- axis: 06
- one_line: Planner-Worker-Solver 3-단계 분리로 도구 결과를 planner 컨텍스트로 다시 합치지 않는 모듈형 루프.
- raw: ./raw/2026-08-25_rewoo-paper.md
- quote_for_axis: "proposing a modular paradigm ReWOO (Reasoning WithOut Observation) that detaches the reasoning process from external observations, thus significantly reducing token consumption."

## [3] Toolformer: Language Models Can Teach Themselves to Use Tools (Schick et al. 2023)
- URL: https://arxiv.org/abs/2302.04761
- source_type: paper
- recency: pre-2024 (작성) / 2024-2026 범위에서 토대로 인용
- license: arXiv nonexclusive-distrib
- axis: 06
- one_line: API 호출을 LM 출력의 텍스트 스트림에 special token으로 인라인하고, 결과 텍스트를 다시 continuation에 splice — 별도 "tool role" 없이 모두 자연어 토큰.
- raw: ./raw/2026-08-25_toolformer-paper.md
- quote_for_axis: "We introduce Toolformer, a model trained to decide which APIs to call, when to call them, what arguments to pass, and how to best incorporate the results into future token prediction."

## [4] Gorilla: Large Language Model Connected with Massive APIs (Patil et al. 2023)
- URL: https://arxiv.org/abs/2305.15334
- source_type: paper
- recency: pre-2024 (작성) / 2024-2026 범위에서 토대로 인용
- license: CC BY 4.0
- axis: 06
- one_line: 도구 명세를 retrieval된 문맥으로 모델에 주입하고, API 호출을 Python 프로그램으로 emit — 도구 명세가 system message가 아닌 검색 결과로 들어가는 패턴의 원형.
- raw: ./raw/2026-08-25_gorilla-paper.md
- quote_for_axis: "When combined with a document retriever, Gorilla demonstrates a strong capability to adapt to test-time document changes, enabling flexible user updates or version changes."

## [5] Tool Learning with Foundation Models (Qin et al. 2023, v3 2024)
- URL: https://arxiv.org/abs/2304.08354
- source_type: paper
- recency: 2024 (v3 갱신)
- license: arXiv nonexclusive-distrib
- axis: 06
- one_line: 도구 학습 survey — instruction→plan→tool select→observation→re-plan 루프를 표준어로 정리하고 18개 도구를 평가.
- raw: ./raw/2026-08-25_tool-learning-foundation-models.md
- quote_for_axis: "We formulate a general tool learning framework: starting from understanding the user instruction, models should learn to decompose a complex task into several subtasks, dynamically adjust their plan through reasoning, and effectively conquer each sub-task by selecting appropriate tools."

## [6] OpenAI Function Calling guide
- URL: https://platform.openai.com/docs/guides/function-calling
- source_type: vendor-docs
- recency: 2025-2026
- license: N/A (vendor docs)
- axis: 06
- one_line: 도구 명세를 top-level `tools` 배열로 받고, 서버가 system message에 inject. 결과는 `function_call_output` typed item + call_id 링크로 반환.
- raw: ./raw/2026-08-25_openai-function-calling.md
- quote_for_axis: "Under the hood, functions are injected into the system message in a syntax the model has been trained on. ... callable function definitions count against the model's context limit and are billed as input tokens."

## [7] Anthropic Tool Use docs
- URL: https://docs.anthropic.com/en/docs/tool-use
- source_type: vendor-docs
- recency: 2025-2026 (model refs 2026 vintage)
- license: N/A (vendor docs)
- axis: 06
- one_line: 도구 명세는 request의 tools 필드로 매번 동봉. 결과는 user-role 메시지 안의 tool_result content block, prior tool_use block의 id와 매칭.
- raw: ./raw/2026-08-25_anthropic-tool-use.md
- quote_for_axis: "It then returns a structured call that your application executes (client tools) or that Anthropic executes (server tools). ... When you use tools, the API also automatically includes a special system prompt for the model that enables tool use."

## [8] LangGraph (langchain-ai/langgraph) repo
- URL: https://github.com/langchain-ai/langgraph
- source_type: oss-repo
- recency: 2026
- license: MIT
- axis: 06
- one_line: stateful 그래프 + typed state + reducer로 메시지 리스트를 관리하고, 서브에이전트는 subgraph로 표현 — `add_messages` reducer가 부모 컨텍스트로의 합류 지점.
- raw: ./raw/2026-08-25_langgraph-repo.md
- quote_for_axis: "Deep Agents — Build agents that can plan, use subagents, and leverage file systems for complex tasks."

## [9] LangGraph Graph API docs
- URL: https://docs.langchain.com/oss/python/langgraph/graph-api
- source_type: oss-docs
- recency: 2026
- license: MIT
- axis: 06
- one_line: state channels, reducers, `add_messages`, `Send`, `Command(goto=..., graph=Command.PARENT)` — 서브그래프가 부모 state로 다시 합쳐지는 명시적 인터페이스.
- raw: ./raw/2026-08-25_langgraph-graph-api.md
- quote_for_axis: "Reducers are key to understanding how updates from nodes are applied to the State. Each key in the State has its own independent reducer function. ... This is particularly useful when implementing multi-agent handoffs."

## [10] AutoGen (microsoft/autogen) repo
- URL: https://github.com/microsoft/autogen
- source_type: oss-repo
- recency: 2026 (maintenance mode)
- license: CC-BY-4.0 (docs) / MIT (code)
- axis: 06
- one_line: AgentTool로 서브에이전트를 부모의 도구로 wrap. 도구는 `workbench` (e.g. McpWorkbench)로 묶고, 서브에이전트 출력은 `return_value_as_last_message=True`로 부모 tool result 슬롯에 합류.
- raw: ./raw/2026-08-25_autogen-repo.md
- quote_for_axis: "You can use AgentTool to create a basic multi-agent orchestration setup. ... AgentTool(math_agent, return_value_as_last_message=True)"

## [11] Microsoft Agent Framework (microsoft/agent-framework) repo
- URL: https://github.com/microsoft/agent-framework
- source_type: oss-repo
- recency: 2026
- license: MIT
- axis: 06
- one_line: AutoGen의 후속. sequential / concurrent / handoff / group chat 워크플로우를 1급 primitive로 노출하고, OpenTelemetry tracing을 기본 포함.
- raw: ./raw/2026-08-25_microsoft-agent-framework-repo.md
- quote_for_axis: "Build multi-agent systems with graph-based workflows supporting sequential, concurrent, handoff, and group collaboration patterns; includes checkpointing, streaming, human-in-the-loop, and time-travel"

## [12] CrewAI (crewAIInc/crewAI) repo
- URL: https://github.com/crewAIInc/crewAI
- source_type: oss-repo
- recency: 2026
- license: MIT
- axis: 06
- one_line: Crew = 역할 기반 다중 에이전트, Flow = 이벤트 기반 워크플로우. hierarchical process에서 manager LLM이 작업 위임·검증. Flow는 crew 결과를 placeholder templating으로 다음 crew의 task description에 합성.
- raw: ./raw/2026-08-25_crewai-repo.md
- quote_for_axis: "Use {placeholder} values in agent and task text, then set defaults in crew.jsonc under inputs. When you run crewai run, the CLI prompts for any missing values."

## [13] Smolagents (huggingface/smolagents) repo
- URL: https://github.com/huggingface/smolagents
- source_type: oss-repo
- recency: 2026
- license: Apache-2.0
- axis: 06
- one_line: CodeAgent는 도구 호출을 Python 함수 호출로 작성. tool 결과는 실행 로그(stdout, 반환값)로 memory에 텍스트 splice. ToolCallingAgent는 JSON blob 대안.
- raw: ./raw/2026-08-25_smolagents-repo.md
- quote_for_axis: "Our CodeAgent works mostly like classical ReAct agents - the exception being that the LLM engine writes its actions as Python code snippets."

## [14] Smolagents launch blog (HF, Dec 2024)
- URL: https://huggingface.co/blog/smolagents
- source_type: vendor-blog
- recency: 2024-12
- license: N/A
- axis: 06
- one_line: code-as-actions > JSON-as-actions 강변 — composability, object management, generality, training-distribution 4가지 근거. multi-step memory를 `memory += [action, observations]`로 정의.
- raw: ./raw/2026-08-25_smolagents-launch-blog.md
- quote_for_axis: "Writing actions in code rather than JSON-like snippets provides better: Composability ... Object management ... Generality ... Representation in LLM training data."

## [15] DSPy (stanfordnlp/dspy) repo
- URL: https://github.com/stanfordnlp/dspy
- source_type: oss-repo
- recency: 2026
- license: MIT
- axis: 06
- one_line: 도구가 아니라 typed signature로 prompt를 compile. tool 호출은 여러 adapter 중 하나로, ReAct/CodeAct 모듈로 tool spec을 다룬다. 서브에이전트는 Module 합성.
- raw: ./raw/2026-08-25_dspy-repo.md
- quote_for_axis: "DSPy is the framework for programming—rather than prompting—language models. ... building modular AI systems and offers algorithms for optimizing their prompts and weights."

## [16] Anthropic "Building effective agents" (Dec 2024)
- URL: https://www.anthropic.com/research/building-effective-agents
- source_type: vendor-blog
- recency: 2024-12
- license: N/A
- axis: 06
- one_line: workflow vs agent 구분 + prompt-chaining/routing/parallel/orchestrator-workers/evaluator-optimizer 5가지 패턴 카탈로그. ACI(agent-computer interface) 도구 디자인 원칙 정의.
- raw: ./raw/2026-08-25_anthropic-building-effective-agents.md
- quote_for_axis: "In the orchestrator-workers workflow, a central LLM dynamically breaks down tasks, delegates them to worker LLMs, and synthesizes their results."

## [17] Anthropic "How we built our multi-agent research system" (Jun 2025)
- URL: https://www.anthropic.com/engineering/multi-agent-research-system
- source_type: vendor-blog
- recency: 2025-06
- license: N/A
- axis: 06
- one_line: orchestrator-worker 패턴 production 사례. LeadResearcher가 subagent를 spawn, 각 subagent는 자체 context에서 검색, 결과는 findings로 condensed되어 합류. "Subagent output to a filesystem" 패턴.
- raw: ./raw/2026-08-25_anthropic-multi-agent-research.md
- quote_for_axis: "Each subagent might explore extensively, using tens of thousands of tokens or more, but returns only a condensed, distilled summary of its work (often 1,000-2,000 tokens)."

## [18] Anthropic "Effective context engineering for AI agents" (Sep 2025)
- URL: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
- source_type: vendor-blog
- recency: 2025-09
- license: N/A
- axis: 06
- one_line: 서브에이전트 결과를 1k–2k 토큰 요약으로 압축하는 패턴을 정식화. tool result clearing을 가장 안전한 compaction lever로 권고.
- raw: ./raw/2026-08-25_anthropic-context-engineering.md
- quote_for_axis: "Each subagent might explore extensively, using tens of thousands of tokens or more, but returns only a condensed, distilled summary of its work (often 1,000-2,000 tokens). ... One of the safest lightest touch forms of compaction is tool result clearing."

## [19] Anthropic "Scaling Managed Agents: Decoupling the brain from the hands" (Apr 2026)
- URL: https://www.anthropic.com/engineering/managed-agents
- source_type: vendor-blog
- recency: 2026-04
- license: N/A
- axis: 06
- one_line: session log = 외부 저장된 event stream, harness = getEvents()로 slice를 context에 동적으로 합치는 메타-하네스. sub-agent는 `execute(name, input) → string` 도구로 일반화.
- raw: ./raw/2026-08-25_anthropic-managed-agents.md
- quote_for_axis: "Decoupling the brain from the hands makes each hand a tool, execute(name, input) → string: a name and input go in, and a string is returned. ... And because no hand is coupled to any brain, brains can pass hands to one another."

## [20] Cognition "Don't Build Multi-Agents" (Walden Yan, 06.12.25)
- URL: https://www.cognition.ai/blog/dont-build-multi-agents
- source_type: blog (vendor / Devin)
- recency: 2025-12
- license: N/A
- axis: 06
- one_line: 다중 에이전트 아키텍처의 두 가지 원칙 — (1) full trace 공유, (2) actions carry implicit decisions. Claude Code의 read-only sub-agent, 압축 sub-agent 제안.
- raw: ./raw/2026-08-25_cognition-dont-build-multis.md
- quote_for_axis: "Share context, and share full agent traces, not just individual messages ... Actions carry implicit decisions, and conflicting decisions carry bad results."

## [21] Model Context Protocol (MCP) introduction
- URL: https://modelcontextprotocol.io/introduction
- source_type: oss-docs
- recency: 2026
- license: MIT (MCP는 오픈소스)
- axis: 06
- one_line: 도구 명세를 wire-format 표준으로 이동 — JSON-RPC. 서버 다수가 user/repo/session 스코프로 동시 노출되어 client 측에서 tool 리스트를 동적으로 merge.
- raw: ./raw/2026-08-25_mcp-introduction.md
- quote_for_axis: "Think of MCP like a USB-C port for AI applications. Just as USB-C provides a standardized way to connect electronic devices, MCP provides a standardized way to connect AI applications to external systems."

## [22] OpenAI Agents SDK (openai-agents-python) intro
- URL: https://openai.github.io/openai-agents-python/
- source_type: oss-docs
- recency: 2026
- license: MIT
- axis: 06
- one_line: Swarm 후속. handoff와 agent-as-tool 두 가지 서브에이전트 합성 패턴을 Responses API 위에서 노출 — 서브에이전트 결과는 부모의 tool result 슬롯으로 들어감.
- raw: ./raw/2026-08-25_openai-agents-sdk.md
- quote_for_axis: "Agents as tools / Handoffs, which allow agents to delegate to other agents for specific tasks ... Agents SDK when: you want the runtime to manage turns, tool execution, guardrails, handoffs, or sessions."

## [23] GEPA (Agrawal et al. 2025/2026)
- URL: https://arxiv.org/abs/2507.19457
- source_type: paper
- recency: 2025-07 (v1) / 2026-02 (v2, ICLR 2026 Oral)
- license: arXiv nonexclusive-distrib
- axis: 06
- one_line: 트래젝토리(추론 + 도구 호출 + 도구 출력 전체)를 별도 LLM이 자연어로 반성해 prompt를 재작성 — sub-agent가 trajectory를 post-hoc 재구성하는 패턴의 학술적 사례.
- raw: ./raw/2026-08-25_gepa-paper.md
- quote_for_axis: "GEPA samples trajectories (e.g., reasoning, tool calls, and tool outputs) and reflects on them in natural language to diagnose problems, propose and test prompt updates."