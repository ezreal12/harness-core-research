# 01-harness-implementations — sources

축 01 — 하네스 구현체. 2024-2026 OSS/논문/블로그/벤더 자료. 모든 자료는 `raw/` 스냅샷을 가진다. 메타 규약은 `research/_meta/BACKUP_CONVENTION.md` 참조.

---

## [1] anthropics/claude-code — GitHub README

- URL: https://github.com/anthropics/claude-code
- source_type: oss-repo
- recency: 2026
- license: unknown (Anthropic 비표준 OSS, `LICENSE.md`만 존재)
- axis: 01-harness-implementations
- one_line: Anthropic의 터미널 기반 에이전틱 코딩 도구. npm 패키지(`@anthropic-ai/claude-code`)로 배포되며 `plugins/`, `.claude/commands/` 디렉토리로 확장 가능.
- raw: ./raw/2026-08-25_repo_anthropics_claude-code_index.md
- quote_for_axis: "Claude Code is an agentic coding tool that lives in your terminal, understands your codebase, and helps you code faster by executing routine tasks, explaining complex code, and handling git workflows -- all through natural language commands." — repo는 비교적 단순한 README만 노출; 진짜 아키텍처는 `code.claude.com/docs/en/overview`에 있다.

## [2] Claude Code — Best Practices (Anthropic 공식 docs)

- URL: https://code.claude.com/docs/en/best-practices
- source_type: vendor-docs
- recency: 2026
- license: unknown (Anthropic)
- axis: 01-harness-implementations
- one_line: Claude Code의 컨텍스트 합성 6계층(CLAUDE.md, Skills, Subagents, Hooks, Auto-compaction, MCP)을 명시적으로 문서화한 페이지. 축 01의 기준 문서.
- raw: ./raw/2026-08-25_docs_code_claude_com_best-practices.md
- quote_for_axis: "Most best practices are based on one constraint: Claude's context window fills up fast, and performance degrades as it fills." + "CLAUDE.md is a special file that Claude reads at the start of every conversation... CLAUDE.md files can import additional files using `@path/to/import` syntax." + "Subagents run in their own context with their own set of allowed tools." + "Claude Code automatically compacts conversation history when you approach context limits." — 즉 시스템 프롬프트/스킬/서브에이전트/훅/자동압축/MCP의 6가지 직교 메커니즘이 Claude Code의 컨텍스트 합성.

## [3] All-Hands-AI/OpenHands (Agent Canvas) — GitHub README

- URL: https://github.com/All-Hands-AI/OpenHands
- source_type: oss-repo
- recency: 2026
- license: MIT
- axis: 01-harness-implementations
- one_line: OpenHands의 "Agent Canvas" UI 셸. OpenHands 자체 에이전트와 Claude Code, Codex, Gemini를 ACP 프로토콜로 묶는 멀티 백엔드 컨트롤러. 이벤트 기반 SDK 분리.
- raw: ./raw/2026-08-25_repo_All-Hands-AI_OpenHands_index.md
- quote_for_axis: "Agent Server is the REST API and the canonical owner of the conversation / event model." + "Agent Canvas... can use any third-party agent like Claude Code and Codex." — 이벤트 모델을 SDK가 소유하고 UI는 클라이언트. 이는 axis 01에서 가장 깔끔한 "세션은 이벤트 스트림이다" 사례.

## [4] OpenHands Software Agent SDK — Architecture overview

- URL: https://docs.openhands.dev/sdk/arch/overview
- source_type: vendor-docs
- recency: 2025
- license: MIT (OpenHands)
- axis: 01-harness-implementations
- one_line: OpenHands SDK 4-패키지 분해와 9개 핵심 컴포넌트 정의(Agent/Conversation/LLM/Tool/Events/Workspace/Skill/Condenser/Security)를 보여주는 가장 아키텍처-명시적인 페이지.
- raw: ./raw/2026-08-25_docs_openhands_sdk_arch_overview.md
- quote_for_axis: "Skill: Reusable user-defined prompts with trigger-based activation" + "Condenser: Conversation history compression for token management" + "Events: Typed event framework (e.g., action, observation, user messages, state update, etc.)" + "Security: Action risk assessment and validation before execution." — `Skill`은 lazy 로드(트리거 기반 활성화), `Condenser`는 명시적 compaction 모듈, `Events`는 타입 시스템, `Security`는 도구 실행 전 결정적 게이트. 네 가지가 모두 축 01의 답이다.

## [5] OpenHands Software Agent SDK — Repository

- URL: https://github.com/OpenHands/software-agent-sdk
- source_type: oss-repo
- recency: 2025
- license: MIT
- axis: 01-harness-implementations
- one_line: SDK의 레포. arXiv 2511.03690(2025) tech report에 의거. skills marketplace(`OpenHands/extensions`)가 `uv`/`deno` 스킬을 자동 활성화.
- raw: ./raw/2026-08-25_repo_OpenHands_software-agent-sdk_index.md
- quote_for_axis: "The Software Agent SDK is the canonical Python SDK and Agent Server implementation. It owns agents, tools, conversations, workspaces, events, and the REST/WebSocket API." + "If you enable public skills with `AgentContext(load_public_skills=True)`, the default `OpenHands/extensions` marketplace includes, for example, `uv` and `deno` skills."

## [6] cline/cline — GitHub README

- URL: https://github.com/cline/cline
- source_type: oss-repo
- recency: 2026
- license: Apache-2.0
- axis: 01-harness-implementations
- one_line: Cline은 CLI/Kanban/VS Code/JetBrains 4개 표면과 `@cline/sdk`로 export되는 동일 코어. `.clinerules`/Skills/MCP/Plan-Act 모드를 갖춘 다중 에이전트 팀 지원.
- raw: ./raw/2026-08-25_repo_cline_cline_index.md
- quote_for_axis: "Plan and Act... In Plan mode, Cline explores your codebase, asks clarifying questions, and lays out a strategy. Once you're aligned, switch to Act mode and Cline executes the plan." + "Multi-Agent Teams: A coordinator agent breaks the work into subtasks and delegates to specialist agents, each with their own tools and context. Team state persists across sessions." + "Use skills to let the model load specific rules when needed."

## [7] Cline SDK — Overview (docs.cline.bot)

- URL: https://docs.cline.bot/cline-sdk/overview
- source_type: vendor-docs
- recency: 2026
- license: Apache-2.0 (Cline)
- axis: 01-harness-implementations
- one_line: Cline의 에이전트 코어를 Node.js SDK로 노출. `@cline/core`(세션·툴·영속화), `@cline/agents`(stateless 루프), `@cline/llms`(프로바이더 게이트웨이)로 패키지 분리.
- raw: ./raw/2026-08-25_docs_cline_sdk_overview.md
- quote_for_axis: "The Cline SDK is an open source framework for building agentic applications, and is the same harness used in the Cline IDE extensions and CLI." + "browser-compatible stateless agent execution loop" + "@cline/shared... hooks, storage helpers" — 훅이 공개 API의 일부.

## [8] Aider-AI/aider — GitHub README

- URL: https://github.com/Aider-AI/aider
- source_type: oss-repo
- recency: 2026
- license: Apache-2.0
- axis: 01-harness-implementations
- one_line: 터미널 페어 프로그래밍. 핵심 차별점은 "repo map" — 전체 코드베이스의 그래프 랭킹 요약을 매 요청마다 모델에 전달.
- raw: ./raw/2026-08-25_repo_Aider-AI_aider_index.md
- quote_for_axis: "Maps your codebase: Aider makes a map of your entire codebase, which helps it work well in larger projects."

## [9] Aider — Repository map documentation

- URL: https://aider.chat/docs/repomap.html
- source_type: vendor-docs
- recency: 2024
- license: Apache-2.0 (Aider)
- axis: 01-harness-implementations
- one_line: Aider repo map 알고리즘: ctags + 그래프 랭킹(PageRank 유사)으로 의존 그래프 상의 파일 노드를 점수화하고 `--map-tokens`(기본 1k) 예산에 맞춰 가장 관련 높은 심볼만 컨텍스트에 포함.
- raw: ./raw/2026-08-25_docs_aider_repomap.md
- quote_for_axis: "Aider solves this problem by sending just the most relevant portions of the repo map. It does this by analyzing the full repo map using a graph ranking algorithm, computed on a graph where each source file is a node and edges connect files which have dependencies." — 구조적 요약으로 raw 파일 내용을 대체. 가장 깔끔한 공개 graph-retrieval 사례.

## [10] Aider — Prompt caching documentation

- URL: https://aider.chat/docs/usage/caching.html
- source_type: vendor-docs
- recency: 2024
- license: Apache-2.0 (Aider)
- axis: 01-harness-implementations
- one_line: Aider가 명시적으로 정의한 cacheable vs non-cacheable 영역: 시스템 프롬프트/읽기전용 파일/repo map/편집 파일은 캐시, 새 메시지/도구 결과는 비캐시. `--cache-keepalive-pings`로 캐시 워밍.
- raw: ./raw/2026-08-25_docs_aider_caching.md
- quote_for_axis: "Aider organizes the chat history to try and cache: The system prompt, Read only files added with `--read` or `/read-only`, The repository map, The editable files that have been added to the chat." + "By default, Anthropic keeps your cache for 5 minutes. Use `--cache-keepalive-pings N` to tell aider to ping every 5 minutes to keep the cache warm." — 캐시 경계를 가장 명시적으로 문서화한 사례.

## [11] Aider — Chat modes documentation

- URL: https://aider.chat/docs/usage/modes.html
- source_type: vendor-docs
- recency: 2024
- license: Apache-2.0 (Aider)
- axis: 01-harness-implementations
- one_line: Aider의 4개 chat mode(`code`/`ask`/`architect`/`help`). architect mode는 메인 모델(설계) + 에디터 모델(파일 편집) 두 모델을 직렬 호출하는 in-harness 2-stage 파이프라인.
- raw: ./raw/2026-08-25_docs_aider_chat_modes.md
- quote_for_axis: "In architect mode, aider sends your requests to two models... First, it sends your request to the main model which will act as an architect to propose how to solve your coding request... Aider then sends another request to an 'editor model'..." — 다중 모델 = 서브-에이전트가 아니더라도 컨텍스트 합성 패턴이 분기됨.

## [12] NousResearch/hermes-agent — GitHub README

- URL: https://github.com/NousResearch/hermes-agent
- source_type: oss-repo
- recency: 2026
- license: MIT
- axis: 01-harness-implementations
- one_line: Nous Research의 Hermes Agent(LLM이 아닌 하네스). 트레이스 압축, Honcho 사용자 모델, FTS5 세션 검색, `agentskills.io` 표준 skills, "zero-context-cost turns" via RPC.
- raw: ./raw/2026-08-25_repo_NousResearch_hermes-agent_index.md
- quote_for_axis: "Write Python scripts that call tools via RPC, collapsing multi-step pipelines into zero-context-cost turns." + "FTS5 session search with LLM summarization for cross-session recall." + "Honcho dialectic user modeling" + "trajectory_compressor.py" — "제로 컨텍스트 비용 턴"은 명시적인 컨텍스트-비용 측정 사례.

## [13] anomalyco/opencode — GitHub README (이 프로젝트 자신의 상위 에이전트)

- URL: https://github.com/anomalyco/opencode
- source_type: oss-repo
- recency: 2026
- license: MIT
- axis: 01-harness-implementations
- one_line: SST/Anomaly의 "이 코드베이스의 상위 에이전트"인 opencode. `build`/`plan`/`general` 세 내장 에이전트, `@general` 인보케이션으로 서브에이전트 호출, `AGENTS.md`/`CONTEXT.md` 컨텍스트 파일.
- raw: ./raw/2026-08-25_repo_anomalyco_opencode_index.md
- quote_for_axis: "build: Default, full-access agent for development work. plan: Read-only agent for analysis and code exploration... general: subagent for complex searches and multistep tasks. Invoked internally and externally via @general in messages."

## [14] openinterpreter/open-interpreter — GitHub README (Rust)

- URL: https://github.com/openinterpreter/open-interpreter
- source_type: oss-repo
- recency: 2026
- license: Apache-2.0
- axis: 01-harness-implementations
- one_line: 새 Rust 기반 Open Interpreter. Codex를 포크하여 Claude Code/Kimi/Qwen/DeepSeek/SWE-agent 등 다른 에이전트의 "하네스"를 단일 바이너리에서 에뮬레이트하는 비교 실험 도구.
- raw: ./raw/2026-08-25_repo_openinterpreter_open-interpreter_index.md
- quote_for_axis: "Open Interpreter is a fork of OpenAI's Codex, with a focus on emulating the agent harness that gets the best performance out of low-cost models. Use `/harness` to switch the active harness: native, claude-code, claude-code-bare, zcode, kimi-code, kimi-cli, qwen-code, deepseek-tui, swe-agent, minimal." — 단일 바이너리 안에서 5+개 production 하네스의 시스템 프롬프트 합성을 비교. 축 01에 가장 가치 있는 단일 OSS.

## [15] aaif-goose/goose — GitHub README

- URL: https://github.com/aaif-goose/goose
- source_type: oss-repo
- recency: 2026
- license: Apache-2.0
- axis: 01-harness-implementations
- one_line: Block → Linux Foundation AAIF로 이관된 Rust 기반 다목적 에이전트. `.goosehints`/`AGENTS.md`/`CLAUDE.md` 모두 수용하는 멀티-파일 컨텍스트 + 70+ MCP 익스텐션 + 레시피 기반 워크플로우.
- raw: ./raw/2026-08-25_repo_aaif-goose_goose_index.md
- quote_for_axis: "Goose... not just for code — use it for research, writing, automation, data analysis, or anything you need to get done." + "70+ extensions via MCP" + "`.goosehints` file" + recipes in `workflow_recipes/`.

## [16] continuedev/continue — GitHub README

- URL: https://github.com/continuedev/continue
- source_type: oss-repo
- recency: 2025
- license: Apache-2.0
- axis: 01-harness-implementations
- one_line: Continue는 2025년 v2.0.0 최종 릴리스 후 read-only로 전환. 컨텍스트 합성의 선구자: `.continue/config.yaml`의 "context providers"(`@codebase`, `@docs`, `@terminal`).
- raw: ./raw/2026-08-25_repo_continuedev_continue_index.md
- quote_for_axis: "Note: The `continuedev/continue` repository is no longer actively maintained and is read-only for all users... We polished Continue and did a final 2.0.0 release of the VS Code extension, CLI, and JetBrains plugin. This included removing anonymous telemetry, pulling out authentication, squashing bugs, and more." — `core/`, `actions/`, `skills/`, `.continueignore` 디렉토리가 그 시점의 "config-as-context" 설계 증거.

## [17] TabbyML/tabby — GitHub README

- URL: https://github.com/TabbyML/tabby
- source_type: oss-repo
- recency: 2025
- license: Apache-2.0
- axis: 01-harness-implementations
- one_line: Self-hosted AI 코딩 어시스턴트. 인라인 컴플리션에 특화 — 자율 에이전트가 아닌 Copilot-류 하네스. "rank fusion" 검색이 context retrieval의 axis-08 사례.
- raw: ./raw/2026-08-25_repo_TabbyML_tabby_index.md
- quote_for_axis: "Self-contained, with no need for a DBMS or cloud service. OpenAPI interface, easy to integrate with existing infrastructure." + "@-mention files to add them as chat context" + persistent pages. — 최소형 하네스 비교 기준선.

## [18] RooCodeInc/Roo-Code — GitHub README

- URL: https://github.com/RooCodeInc/Roo-Code
- source_type: oss-repo
- recency: 2026
- license: Apache-2.0
- axis: 01-harness-implementations
- one_line: Cline 포크. Code/Architect/Ask/Debug/Custom 5개 모드. 2026-05-15 archive. `.roomodes`, `.rooignore`, `.roo/` 디렉토리가 모드-별 시스템 프롬프트의 디스크 표현.
- raw: ./raw/2026-08-25_repo_RooCodeInc_Roo-Code_index.md
- quote_for_axis: "Code Mode: everyday coding, edits, and file ops. Architect Mode: plan systems, specs, and migrations. Ask Mode: fast answers, explanations, and docs. Debug Mode: trace issues, add logs, isolate root causes. Custom Modes: build specialized modes for your team or workflow."

## [19] FoundationAgents/MetaGPT — GitHub README

- URL: https://github.com/FoundationAgents/MetaGPT
- source_type: oss-repo
- recency: 2026
- license: MIT
- axis: 01-harness-implementations
- one_line: SOP = Team 패턴의 multi-agent 프레임워크. CEO/CTO/Programmer/Tester/Reviewer가 명시적 역할 프롬프트로 통신. MacNet(2024)이 1000+ 에이전트 DAG로 컨텍스트 한계 없이 동작한다고 주장.
- raw: ./raw/2026-08-25_repo_FoundationAgents_MetaGPT_index.md
- quote_for_axis: "`Code = SOP(Team)` is the core philosophy." + "MacNet supports co-operation across various topologies and among more than a thousand agents without exceeding context limits." — 축 02/04와 강하게 연결. SOP-기반 시스템 프롬프트 합성의 학술적 기반.

## [20] OpenBMB/ChatDev — GitHub README

- URL: https://github.com/OpenBMB/ChatDev
- source_type: oss-repo
- recency: 2026
- license: Apache-2.0
- axis: 01-harness-implementations
- one_line: ChatDev 2.0/DevAll — YAML-기반 멀티에이전트 오케스트레이션 플랫폼. "context flows"가 명시적인 DAG 엣지. memory 모듈 first-class. NeurIPS 2025 Puppeteer 논문.
- raw: ./raw/2026-08-25_repo_OpenBMB_ChatDev_index.md
- quote_for_axis: "It empowers users to rapidly build and execute customized multi-agent systems through simple configuration... define agents, workflows, and tasks to orchestrate complex scenarios... Visual canvas to design your multi-agent systems. Configure node parameters, define context flows, and orchestrate complex agent interactions with drag-and-drop ease."

## [21] SWE-agent/SWE-agent — GitHub README (Princeton NLP)

- URL: https://github.com/SWE-agent/SWE-agent
- source_type: oss-repo
- recency: 2025
- license: MIT
- axis: 01-harness-implementations
- one_line: NeurIPS 2024. "Agent-Computer Interfaces Enable Automated Software Engineering" — ACIs(툴 정의 + 옵저베이션 처리 + 히스토리 요약)가 모델보다 더 중요하다는 결과를 양적 실험으로 입증. yaml 기반 harness 파라미터화.
- raw: ./raw/2026-08-25_repo_SWE-agent_SWE-agent_index.md
- quote_for_axis: "SWE-agent enables your language model of choice (e.g. GPT-4o or Claude Sonnet 4) to autonomously use tools to fix issues in real GitHub repositories... Configurable & fully documented: Governed by a single `yaml` file... Made for research: Simple & hackable by design." + `trajectories/` — ACIs가 축 01의 가장 핵심 개념이라는 학계 입장.

## [22] AutoCodeRoverSG/auto-code-rover — GitHub README

- URL: https://github.com/AutoCodeRoverSG/auto-code-rover
- source_type: oss-repo
- recency: 2024-2025
- license: unknown (LICENSE file present)
- axis: 01-harness-implementations
- one_line: SWE-bench용 2-단계 하네스 (Context retrieval → Patch generation). PSA(Program-Structure-Aware) 검색 API가 AST 위에서 동작. 태스크당 <$0.7.
- raw: ./raw/2026-08-25_repo_AutoCodeRoverSG_auto-code-rover_index.md
- quote_for_axis: "AutoCodeRover works in two stages: 🔎 Context retrieval: The LLM is provided with code search APIs to navigate the codebase and collect relevant context. 💊 Patch generation: The LLM tries to write a patch, based on retrieved context." + "Code search APIs are *Program Structure Aware*. Instead of searching over files by plain string matching, AutoCodeRover searches for relevant code context (methods/classes) in the abstract syntax tree."

## [23] Cursor — Documentation welcome (models + capabilities)

- URL: https://docs.cursor.com/welcome
- source_type: vendor-docs
- recency: 2026
- license: unknown (Cursor/Anysphere)
- axis: 01-harness-implementations
- one_line: Cursor는 plugins + skills + MCPs + rules 네 가지 컨텍스트 커스터마이즈 메커니즘을 명시. 50+ 모델을 라우팅하며 캐시 정책이 모델마다 다름.
- raw: ./raw/2026-08-25_docs_cursor_welcome.md
- quote_for_axis: "Customize Cursor: Add plugins, skills, MCPs, and rules from one place." + 캐시 비용 표: Claude 4.5 Haiku "Cache: writes 1.25x, reads 0.1x" — 캐시 경계가 모델 선택에 의존한다는 사실을 보여줌.

## [24] Cursor — "Cloud Agents and Cursor Harness Improvements" (changelog 2026-08-19)

- URL: https://cursor.com/changelog/08-19-26
- source_type: release-notes
- recency: 2026
- license: unknown (Cursor/Anysphere)
- axis: 01-harness-implementations
- one_line: Cursor의 2026-08-19 릴리스 노트. "Cursor harness" 자체를 명시적으로 언급하며, 서브에이전트 VM 격리, /goal, Custom modes(always-on skills), 이벤트 구독, 무중단 steering 메시지 도입.
- raw: ./raw/2026-08-25_changelog_cursor_08-19-26.md
- quote_for_axis: "We're continuing to improve cloud agents and the Cursor harness so always-on agents can operate as a system, building and shipping software on their own without the need for intervention at each loop." + "Subagents can now run on their own virtual machines. Each gets an isolated copy of the project with clean context in its own cloud environment." + "Custom modes... a skill that stays pinned in the chat. Custom modes keep agents focused on a skill - you can think about it like 'always on' skills."

## [25] Cursor — "Agent swarms and the new model economics" blog

- URL: https://cursor.com/blog/agent-swarm-model-economics
- source_type: blog
- recency: 2026
- license: unknown (Cursor/Anysphere)
- axis: 01-harness-implementations
- one_line: Cursor의 swarm 아키텍처. Planner(frontier 모델)+Worker(저가 모델) 트리 분해. SQLite-from-scratch 실험: Opus 4.8 planner + Composer 2.5 worker 하이브리드가 GPT-5.5 단독 대비 1/8 비용, 9,908 LOC vs 64,305.
- raw: ./raw/2026-08-25_blog_cursor_agent-swarm-model-economics.md
- quote_for_axis: "In a swarm, a planner never implements, so its context never fills with low-level detail, and a worker never plans, so it can spend all its context on one narrow piece of work." + "We suspect the ability to scale the agent swarm comes from this context efficiency, more than from parallelism itself." + "It's a folder owned entirely by the agents, whose index.md is automatically injected into every agent at start." — Field Guide = swarm 내부의 공유 CLAUDE.md.

## [26] Cognition — "Don't Build Multi-Agents" (Walden Yan, 2025-06-12)

- URL: https://cognition.ai/blog/dont-build-multi-agents
- source_type: blog
- recency: 2025
- license: unknown (Cognition proprietary)
- axis: 01-harness-implementations
- one_line: Devin/Cognition의 반대 입장. 두 원칙 — (1) 컨텍스트 공유 + 전체 트레이스 공유, (2) 액션은 암묵적 결정을 내포함. 다중 에이전트는 이 둘을 위반해 신뢰성을 잃음. 전용 압축 모델로 single-threaded linear agent 권장.
- raw: ./raw/2026-08-25_blog_cognition_dont-build-multi-agents.md
- quote_for_axis: "Share context, and share full agent traces, not just individual messages" + "Actions carry implicit decisions, and conflicting decisions carry bad results" + "Claude Code is an example of an agent that spawns subtasks. However, it never does work in parallel with the subtask agent, and the subtask agent is usually only tasked with answering a question, not writing any code." — Cursor swarm과 정면으로 반대. 축 01의 핵심 토론.

## [27] Devin / Windsurf — Unified docs (Cognition, 2026)

- URL: https://docs.devin.ai/
- source_type: vendor-docs
- recency: 2026
- license: unknown (Cognition proprietary)
- axis: 01-harness-implementations
- one_line: Cognition이 Windsurf를 인수 후 단일화된 Devin Desktop/CLI 문서. "Devin Local — our next-generation agent harness, shared with Devin CLI" 공식 "harness" 용어 사용. Memories/Rules/MCP가 컨텍스트 합성 메커니즘.
- raw: ./raw/2026-08-25_docs_devin_desktop_welcome.md
- quote_for_axis: "Devin Local — Our next-generation agent harness, shared with Devin CLI. Runs on your machine as the primary local agent." + "Memories and rules help customize behavior" + "MCP servers extend the agent's capabilities." — Windsurf Cascade는 이제 Devin 안으로 통합됨.

## [28] Manus — "Context Engineering for AI Agents: Lessons from Building Manus" (Yichao 'Peak' Ji, 2025-07-18)

- URL: https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus
- source_type: blog
- recency: 2025
- license: unknown (Manus proprietary)
- axis: 01-harness-implementations
- one_line: Manus의 컨텍스트 엔지니어링 6원칙. **KV-cache hit rate가 가장 중요한 단일 메트릭**; 파일 시스템을 외부 메모리로 사용; 실패 흔적을 컨텍스트에 유지; attention을 리사이테이션으로 조작.
- raw: ./raw/2026-08-25_blog_manus_context-engineering.md
- quote_for_axis: "If I had to choose just one metric, I'd argue that the **KV-cache hit rate is the single most important metric** for a production-stage AI agent." + "Keep your prompt prefix stable... Make your context append-only... Mark cache breakpoints explicitly when needed." + "We treat the file system as the ultimate context in Manus: unlimited in size, persistent by nature, and directly operable by the agent itself." + "Manus... average input-to-output token ratio is around 100:1." — 축 01의 가장 영향력 있는 단일 글.

## [29] Manus — "Wide Research: Beyond the Context Window" (2025-10-29)

- URL: https://manus.im/blog/manus-wide-research-solve-context-problem
- source_type: blog
- recency: 2025
- license: unknown (Manus proprietary)
- axis: 01-harness-implementations
- one_line: Manus의 "fabrication threshold" 현상과 Wide Research 아키텍처 — 각 서브에이전트가 fresh empty context window와 full VM을 받고, 서브에이전트끼리는 통신하지 않음.
- raw: ./raw/2026-08-25_blog_manus_wide_research.md
- quote_for_axis: "By the time the model reaches the eighth or ninth item, the context window is under immense strain... The model enters fabrication mode." + "Wide Research: Instead of asking one processor to handle n items sequentially, we deploy n parallel sub-agents to process n items simultaneously." + "the sub-agents do not communicate with each other, all coordination flows through the main controller. This prevents context pollution and maintains independence." — sub-agent context isolation의 정량적 근거.

---

## 부록 — URL이 있으나 raw/가 없는 자료 (404 / 결측)

- `https://github.com/NousResearch/Hermes` — 404. 올바른 URL은 `https://github.com/NousResearch/hermes-agent`로 추정되어 [12]에서 채택. hermes-function-calling은 별도 repo(메뉴얼 #28에서 언급)이나 raw 미수집.
- `https://github.com/AutoCodeRover/AutoCodeRover` (SEARCH_KEYWORDS 명시) — 404. 실제 repo는 `https://github.com/AutoCodeRoverSG/auto-code-rover` [22].
- `https://github.com/PRIME-RL/SWE-agent` — 404. 실제 repo는 `https://github.com/SWE-agent/SWE-agent` [21].
- `https://manus.im/blog/introducing-Manus` — 404. 대신 `https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus` [28] 및 `manus.im/blog/manus-wide-research-solve-context-problem` [29] 채택.
- `https://docs.cursor.com/agent/loop` — Cursor docs는 정적 welcome 페이지로 redirect. [23]에서 welcome 페이지만 채택.
- `https://docs.devin.ai/cascade/overview` — 404. Windsurf/Cascade 문서가 Devin docs로 통합됨. [27] 채택.
- `https://blog.aider.chat/2023/10/22/repomap.html` — transport error. `aider.chat/docs/repomap.html` [9]로 대체.
- Trae (ByteDance) — 공개 아키텍처 문서 없음. 부록에서 명시.

## 부록 — 라이선스 미확보 자료

- anthropics/claude-code, Tabby (일부 표시는 Apache이나 본 README에서는 미확인), Cline/Cursor/Devin/Manus/Cognition — 모두 unknown 또는 N/A로 처리. README/LICENSE.md 표기만 따랐고 본문 검토는 BACKUP_CONVENTION 규칙에 따라 생략.