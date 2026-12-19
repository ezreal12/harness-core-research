# 11 — skill-plugin-mcp: notes

> 축 11 (MCP·Skills·플러그인이 도구 명세의 합성과 호출을 어떻게 표준화하는가).
> Goal: where in message flow do MCP tool specs go? How are tool results serialized? How do multi-MCP servers compose?

---

## 핵심 발견 1 — MCP 도구 명세는 JSON-RPC 2.0 위에서 클라이언트별로 분리되어 흐르고, 호스트에서 모델 입력의 별도 슬롯으로 합쳐진다

MCP는 JSON-RPC 2.0 메시지 위에서 동작하는 클라이언트-서버 프로토콜이다 (sources [2][3][4]). 호스트(예: Claude Code, Cursor, ChatGPT) 하나는 MCP 서버마다 **하나의 클라이언트 객체**를 만들어 1:1 연결을 유지한다 (`modelcontextprotocol.io/docs/learn/architecture`). 서버가 노출하는 도구는 `tools/list` JSON-RPC 요청으로 discovery 되고, 결과는 `tools/call`로 실행되며 응답은 `content: [{type: "text"|"image"|"resource", ...}]` 배열로 직렬화된다.

호스트는 이렇게 받은 도구들을 통합 tool registry로 합성하고, 모델 입력의 어느 슬롯에 두느냐는 호스트(제품) 정책에 따라 다르다:

| 호스트 | 도구 명세 위치 | 도구 결과 위치 | 출처 |
| --- | --- | --- | --- |
| Anthropic Messages API | 요청의 top-level `tools` 필드 (system 메시지 밖) | 후속 user-role 메시지의 `tool_result` content block + `tool_use_id` | [6] |
| OpenAI Responses API | 요청의 top-level `tools` 필드, 단 **"under the hood"는 system 메시지에 inject** | 후속 user-role 메시지의 `function_call_output` typed item + `call_id` | [12] |
| Claude Code | MCP + Skills + Subagents + CLAUDE.md를 system prompt에 통합 조립 | 도구 결과는 일반 tool_use/tool_result 흐름 | [6][10] |
| Cline | `~/.cline/mcp.json`에서 부팅, 시스템 도구 레지스트리에 union | 도구 결과는 표준 tool-result 슬롯 | [20] |
| Cursor | `~/.cursor/mcp.json` + `.cursor/mcp.json` | 도구 결과는 chat UI에 expandable view로 표시, 이미지는 base64 attach | [19] |

**핵심 분리**: MCP는 wire-format(전송 프로토콜) 표준이지, 호스트의 tool spec 주입 위치는 표준화하지 않는다. 같은 MCP 서버가 Claude Code에서는 system prompt 일부로, OpenAI Responses API에서는 (문서화된 바에 따르면) system 메시지 안의 syntactical block으로 들어간다 — 이 차이가 prompt caching 적중률과 prefix 안정성에 직접 영향을 준다.

## 핵심 발견 2 — Skills는 "progressive disclosure" 3-level 시스템으로 시스템 프롬프트를 분할 적재한다

Anthropic Skills ([7][8][9])는 SKILL.md 폴더를 3단계로 로드한다:

1. **Level 1 (메타데이터)** — 모든 SKILL의 `name` + `description` (~100 토큰/Skill)을 startup에 system prompt에 preload
2. **Level 2 (지시문)** — Claude가 작업이 관련 있다고 판단하면 `bash: cat SKILL.md`로 본문을 context에 적재 (~5k 토큰)
3. **Level 3 (스크립트/참조)** — 본문이 참조하는 추가 파일은 더 읽고, 스크립트는 `bash`로 실행하여 **출력만** context에 들어감

이 progressive disclosure의 효과는 두 가지:
- **컨텍스트 윈도우 측면** — 무한대에 가까운 참조 자료를 Skills에 묶어둘 수 있다 (`engineering` 글 verbatim: "the amount of context that can be bundled into a skill is effectively unbounded"). 단, 일단 적재되면 세션 끝까지 유지된다 ([10] verbatim: "Content from an invocation earlier in the session stays in context until the session ends").
- **호출 측면** — Skills 메타데이터는 system prompt에 들어가지만, 본문은 user가 명시적으로 `/skill-name`을 치거나 Claude가 자동 매칭할 때만 들어간다.

OpenAI의 Skills 구현 ([17])은 같은 SKILL.md 포맷을 따르지만 한 가지 결정적 차이가 있다:

> "Skill instructions are user prompt input (not system prompt input), so they're handled with the same priority as other user-provided instructions."

→ Anthropic은 Skills 메타를 **system**에 주입하고 본문은 lazy load, OpenAI는 메타·본문 모두 **user** prompt에 주입한다. 이 위치 차이가 prompt-cache 적중률, instruction-following 우선순위, jailbreak 표면에 직접 영향을 미친다 — 본 프로젝트의 측정 대상 중 하나.

Skills 표준 ([11])은 40+ 벤더가 동일한 `name`/`description` 프론트매터와 디렉터리 구조를 사용하도록 강제하므로, cross-vendor 호환성은 메타데이터 수준에서 확보된다. Claude Code는 여기에 `argument-hint`, `context: fork`, `paths`, `hooks` 등 vendor 확장을 더하지만 ([10]), 표준 6-필드만 사용하면 어디서나 동작한다.

## 핵심 발견 3 — 멀티 MCP 서버의 합성은 프로토콜 레벨이 아닌 호스트 레벨에서 union으로 일어난다

MCP 프로토콜 자체는 **per-server** 스코프다 — 한 연결은 한 서버에만 연결된다. 여러 서버의 도구를 모으는 것은 호스트 책임이다 ([3] verbatim architecture 다이어그램). 호스트별 동작:

- **Cursor** — N개 서버의 도구를 모두 union해서 model에 노출. 한 서버가 죽어도 다른 서버는 계속 동작 (`cursor.com/docs/context/mcp` verbatim: "Cursor isolates server failures to prevent one server from affecting others.").
- **Cline** — `mcpServers` 딕셔너리에 등록된 모든 서버의 도구를 union. `autoApprove` 필드로 서버별 자동 승인 화이트리스트. `disabled: true`로 서버 단위로 off 가능 ([20]).
- **Claude Code** — MCP + Skills + Subagents + Plugins의 4-축 합성. Skills 메타가 system prompt에 들어가고, MCP는 top-level `tools`로 들어가고, Subagent는 `Task` 도구로 노출.
- **OpenAI ChatGPT** — `type: "mcp"` built-in 도구로 N개 서버를 각각 등록, `allowed_tools`/`require_approval` 필드로 서버별 권한 제어 ([13]).

이 union 패턴은 **prefix cache 안정성**의 적이다. 서버 A가 새 도구를 노출하면 (툴 목록 변경) `tools/list` 응답이 바뀌고 그에 따라 host의 합성 tool spec도 바뀐다 — 같은 task를 반복해도 캐시가 깨질 수 있다 ([3]에서 MCP 측이 cache 메타를 응답에 포함하는 이유 — `ttlMs`, `cacheScope`).

OpenAI는 추가적인 union 패턴을 가진다 — `tools: { type: "function", name: "..." }` 외에 `type: "namespace"`로 같은 도메인의 도구들을 묶고 ([12]) `ToolSearchTool`로 모델이 런타임에 로드할 수 있다 ([18]). 이 deferred-loading은 도구 수가 많을 때 system prompt 토큰 비용을 절감하지만, 모델이 `tool_search_call`을 emit하는 추가 라운드트립이 발생한다.

서브에이전트와의 합성도 같은 union 패턴으로 본다 — AutoGen의 `AgentTool` ([06] 축 06 sources [10]), OpenAI Agents SDK의 "Agents as tools" ([18]), Anthropic의 `Task` 도구 모두 서브에이전트 결과를 부모의 `tool_result` 슬롯으로 합친다.

---

## 검증 가능한 주장 (verifiable claims)

다음은 모두 primary source에서 직접 인용·확인된 사실이다:

1. **MCP wire format = JSON-RPC 2.0** ([2][3][4])
2. **MCP 서버 primitive = Tools, Resources, Prompts** ([2])
3. **MCP 클라이언트 feature = Sampling, Roots, Elicitation** ([2], 단 Sampling은 2026-07-28부터 deprecated)
4. **Anthropic Claude의 tools는 top-level `tools` 필드** ([6])
5. **Anthropic Claude의 tool 결과는 후속 user 메시지의 `tool_result` 블록 + `tool_use_id`** ([6])
6. **OpenAI의 tool spec은 "under the hood"는 system 메시지에 inject된다** ([12] verbatim quote)
7. **OpenAI Responses API의 tool 결과는 `function_call_output` typed item + `call_id`** ([12])
8. **OpenAI ChatGPT의 MCP tool 결과는 `structuredContent` + JSON-stringified `content` 이중 채널** ([13])
9. **Anthropic Skills Level 1 metadata = ~100 tokens/Skill, startup에서 system prompt에 preload** ([9])
10. **Anthropic Skills Level 2 instructions = <5k tokens, trigger 시 context에 적재** ([9])
11. **Anthropic Skills 일단 적재되면 세션 끝까지 유지** ([10])
12. **OpenAI Skills는 user prompt에 주입 (system 아님)** ([17] verbatim quote)
13. **Skill 메타는 user prompt의 skill 메타와 동일 우선순위** ([17])
14. **40+ 벤더가 Agent Skills 표준을 채택** ([11])
15. **MCP 호스트는 N개 서버의 도구를 union으로 합성** ([3][19][20])
16. **Cursor는 MCP 서버 장애를 격리** ([19])
17. **Cline MCP CLI = `cline mcp`, `cline config mcp`** ([20])
18. **LangChain `@tool`이 type hints + docstring에서 자동 JSON Schema 생성** ([21])
19. **LlamaIndex의 ToolSpec은 per-service 번들** ([22])

## 검증되지 않은 / 약한 주장 (unverified or weak claims)

다음은 secondary source, 추론, 또는 추정이다:

1. **MCP 도구 명세의 "system vs top-level" 차이가 prefix cache 적중에 미치는 영향의 정량적 비교** — 어느 호스트 사양도 cache hit-rate를 공개하지 않음. 축 05 (prompt-caching) 의 vendor docs와 cross-link 필요.
2. **Skills가 system prompt에 들어가면 instruction-following 우선순위가 더 높아진다** (vs user prompt) — 단언은 못함. 행동 비교 실험 필요.
3. **OpenAI의 MCP 호환 schema(`search`/`fetch`)가 다른 호스트에서도 채택될지** — 현재는 OpenAI deep-research 전용으로 보임.
4. **40+ 벤더 채택 목록 ([11])에서 "official" Skills 구현 vs "frontmatter 호환" Skills의 구분** — 사이트에서 모두 동등하게 표시되지만 실제로는 frontmatter 파싱만 구현한 vendor도 있을 수 있음.
5. **Cursor MCP "Allowlist"가 enterprise 라이센스 없이 사용 가능한지** — Cursor docs가 무료 vs pro 차이를 명시하지 않음.
6. **ChatGPT plugins legacy (2023) 의 정확한 deprecation timeline** — 사이트에서 404, secondary source에 의존.
7. **MCP Apps extension의 실제 UI 렌더링 표준** — spec은 "progressive enhancement"만 명시, 구체적 message format은 Anthropic/ChatGPT 별도 구현일 가능성.

## 측정 후보 (candidate measurement targets)

본 프로젝트(흐름 관측/비교)에 들어갈 만한 후보 측정 대상:

1. **도구 명세 토큰 비용 (per turn, per session)**
   - Skills Level 1 (Anthropic): ~100 tokens/Skill × N installed
   - MCP union (Cursor/Cline): N 서버 × 평균 tool spec 크기
   - OpenAI system prompt injection: 동일 (보이지 않는 비용)

2. **prefix cache 적중률 변화 (tool spec 변경 시)**
   - 1개 MCP 서버가 도구 추가/제거 시 cache miss 발생 빈도
   - Skills enabled/disabled 변화 시 캐시 영향

3. **tool result → user prompt 토큰 누적**
   - 100-turn 웹서치 시나리오에서 tool_result 평균/최대/누적
   - 도구 결과 잘림 (Anthropic "tool result clearing" 권고) 적용 전후 비교

4. **multi-MCP federation latency**
   - 단일 서버 호출 vs N서버 fan-out 호출의 p50/p99 latency
   - Cursor의 "서버 장애 격리" 실효성 — 한 서버 hang 시 다른 서버 영향 측정

5. **Skills vs MCP의 토큰 cost/benefit**
   - 같은 작업을 Skills (system prompt metadata) 로 해결 vs MCP tool spec 으로 해결
   - 정확도와 비용 trade-off

6. **sub-agent 결과를 tool_result 슬롯으로 합성할 때 잘림/요약 비율**
   - 06-tool-and-subagent-loops 와 cross-link

## 교차축 링크 (cross_axis_links)

**축 01 — harness-implementations** ([Cline [20], Cursor [19], Claude Code [10], opencode (sst)])
- 동일 제품군이 Skills/MCP를 어떻게 통합하는지 직접 비교. 축 01은 "어떤 조각이 합쳐지는가"의 시스템 측면, 축 11은 "도구 명세 부분의 표준화 측면"의 세분.
- Cline의 Plan+Act 모드([20] sources#6 in 01) + .clinerules는 Skills와 유사한 시스템 프롬프트 주입 메커니즘. 동일 패턴인지 다른 패턴인지 비교 가치가 큼.

**축 06 — tool-and-subagent-loops**
- 06-축은 도구 명세/결과/서브에이전트 결과가 메시지 흐름 어디에 끼어드는지의 **일반 패턴**. 11-축은 MCP/Skills/플러그인이라는 **구체적 표준**이 그 패턴을 어떻게 구현하는지.
- AutoGen의 AgentTool ([06] sources [10]), OpenAI Agents SDK의 "Agents as tools" ([18]), Anthropic의 Task 도구 — 모두 MCP/Skills가 서브에이전트 합성의 표준으로 어떻게 쓰이는지 보여줌.
- 06-축 source [21] (MCP introduction) 와 본 축 [1][2][3] 은 동일 자료.

**축 05 — prompt-caching** (참고만, 미수집)
- Skills 메타데이터는 system prompt 일부이므로 매 turn 캐시 적중 후보. OpenAI는 "prompt_cache_key" + tool spec 변경 시 cache invalidation을 ([05] source [4] prompt-caching) 어떻게 다루는지 cross-link 후보.
- 본 축 핵심 발견 1에서 host별 tool spec 위치 차이가 cache 적중에 직접 영향 — 정량 비교는 05-축 데이터 필요.

**축 03 — observability** (참고만, 미수집)
- MCP는 JSON-RPC 위에서 흐르므로 wire-level trace가 가능. Langfuse/LangSmith가 MCP 호출을 어떻게 캡처하는지 cross-link.
- Skills의 트리거 시점(언제 Claude가 어떤 Skill을 로드하는지) — observability 도구로 측정 가능한지 검토 가치.

**축 12 — session-state-management** (참고만, 미수집)
- Skills는 본문 적재 후 세션 끝까지 유지 ([10]). 이는 session state의 일부. Skills 비활성화/재활성화 시 cache invalidation 룰과의 상호작용 cross-link.

---

## Cross-vendor 비교 요약표

| 제품/표준 | 도구 명세 위치 | 도구 결과 위치 | 도구 spec 표현 | session/cache 정책 |
| --- | --- | --- | --- | --- |
| Anthropic Claude (API) | top-level `tools` 필드 | 후속 user msg의 `tool_result` block + `tool_use_id` | JSON Schema | cache-control 4-breakpoint ([05] 축 5 [1]) |
| OpenAI Responses | top-level `tools`, **system 메시지 inject** | 후속 user msg의 `function_call_output` typed item + `call_id` | JSON Schema + strict mode | prompt_cache_key ([05] 축 5 [4]) |
| MCP (wire format) | JSON-RPC `tools/list` 응답 | JSON-RPC `tools/call` 응답의 `content: [...]` 배열 | JSON Schema (`inputSchema`) | MCP 서버측 cacheable (`ttlMs`, `cacheScope`) ([3]) |
| Anthropic Skills | system prompt에 Level 1 metadata | (도구 결과 없음, 본문은 file read) | YAML frontmatter + Markdown | level-by-level progressive disclosure |
| OpenAI Skills | user prompt에 metadata | (도구 결과 없음, 본문은 file read) | YAML frontmatter + Markdown | hosted container lifecycle ([17]) |
| Agent Skills (표준) | 호스트 의존 | (해당 없음) | YAML 6-필드 + Markdown | 호스트 의존 |
| LangChain `@tool` | `create_agent(model, tools=[...])` | `ToolMessage` (LC 메시지) | Pydantic/JSON Schema | LangGraph reducer/store ([21]) |
| LlamaIndex `FunctionTool` | `FunctionAgent(tools=[...])` | Tool result (자동) | auto from signature | LlamaIndex memory modules |
| GPT Actions (Custom GPT) | GPT definition 내장 | function call 결과 | OpenAPI 스키마 → JSON Schema | (non-developer surface) |
| Cursor MCP | `mcp.json` + system tools union | expandable chat UI | JSON-RPC | 서버 장애 격리 |
| Cline MCP | `~/.cline/mcp.json` + system tools union | 도구 결과 슬롯 | JSON-RPC | `autoApprove` 화이트리스트 |

---

## Notes (작업 메모)

- 본 축 조사는 primary source 위주로 진행. 각 vendor가 직접 운영하는 docs/blog/release page를 webfetch로 캡처.
- ChatGPT plugins(legacy)의 원본 docs URL은 404. secondary source (도입 매 글, GPT Actions 문)에 의존. 더 깊은 검증이 필요하면 OpenAI DevDay 2023 아카이브나 community archive 활용 가능.
- MCP spec revision이 빠르게 변하고 있다 (2025-06-18 → 2025-11-25 → 2026-07-28 in repo/docs). 본 자료는 fetch 시점 기준.
- Skills 표준은 빠르게 cross-vendor 채택 중 (agentskills.io 클라이언트 쇼케이스에 40+ 제품). 향후 호환성 drift 가능성 있음.
- 축 11에서 발견한 "Anthropic system prompt vs OpenAI user prompt" 차이는 본 프로젝트의 핵심 관찰 중 하나. 정량 검증은 05-축 cache data 와 함께 수행 필요.