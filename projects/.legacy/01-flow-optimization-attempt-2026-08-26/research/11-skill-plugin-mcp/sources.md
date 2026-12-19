# 11 — skill-plugin-mcp: sources

> 축 11 (MCP·Skills·플러그인이 도구 명세의 합성을 어떻게 표준화하는가). 16 entries. 모든 항목은 webfetch로 raw 스냅샷이 raw/ 폴더에 저장되어 있다.

## [1] MCP introduction (modelcontextprotocol.io)
- URL: https://modelcontextprotocol.io/introduction
- source_type: vendor-docs / official
- recency: 2026
- license: MIT (MCP protocol)
- axis: 11
- one_line: MCP 공식 소개 — JSON-RPC 2.0 위의 호스트/클라이언트/서버 토폴로지로, Claude/ChatGPT/VS Code/Cursor가 모두 지원.
- raw: ./raw/2026-08-25_mcp-introduction.md
- quote_for_axis: "Think of MCP like a USB-C port for AI applications. Just as USB-C provides a standardized way to connect electronic devices, MCP provides a standardized way to connect AI applications to external systems."

## [2] MCP Specification (modelcontextprotocol.io/specification)
- URL: https://modelcontextprotocol.io/specification/2025-06-18
- source_type: oss-spec / official
- recency: 2025-06-18 (revision; newer 2025-11-25 schema in repo, 2026-07-28 in docs)
- license: MIT
- axis: 11
- one_line: MCP의 JSON-RPC 2.0 베이스, 서버의 Resources/Prompts/Tools 3-primitive, 클라이언트의 Sampling/Roots/Elicitation 3-feature를 정의한 표준.
- raw: ./raw/2026-08-25_mcp-specification.md
- quote_for_axis: "The protocol uses JSON-RPC 2.0 messages to establish communication between: Hosts (LLM applications), Clients (connectors), Servers (services that provide context and capabilities)."

## [3] MCP Architecture overview (modelcontextprotocol.io/docs/learn/architecture)
- URL: https://modelcontextprotocol.io/docs/learn/architecture
- source_type: oss-docs / official
- recency: 2026
- license: MIT
- axis: 11
- one_line: MCP 호스트-클라이언트-서버 3-tier 구조, 데이터/트랜스포트 2-레이어, 멀티 서버 통합과 tool list 응답의 cacheable (`ttlMs`, `cacheScope`) 메타.
- raw: ./raw/2026-08-25_mcp-architecture.md
- quote_for_axis: "Visual Studio Code acts as an MCP host. When Visual Studio Code establishes a connection to an MCP server, such as the Sentry MCP server, the Visual Studio Code runtime instantiates an MCP client object that maintains the connection."

## [4] modelcontextprotocol/modelcontextprotocol (GitHub)
- URL: https://github.com/modelcontextprotocol/modelcontextprotocol
- source_type: oss-repo
- recency: 2026
- license: MIT
- axis: 11
- one_line: MCP 공식 사양/스키마/문서 레포. `schema/2025-11-25/schema.ts`이 최신 schema 소스, `docs/2026-07-28`가 최신 docs 빌드.
- raw: ./raw/2026-08-25_mcp-repo-readme.md
- quote_for_axis: "MCP specification, MCP protocol schema, Official MCP documentation. The schema is defined in TypeScript first, but made available as JSON Schema as well, for wider compatibility."

## [5] Build an MCP server quickstart (modelcontextprotocol.io)
- URL: https://modelcontextprotocol.io/docs/develop/build-server
- source_type: oss-docs / official
- recency: 2026
- license: MIT
- axis: 11
- one_line: Python/TypeScript/Java/Kotlin/C# SDK로 MCP 서버 만드는 quickstart — Python type hints + docstring에서 자동으로 JSON Schema 생성.
- raw: ./raw/2026-08-25_mcp-build-server-quickstart.md
- quote_for_axis: "The MCPServer class uses Python type hints and docstrings to automatically generate tool definitions, making it easy to create and maintain MCP tools."

## [6] Anthropic tool use docs (docs.claude.com)
- URL: https://docs.claude.com/en/docs/agents-and-tools/tool-use/overview
- source_type: vendor-docs
- recency: 2026
- license: Anthropic proprietary docs
- axis: 11
- one_line: Claude의 tool use 라운드트립 — tools는 top-level 필드, 응답은 tool_use 블록, 결과는 user-role tool_result 블록으로 `tool_use_id` 링크.
- raw: ./raw/2026-08-25_anthropic-tool-use.md
- quote_for_axis: "Your code executes the operation and sends back a `tool_result`. ... {role: 'user', content: [{type: 'tool_result', tool_use_id: $tool_use_id, content: $weather}]}"

## [7] Anthropic Agent Skills announcement (claude.com blog)
- URL: https://www.anthropic.com/news/skills
- source_type: blog / vendor-docs
- recency: 2025-10-16 (updated 2025-12-18)
- license: Anthropic proprietary blog
- axis: 11
- one_line: Skills의 4-특성(Composable/Portable/Efficient/Powerful), API/Claude Code/Claude apps 3-서피스, 조직 관리 및 디렉터리 추가 (2025-12-18).
- raw: ./raw/2026-08-25_introducing-skills.md
- quote_for_axis: "Skills are folders that include instructions, scripts, and resources that Claude can load when needed. ... Claude will only access a skill when it's relevant to the task at hand."

## [8] Anthropic Agent Skills engineering deep-dive
- URL: https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills
- source_type: blog / vendor-docs
- recency: 2025-10-16
- license: Anthropic proprietary blog
- axis: 11
- one_line: Skills의 3-level progressive disclosure 설계 + filesystem/code-execution 결합으로 사실상 무제한 컨텍스트 번들링 가능.
- raw: ./raw/2026-08-25_agent-skills-engineering.md
- quote_for_axis: "At startup, the agent pre-loads the `name` and `description` of every installed skill into its system prompt. This metadata is the first level of progressive disclosure."

## [9] Claude Agent Skills API overview (platform.claude.com)
- URL: https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview
- source_type: vendor-docs
- recency: 2026
- license: Anthropic proprietary docs
- axis: 11
- one_line: Skills 시스템 프롬프트 주입 방식, Level 1/2/3 토큰 비용, cross-surface 비공유, name/description 필드 제약.
- raw: ./raw/2026-08-25_claude-skills-api-overview.md
- quote_for_axis: "Level 1: Metadata — Always (at startup) — ~100 tokens per Skill — name + description from YAML. Level 2: Instructions — When Skill is triggered — Under 5k tokens — SKILL.md body."

## [10] Claude Code Skills docs (code.claude.com)
- URL: https://code.claude.com/docs/en/skills
- source_type: vendor-docs
- recency: 2026
- license: Anthropic proprietary docs
- axis: 11
- one_line: Claude Code의 Skill 위치(enterprise/personal/project/plugin), frontmatter 19-필드, `disable-model-invocation`, `context: fork` 서브에이전트, dynamic context injection.
- raw: ./raw/2026-08-25_claude-code-skills.md
- quote_for_axis: "Claude Code skills follow the Agent Skills open standard, which works across multiple AI tools. Claude Code extends the standard with additional features like invocation control, subagent execution, and dynamic context injection."

## [11] Agent Skills open-standard site (agentskills.io)
- URL: https://agentskills.io
- source_type: vendor-docs / open-standard
- recency: 2026
- license: Open standard (spec hosted at github.com/agentskills/agentskills)
- axis: 11
- one_line: Skills의 공식 표준 사이트. SKILL.md 폴더 구조, 3-stage progressive disclosure, 40+ vendor adoption 명단 (Claude, ChatGPT, opencode, Cursor, etc.).
- raw: ./raw/2026-08-25_agentskills-io.md
- quote_for_axis: "Agents load skills through progressive disclosure, in three stages: Discovery (metadata), Activation (full instructions), Execution (follow + optional code/references)."

## [12] OpenAI Function Calling guide (platform.openai.com)
- URL: https://platform.openai.com/docs/guides/function-calling
- source_type: vendor-docs
- recency: 2026
- license: OpenAI proprietary docs
- axis: 11
- one_line: OpenAI Responses API의 tool 정의 shape, function_call_output 결과, namespaces/tool_search 지연 로딩, strict schema 모드.
- raw: ./raw/2026-08-25_openai-function-calling.md
- quote_for_axis: "Under the hood, functions are injected into the system message in a syntax the model has been trained on. This means callable function definitions count against the model's context limit and are billed as input tokens."

## [13] OpenAI MCP / Connectors guide (developers.openai.com/api/docs/mcp)
- URL: https://developers.openai.com/api/docs/mcp
- source_type: vendor-docs
- recency: 2026
- license: OpenAI proprietary docs
- axis: 11
- one_line: OpenAI의 MCP 통합 — Responses API의 `tools: [{type: "mcp", server_url, allowed_tools, require_approval}]`, deep-research용 `search`/`fetch` 호환 스키마, structuredContent+content 이중 응답.
- raw: ./raw/2026-08-25_openai-mcp-connectors.md
- quote_for_axis: "The final tool response should look like: `{ structuredContent: {...}, content: [{type:'text', text:'<json-stringified>'}] }`. The dual-channel pattern is a clear OpenAI-specific extension beyond baseline MCP."

## [14] OpenAI GPT Actions intro (platform.openai.com)
- URL: https://platform.openai.com/docs/actions/introduction
- source_type: vendor-docs
- recency: 2026 (legacy)
- license: OpenAI proprietary docs
- axis: 11
- one_line: Custom GPTs에 저장된 Actions — function calling 기반 RESTful API 통합. OpenAPI 스키마에서 자연어 호출로 변환.
- raw: ./raw/2026-08-25_openai-gpt-actions.md
- quote_for_axis: "GPT Actions leverage Function Calling to execute API calls. ... Developers can even specify the authentication mechanism of an action."

## [15] GPTs in ChatGPT (OpenAI Help Center)
- URL: https://help.openai.com/en/articles/8554407-gpts-faq
- source_type: vendor-docs / community-thread
- recency: 2026
- license: OpenAI proprietary
- axis: 11
- one_line: Custom GPTs의 6요소 (Instructions, Conversation starters, Knowledge, Capabilities, Apps, Actions). Apps vs Actions 상호 배타적. 2026에 신규 GPT 생성 사실상 동결.
- raw: ./raw/2026-08-25_openai-gpts-help.md
- quote_for_axis: "A GPT can use either apps or actions, but not both at the same time. ... **New GPT creation and publishing are not available on personal ChatGPT accounts**, including Free, Go, Plus, and Pro."

## [16] Introducing GPTs (OpenAI announcement, 2023)
- URL: https://openai.com/index/introducing-gpts/
- source_type: blog / release-notes
- recency: 2023-11-06 (토대로 인용)
- license: OpenAI proprietary blog
- axis: 11
- one_line: Custom GPTs 출시(2023-11-06) — plugins beta 이후의 no-code 사용자 정의. 이후 Actions는 plugins의 후속.
- raw: ./raw/2026-08-25_introducing-gpts.md
- quote_for_axis: "The design of actions builds upon insights from our plugins beta, granting developers greater control over the model and how their APIs are called."

## [17] OpenAI Skills guide (developers.openai.com/api/docs/guides/tools-skills)
- URL: https://developers.openai.com/api/docs/guides/tools-skills
- source_type: vendor-docs
- recency: 2026
- license: OpenAI proprietary docs
- axis: 11
- one_line: OpenAI의 Skills 구현 — `/v1/skills` API로 versioned bundle 호스팅, hosted shell/local shell 모두 지원, 스킬 메타데이터는 USER prompt에 주입.
- raw: ./raw/2026-08-25_openai-skills-guide.md
- quote_for_axis: "Skill instructions are user prompt input (not system prompt input), so they're handled with the same priority as other user-provided instructions."

## [18] OpenAI Agents SDK — Tools (openai.github.io)
- URL: https://openai.github.io/openai-agents-python/tools/
- source_type: vendor-docs / oss-docs
- recency: 2026
- license: MIT (openai-agents-python)
- axis: 11
- one_line: OpenAI Agents SDK의 5-카테고리 도구 (Hosted/Local/Function/Agent-as-tool/Codex), tool search namespaces, programmatic tool calling.
- raw: ./raw/2026-08-25_openai-agents-sdk-tools.md
- quote_for_axis: "Agents as tools: expose an agent as a callable tool without a full handoff."

## [19] Cursor MCP integration docs (cursor.com)
- URL: https://cursor.com/docs/context/mcp
- source_type: vendor-docs
- recency: 2026
- license: Cursor proprietary docs
- axis: 11
- one_line: Cursor의 MCP 통합 — stdio/SSE/Streamable HTTP 3-transport, mcp.json 설정, MCP Apps 확장, 이미지 base64 tool result, 서버 장애 격리.
- raw: ./raw/2026-08-25_cursor-mcp.md
- quote_for_axis: "Cursor isolates server failures to prevent one server from affecting others. ... MCP Apps follow progressive enhancement. If a host cannot render app UI, the same tool still works through normal MCP responses."

## [20] Cline MCP docs (docs.cline.bot)
- URL: https://docs.cline.bot/mcp/mcp-overview
- source_type: vendor-docs
- recency: 2026
- license: Cline proprietary docs (project is Apache 2.0)
- axis: 11
- one_line: Cline의 MCP 통합 — CLI `cline mcp` 위저드, stdio/streamableHttp/sse transport, autoApprove 화이트리스트, `~/.cline/mcp.json`.
- raw: ./raw/2026-08-25_cline-mcp.md
- quote_for_axis: "Omitting [the type field] defaults to the legacy `sse` transport for backward compatibility, so set `\"type\": \"streamableHttp\"` explicitly for the recommended transport."

## [21] LangChain tools docs (Python)
- URL: https://docs.langchain.com/oss/python/langchain/tools
- source_type: vendor-docs / oss-docs
- recency: 2026
- license: MIT (langchain)
- axis: 11
- one_line: LangChain `@tool` 데코레이터가 함수 signature/docstring에서 자동 스키마 생성, ToolRuntime으로 state/store 접근, multimodal content block, MCP 통합.
- raw: ./raw/2026-08-25_langchain-tools.md
- quote_for_axis: "MCP tools that return images or mixed content are converted [to standard content blocks] the same way; see Multimodal tool content."

## [22] LlamaIndex Tools module guide
- URL: https://docs.llamaindex.ai/en/stable/module_guides/deploying/agents/tools/
- source_type: vendor-docs / oss-docs
- recency: 2026
- license: MIT (llama-index)
- axis: 11
- one_line: LlamaIndex의 FunctionTool/QueryEngineTool/ToolSpec 3-계층 도구 추상화, MCP 발행·소비 양방향 통합.
- raw: ./raw/2026-08-25_llamaindex-tools.md
- quote_for_axis: "We allow users to define both a Tool as well as a ToolSpec containing a series of functions under the hood."

## [23] OpenAI openai-openapi (GitHub repo)
- URL: https://github.com/openai/openai-openapi
- source_type: oss-repo
- recency: 2026
- license: MIT
- axis: 11
- one_line: OpenAI REST API의 OpenAPI 3.1 머신러너블 스펙 — `tools` 파라미터 shape의 canonical source.
- raw: ./raw/2026-08-25_openai-openapi.md
- quote_for_axis: "The document uses OpenAPI 3.1 and can be imported into tools that support the OpenAPI ecosystem."

## [24] Building Effective Agents (Anthropic Research, 2024-12-19)
- URL: https://www.anthropic.com/research/building-effective-agents
- source_type: blog / vendor-docs
- recency: 2024-12-19
- license: Anthropic proprietary blog (note: page itself disclaims staleness as of 2026)
- axis: 11
- one_line: 워크플로우 vs 에이전트 구분, 5-워크플로우 패턴, ACI(Agent-Computer Interface) 원칙, MCP를 augmented LLM 구현의 표준으로 위치.
- raw: ./raw/2026-08-25_anthropic-building-effective-agents.md
- quote_for_axis: "One approach is through our recently released Model Context Protocol, which allows developers to integrate with a growing ecosystem of third-party tools."