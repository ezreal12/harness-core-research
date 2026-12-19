# 12 — session-state-management · sources

Surveyed 2026-08-25 for research axis "장기 세션·분기·재개 시 컨텍스트 재구성".

## [1] Anthropic — Harness design for long-running application development
- URL: https://www.anthropic.com/engineering/harness-design-long-running-apps
- source_type: vendor-docs
- recency: 2026-03-24
- license: unknown (Anthropic blog)
- axis: 12 — session-state-management
- one_line: Compaction-vs-context-reset 비교; "context anxiety"로 인한 Sonnet 4.5 reset 필요 → Opus 4.5에서 자동 compaction으로 복귀한 일화.
- raw: ./raw/2026-08-25_anthropic-harness-long-running.md
- quote_for_axis: "Context resets—clearing the context window entirely and starting a fresh agent, combined with a structured handoff that carries the previous agent's state and the next steps—addresses both these issues. ... In our earlier testing, we found Claude Sonnet 4.5 exhibited context anxiety strongly enough that compaction alone wasn't sufficient to enable strong long task performance, so context resets became essential to the harness design."

## [2] Anthropic — Scaling Managed Agents: Decoupling the brain from the hands
- URL: https://www.anthropic.com/engineering/managed-agents
- source_type: vendor-docs
- recency: 2026-04-08
- license: unknown (Anthropic blog)
- axis: 12
- one_line: Session을 append-only 외부 log로 모델 컨텍스트 밖에서 보관하고 `getEvents()`로 슬라이스 조회 — compaction의 비가역성 한계를 우회.
- raw: ./raw/2026-08-25_anthropic-managed-agents.md
- quote_for_axis: "In Managed Agents, the session provides this same benefit, serving as a context object that lives outside Claude's context window. ... The interface, `getEvents()`, allows the brain to interrogate context by selecting positional slices of the event stream."

## [3] Anthropic — Effective context engineering for AI agents
- URL: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
- source_type: vendor-docs
- recency: 2025-09-29
- license: unknown (Anthropic blog)
- axis: 12
- one_line: long-horizon 3-techniques (compaction / note-taking / multi-agent); Claude Code compaction 발동 조건 = 컨텍스트 한계 도달, NOTES.md cross-session.
- raw: ./raw/2026-08-25_anthropic-effective-context-engineering.md
- quote_for_axis: "In Claude Code, for example, we implement this by passing the message history to the model to summarize and compress the most critical details. The model preserves architectural decisions, unresolved bugs, and implementation details while discarding redundant tool outputs or messages. The agent can then continue with this compressed context plus the five most recently accessed files."

## [4] Anthropic — Managing context on the Claude Developer Platform
- URL: https://claude.com/blog/context-management
- source_type: vendor-docs
- recency: 2025-09-29
- license: unknown (Anthropic blog)
- axis: 12
- one_line: Sonnet 4.5의 context editing(자동 stale tool clear) + memory tool(클라이언트 사이드 영속) — 100-turn 웹서치 -84% 토큰, +39% 정확도.
- raw: ./raw/2026-08-25_anthropic-context-management.md
- quote_for_axis: "On an internal evaluation set for agentic search, ... combining the memory tool with context editing improved performance by 39% over baseline. Context editing alone delivered a 29% improvement. In a 100-turn web search evaluation, context editing enabled agents to complete workflows that would otherwise fail due to context exhaustion—while reducing token consumption by 84%."

## [5] Anthropic — Compaction (server-side beta docs)
- URL: https://platform.claude.com/docs/en/build-with-claude/compaction
- source_type: vendor-docs
- recency: 2026-01-12 (beta header `compact-2026-01-12`)
- license: unknown (Anthropic docs)
- axis: 12
- one_line: `compact_20260112` — input_tokens ≥ 150k(default; min 50k)에서 자동 요약, `compaction` block을 메시지 목록에 append하면 이전 컨텐츠 자동 폐기.
- raw: ./raw/2026-08-25_anthropic-compaction.md
- quote_for_axis: "On subsequent requests, append the response to your messages. The API automatically drops all content blocks prior to the `compaction` block, continuing the conversation from the summary."

## [6] Anthropic — Memory tool docs
- URL: https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool
- source_type: vendor-docs
- recency: 2025-08-18 (tool spec version)
- license: unknown (Anthropic docs)
- axis: 12
- one_line: client-side `/memories` 디렉터리(view/create/str_replace/insert/delete/rename). 자동 주입: "ALWAYS VIEW YOUR MEMORY DIRECTORY BEFORE DOING ANYTHING ELSE."
- raw: ./raw/2026-08-25_anthropic-memory-tool.md
- quote_for_axis: "Memory lives entirely in your application. A later conversation continues from the same memory when it sends the same `tools` entry and your handler serves the same store."

## [7] Anthropic — Memory & context management cookbook (Sonnet 4.6)
- URL: https://platform.claude.com/cookbook/tool-use-memory-cookbook
- source_type: vendor-docs (cookbook/notebook)
- recency: 2026 (rebuilt for Sonnet 4.6)
- license: MIT (anthropic-cookbooks)
- axis: 12
- one_line: Session 1/2 cross-conversation learning + Session 3 자동 정리 데모. 프로덕션 권장 트리거 = "30-40k tokens" 입력 토큰.
- raw: ./raw/2026-08-25_anthropic-memory-cookbook.md
- quote_for_axis: "As context grew during multiple reviews with extended thinking enabled, context editing was applied: 1) Thinking blocks cleared, 2) Tool results cleared, 3) Memory files intact, 4) Token usage managed. This demonstrates the key benefit: Short-term memory (conversation context + thinking) → Cleared to save space. Long-term memory (stored patterns) → Persists across sessions."

## [8] Anthropic — Context editing (beta)
- URL: https://docs.claude.com/en/docs/build-with-claude/context-editing
- source_type: vendor-docs
- recency: 2025-09 (tool clear `clear_tool_uses_20250919`) / 2025-10 (thinking clear `clear_thinking_20251015`)
- license: unknown (Anthropic docs)
- axis: 12
- one_line: server-side 미세 조정 — 도구 결과/사고 블록만 골라서 placeholder로 치환. `trigger.input_tokens` ≥ N, `keep.tool_uses`/N 보존.
- raw: ./raw/2026-08-25_anthropic-context-editing.md
- quote_for_axis: "Context editing is applied server-side before the prompt reaches Claude. Your client application maintains the full, unmodified conversation history. You do not need to sync your client state with the edited version."

## [9] Anthropic — Effective harnesses for long-running agents
- URL: https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents
- source_type: vendor-docs
- recency: 2025-11-26
- license: unknown (Anthropic blog)
- axis: 12
- one_line: initializer + coding agent 패턴 (정석 resumable harness). `init.sh`, `claude-progress.txt`, JSON feature list, 매 세션 `pwd/git log/progress/features/init.sh` 5-단계를 환경 회복의 표준 절차로 제시.
- raw: ./raw/2026-08-25_anthropic-effective-harnesses-long-running.md
- quote_for_axis: "The core challenge of long-running agents is that they must work in discrete sessions, and each new session begins with no memory of what came before. ... We developed a two-fold solution ... an initializer agent that sets up the environment on the first run, and a coding agent that is tasked with making incremental progress in every session, while leaving clear artifacts for the next session."

## [10] Anthropic — Building effective agents
- URL: https://www.anthropic.com/research/building-effective-agents
- source_type: vendor-docs
- recency: 2024-12-19 (with 2026 update note pointing to Managed Agents)
- license: unknown (Anthropic research)
- axis: 12
- one_line: workflow-vs-agent 구분 + 5 패턴 카탈로그. 본 축에서 "context rotation across long horizons"의 이론적 토대로 인용 (특히 augmented LLM 블록이 context state의 최소 단위임을 재확인).
- raw: ./raw/2026-08-25_anthropic-building-effective-agents.md
- quote_for_axis: "The basic building block of agentic systems is an LLM enhanced with augmentations such as retrieval, tools, and memory. Our current models can actively use these capabilities—generating their own search queries, selecting appropriate tools, and determining what information to retain."

## [11] OpenAI — Compaction (server-side)
- URL: https://developers.openai.com/api/docs/guides/compaction
- source_type: vendor-docs
- recency: 2025-2026
- license: unknown (OpenAI docs)
- axis: 12
- one_line: `context_management: [{type: "compaction", compact_threshold: 200000}]`로 server-side 자동 압축; 또는 명시적 `POST /responses/compact`. 결과는 **encrypted opaque item**.
- raw: ./raw/2026-08-25_openai-compaction.md
- quote_for_axis: "The returned compaction item carries forward key prior state and reasoning into the next run using fewer tokens. It is opaque and not intended to be human-interpretable."

## [12] OpenAI — Conversation state
- URL: https://platform.openai.com/docs/guides/conversation-state
- source_type: vendor-docs
- recency: 2025-2026
- license: unknown (OpenAI docs)
- axis: 12
- one_line: 세 가지 방식 — 수동 message array / `previous_response_id` 체이닝 / Conversations API (durable id). WebSocket 모드는 lane별 fork 가능.
- raw: ./raw/2026-08-25_openai-conversation-state.md
- quote_for_axis: "The Conversations API works with the Responses API to persist conversation state as a long-running object with its own durable identifier. After creating a conversation object, you can keep using it across sessions, devices, or jobs. Conversations store items, which can be messages, tool calls, tool outputs, and other data."

## [13] OpenAI — Memory and new controls for ChatGPT
- URL: https://openai.com/index/memory-and-new-controls-for-chatgpt/
- source_type: vendor-docs
- recency: 2024-02-13 (with updates 2024-09-05, 2025-04-10, 2025-06-03)
- license: unknown (OpenAI blog)
- axis: 12
- one_line: ChatGPT memory = cross-session 단방향 write (saved memories + chat history insights). Temporary Chat = memory 비활성 분기. GPT별 별도 메모리.
- raw: ./raw/2026-08-25_openai-chatgpt-memory.md
- quote_for_axis: "April 10, 2025 update: Memory in ChatGPT is now more comprehensive. In addition to the saved memories that were there before, it now references all your past conversations to deliver responses that feel more relevant and tailored to you. This means memory now works in two ways: 'saved memories' you've asked it to remember and 'chat history', which are insights ChatGPT gathers from past chats to improve future ones."

## [14] OpenAI — Memory FAQ (Help Center)
- URL: https://help.openai.com/en/articles/8590148-memory-faq
- source_type: vendor-docs
- recency: 2025-2026 (updated ~10 days before fetch)
- license: unknown (OpenAI)
- axis: 12
- one_line: Memory summary = 자동 합성(synthesis)으로 사용자 편집 가능. 출처 = custom instructions / past chats / files / memories. 메모리 삭제 ≠ 채팅 삭제.
- raw: ./raw/2026-08-25_openai-memory-faq.md
- quote_for_axis: "ChatGPT's memories evolve with your interactions and aren't linked to specific conversations. Deleting a chat doesn't erase its memories; you must delete the memory itself. ... To fully delete something ChatGPT may know about you, you'll need to delete every source where it appears, including past chats, archived chats, files, the memory summary, and disconnect any connected apps."

## [15] OpenAI — Temporary Chat FAQ
- URL: https://help.openai.com/en/articles/8914046-temporary-chat-faq
- source_type: vendor-docs
- recency: 2025-2026
- license: unknown (OpenAI)
- axis: 12
- one_line: 세션의 memory-bypass 모드. personal memory 액세스/쓰기 둘 다 비활성; compliance API에서는 30일 보존 (default 보존 무시).
- raw: ./raw/2026-08-25_openai-temporary-chat.md
- quote_for_axis: "Temporary Chats are available by accessing the Compliance API. Temporary chats will be available in the Compliance API for 30 days regardless if a custom retention period is defined."

## [16] LangChain — Agents (`create_agent` + Thread ID resume)
- URL: https://docs.langchain.com/oss/python/langchain/agents
- source_type: vendor-docs
- recency: 2025-2026
- license: unknown (LangChain docs)
- axis: 12
- one_line: `AgentState.messages` append-only; `thread_id` + `checkpointer` (InMemorySaver/Sqlite/etc.) = OSS 표준 resumable session. `Deep Agents` 프리빌트 = 메모리+서브에이전트+요약 합본.
- raw: ./raw/2026-08-25_langchain-agents.md
- quote_for_axis: "All agents include a sequence of messages in their state; to invoke the agent, pass a new message along with a `thread_id` so the agent can persist and resume conversation history. Persisting conversation history with `thread_id` requires the agent to be configured with a checkpointer."

## [17] LangGraph — Graph API (state/reducer/branching primitives)
- URL: https://docs.langchain.com/oss/python/langgraph/graph-api
- source_type: vendor-docs
- recency: 2025-2026
- license: unknown (LangChain docs)
- axis: 12
- one_line: `MessagesState` + `add_messages` reducer = idempotent message history. `Command(goto, graph=Command.PARENT)` = subgraph → parent 분기. 그래프 마이그레이션 정책(전체 위상/키 이름 변경 등)이 직렬화 가능한 session metadata의 한계.
- raw: ./raw/2026-08-25_langgraph-graph-api.md
- quote_for_axis: "For threads at the end of the graph (i.e. not interrupted) you can change the entire topology of the graph (i.e. all nodes and edges, remove, add, rename, etc). For threads currently interrupted, we support all topology changes other than renaming / removing nodes."

## [18] LangSmith — Observability (session replay layer)
- URL: https://docs.langchain.com/langsmith/observability
- source_type: vendor-docs
- recency: 2025-2026
- license: unknown (LangChain docs)
- axis: 12
- one_line: LangSmith = 표준 LLM/에이전트 session replay 툴링. trace-level filter/export/compare/dashboard/rules/webhook/online eval 지원.
- raw: ./raw/2026-08-25_langsmith-observability.md
- quote_for_axis: "LangSmith Observability provides full visibility into your LLM application: from individual traces to production-wide performance metrics."

## [19] Park, O'Brien, Cai, Morris, Liang, Bernstein — Generative Agents: Interactive Simulacra of Human Behavior (arXiv)
- URL: https://arxiv.org/abs/2304.03442
- source_type: paper
- recency: 2023-04-07 (v1) / 2023-08-06 (v2)
- license: arXiv non-exclusive-distrib
- axis: 12
- one_line: memory stream (NL observations) + importance-based retrieval + reflection = "어떤 컨텍스트 조각을 다시 모델에 보낼지"의 골조. 본 축에서 1차 토대.
- raw: ./raw/2026-08-25_park2023-generative-agents.md
- quote_for_axis: "To enable generative agents, we describe an architecture that extends a large language model to store a complete record of the agent's experiences using natural language, synthesize those memories over time into higher-level reflections, and retrieve them dynamically to plan behavior."

## [20] Letta — Stateful agents / conversations / fork / compact
- URL: https://docs.letta.com/v1-sdk/concepts/stateful-agents/
- source_type: vendor-docs
- recency: 2025-2026
- license: unknown (Letta docs)
- axis: 12
- one_line: Letta는 messages/runs/conversations/compact/fork 모두 1급 리소스. attachment 기반 in-context memory blocks. Stateful agent = DB 영속 + 컨텍스트 외부.
- raw: ./raw/2026-08-25_letta-stateful-agents.md
- quote_for_axis: "In Letta, all state, includes memories, user messages, reasoning, tool calls, are all persisted in a database, so they are never lost, even once evicted from the context window. Important 'core' memories are injected into the context window of the LLM, and the agent can modify its own memories through tools."

## [21] Helicone — Sessions (lightweight session replay API)
- URL: https://docs.helicone.ai/features/sessions
- source_type: vendor-docs
- recency: 2025-2026
- license: unknown (Helicone)
- axis: 12
- one_line: 헤더 3개(`Helicone-Session-Id` / `-Session-Path` / `-Session-Name`)로 trace group + 계층 + 이름. path는 "시간순이 아니라 기능별 그룹".
- raw: ./raw/2026-08-25_helicone-sessions.md
- quote_for_axis: "Sessions group these related requests together, letting you trace the entire agent flow from initial user input to final response in one unified view. ... Think of session paths as conceptual groupings rather than chronological order. Requests with the same path represent the same 'type' of work, even if they happen at different times."

## [22] OpenAI — Introducing GPTs (2023-11-06)
- URL: https://openai.com/index/introducing-gpts/
- source_type: vendor-docs
- recency: 2023-11-06
- license: unknown (OpenAI)
- axis: 12 (supplementary; per-GPT memory scoping comes from this announcement)
- one_line: GPTs are "custom versions of ChatGPT" — 본 축에서 "GPT마다 별도 메모리" 규칙의 시작점.
- raw: ./raw/2026-08-25_openai-introducing-gpts.md
- quote_for_axis: "We're rolling out custom versions of ChatGPT that you can create for a specific purpose—called GPTs. GPTs are a new way for anyone to create a tailored version of ChatGPT to be more helpful in their daily life, at specific tasks, at work, or at home."
