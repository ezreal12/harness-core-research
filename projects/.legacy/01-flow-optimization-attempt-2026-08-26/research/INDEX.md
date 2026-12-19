# INDEX — 마스터 인덱스

각 축의 `sources.md`에 등록된 자료를 한 곳에 모아둔다. 메인 에이전트가 통합 단계에서 갱신한다.

## 형식

```markdown
## [01-harness-implementations] <title>
- URL: <url>
- recency: <...>
- one_line: <...>
- in: ./01-harness-implementations/sources.md#N
```

## 자동 정렬 규칙

- 축 번호 → 자료 번호 오름차순
- 같은 URL이 여러 축에 등장하면 처음 등장한 축에만 둔다(중복 방지)

---

## 01 — harness-implementations

### OSS repos
- [01] anthropics/claude-code — recency 2026; one_line: Anthropic terminal coding agent with plugins; in: ./01-harness-implementations/sources.md#1
- [03] All-Hands-AI/OpenHands (Agent Canvas) — recency 2026; one_line: OpenHands UI shell that hosts OpenHands/Claude Code/Codex via ACP; in: ./01-harness-implementations/sources.md#3
- [05] OpenHands/software-agent-sdk — recency 2025; one_line: Canonical Python SDK + Agent Server; arXiv 2511.03690; in: ./01-harness-implementations/sources.md#5
- [06] cline/cline — recency 2026; one_line: CLI/Kanban/VS Code/JetBrains; Plan+Act, .clinerules, Multi-Agent Teams, @cline/sdk; in: ./01-harness-implementations/sources.md#6
- [08] Aider-AI/aider — recency 2026; one_line: Terminal pair-programming with repo-map and prompt caching; in: ./01-harness-implementations/sources.md#8
- [12] NousResearch/hermes-agent — recency 2026; one_line: Nous self-improving agent with skills, FTS5 session search, RPC zero-context-cost turns; in: ./01-harness-implementations/sources.md#12
- [13] anomalyco/opencode — recency 2026; one_line: opencode with build/plan/general agents and @general subagent syntax; in: ./01-harness-implementations/sources.md#13
- [14] openinterpreter/open-interpreter (Rust) — recency 2026; one_line: Codex fork that emulates 10 production harnesses via /harness; in: ./01-harness-implementations/sources.md#14
- [15] aaif-goose/goose — recency 2026; one_line: AAIF/Linux Foundation Rust agent honoring CLAUDE.md/AGENTS.md/.goosehints; in: ./01-harness-implementations/sources.md#15
- [16] continuedev/continue — recency 2025; one_line: Continue v2.0.0 final release, read-only; pioneering context providers pattern; in: ./01-harness-implementations/sources.md#16
- [17] TabbyML/tabby — recency 2025; one_line: Self-hosted Copilot alternative with @-mention context and rank fusion retrieval; in: ./01-harness-implementations/sources.md#17
- [18] RooCodeInc/Roo-Code — recency 2026; one_line: Cline fork with Code/Architect/Ask/Debug/Custom modes; archived 2026-05-15; in: ./01-harness-implementations/sources.md#18
- [19] FoundationAgents/MetaGPT — recency 2026; one_line: SOP=Team multi-agent; MacNet scales 1000+ agents; in: ./01-harness-implementations/sources.md#19
- [20] OpenBMB/ChatDev (DevAll) — recency 2026; one_line: YAML DAG multi-agent orchestration platform; ChatDev 2.0; in: ./01-harness-implementations/sources.md#20
- [21] SWE-agent/SWE-agent — recency 2025; one_line: NeurIPS 2024; Agent-Computer Interfaces paper; yaml-governed harness; in: ./01-harness-implementations/sources.md#21
- [22] AutoCodeRoverSG/auto-code-rover — recency 2024-2025; one_line: 2-stage harness (PSA search → patch generation); SWE-bench SOTA at <$0.7/task; in: ./01-harness-implementations/sources.md#22

### Vendor docs / blog / release notes
- [02] Claude Code — Best Practices — recency 2026; one_line: Anthropic official docs on CLAUDE.md/Skills/Subagents/Hooks/auto-compaction/MCP; in: ./01-harness-implementations/sources.md#2
- [04] OpenHands SDK Architecture overview — recency 2025; one_line: 4-package decomposition; Skill/Condenser/Events/Security components; in: ./01-harness-implementations/sources.md#4
- [07] Cline SDK — Overview — recency 2026; one_line: Node.js SDK exposes @cline/core + @cline/agents + @cline/llms + @cline/shared; in: ./01-harness-implementations/sources.md#7
- [09] Aider — Repository map docs — recency 2024; one_line: Graph-ranking-based repo map with --map-tokens budget; in: ./01-harness-implementations/sources.md#9
- [10] Aider — Prompt caching docs — recency 2024; one_line: Explicit cacheable/non-cacheable regions + keepalive pings; in: ./01-harness-implementations/sources.md#10
- [11] Aider — Chat modes docs — recency 2024; one_line: 4 chat modes including architect+editor two-stage model pipeline; in: ./01-harness-implementations/sources.md#11
- [23] Cursor — Documentation welcome — recency 2026; one_line: plugins/skills/MCPs/rules customization axes; 50+ model table; in: ./01-harness-implementations/sources.md#23
- [24] Cursor — Changelog 2026-08-19 — recency 2026; one_line: Cloud Agents and Cursor Harness improvements; subagents on own VMs; /goal; in: ./01-harness-implementations/sources.md#24
- [25] Cursor — Agent swarms blog — recency 2026; one_line: Planner+Worker tree; 1/8 cost with hybrid model mix; SQLite experiment; in: ./01-harness-implementations/sources.md#25
- [26] Cognition — Don't Build Multi-Agents — recency 2025; one_line: Devin philosophy: single-threaded + compression model; share full traces; in: ./01-harness-implementations/sources.md#26
- [27] Devin / Windsurf — Unified docs — recency 2026; one_line: Cognition post-Windsurf-acquisition unified docs; "Devin Local" harness; in: ./01-harness-implementations/sources.md#27
- [28] Manus — Context Engineering for AI Agents — recency 2025; one_line: 6 principles including KV-cache as #1 metric; file system as context; in: ./01-harness-implementations/sources.md#28
- [29] Manus — Wide Research — recency 2025; one_line: Parallel sub-agents with fresh context; fabrication threshold; in: ./01-harness-implementations/sources.md#29

## 02 — context-engineering

## [02-context-engineering] Effective context engineering for AI agents (Anthropic Engineering)
- URL: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
- recency: 2025
- one_line: Anthropic이 컨텍스트를 finite resource로 정의하고 시스템 프롬프트·도구·예시·long-horizon 압축·노트·서브에이전트 전략을 정리한 기준 글.
- in: ./02-context-engineering/sources.md#1

## [02-context-engineering] Prompt engineering for Claude's long context window (Anthropic News)
- URL: https://www.anthropic.com/news/prompting-long-context
- recency: 2023
- one_line: 100k 토큰에서 참조 인용 추출과 섹션별 few-shot 예시가 recall을 끌어올림을 정량 실험으로 입증한 초기 벤치마크 글.
- in: ./02-context-engineering/sources.md#2

## [02-context-engineering] How Long Contexts Fail (Drew Breunig)
- URL: https://www.dbreunig.com/2025/06/22/how-contexts-fail-and-how-to-fix-them.html
- recency: 2025
- one_line: 긴 컨텍스트의 네 가지 실패 모드(poisoning, distraction, confusion, clash)를 정리한 시리즈 Part 1.
- in: ./02-context-engineering/sources.md#3

## [02-context-engineering] How to Fix Your Context (Drew Breunig)
- URL: https://www.dbreunig.com/2025/06/26/how-to-fix-your-context.html
- recency: 2025
- one_line: 네 가지 실패에 대응하는 여섯 전술(RAG, Tool Loadout, Quarantine, Pruning, Summarization, Offloading)을 정리한 시리즈 Part 2.
- in: ./02-context-engineering/sources.md#4

## [02-context-engineering] The rise of "context engineering" (LangChain blog)
- URL: https://blog.langchain.com/the-rise-of-context-engineering/
- recency: 2025
- one_line: "right information + right tools + right format" 정의를 대중화하고 prompt engineering의 상위 위계를 정립한 글.
- in: ./02-context-engineering/sources.md#5

## [02-context-engineering] Context Rot: How Increasing Input Tokens Impacts LLM Performance (Chroma research)
- URL: https://research.trychroma.com/context-rot
- recency: 2025
- one_line: 18개 LLM에 대한 통제 실험으로 입력 길이 증가에 따른 비균일 성능 저하를 측정하고 "context rot"를 명명한 보고서.
- in: ./02-context-engineering/sources.md#6

## [02-context-engineering] Lost in the Middle: How Language Models Use Long Contexts (Liu et al., arXiv)
- URL: https://arxiv.org/abs/2307.03172
- recency: 2023
- one_line: 관련 정보가 컨텍스트 중간에 있을 때 성능이 U자형으로 저하됨을 보인 원조 논문.
- in: ./02-context-engineering/sources.md#7

## [02-context-engineering] NoLiMa: Long-Context Evaluation Beyond Literal Matching (Modarressi et al., arXiv)
- URL: https://arxiv.org/abs/2502.05167
- recency: 2025
- one_line: 잠재 연관 추론이 필요한 NIAH 변형 NoLiMa에서 13개 LLM이 32k에서 50% baseline 이하로 떨어짐을 입증.
- in: ./02-context-engineering/sources.md#8

## [02-context-engineering] Managing context on the Claude Developer Platform (Anthropic product announcement)
- URL: https://claude.com/blog/context-management
- recency: 2025
- one_line: Claude Sonnet 4.5의 context editing + memory tool API 사양과 내부 벤치(+39% 성능, -84% 토큰).
- in: ./02-context-engineering/sources.md#9

## [02-context-engineering] Writing effective tools for agents — with agents (Anthropic Engineering)
- URL: https://www.anthropic.com/engineering/writing-tools-for-agents
- recency: 2025
- one_line: 적은 도구·네임스페이싱·자연어 ID·토큰 효율·응답 verbosity enum의 5가지 도구 설계 원칙.
- in: ./02-context-engineering/sources.md#10

## [02-context-engineering] Building effective agents (Anthropic Research)
- URL: https://www.anthropic.com/research/building-effective-agents
- recency: 2024
- one_line: workflow vs agent 구분, 5개 패턴 카탈로그, ACI 설계 원칙을 정리한 기준 글.
- in: ./02-context-engineering/sources.md#11

## [02-context-engineering] How we built our multi-agent research system (Anthropic Engineering)
- URL: https://www.anthropic.com/engineering/multi-agent-research-system
- recency: 2025
- one_line: 다중 에이전트가 "압축의 도구"라는 명제, +90.2% 성능 향상, 토큰 15배 증가 같은 트레이드오프 분석.
- in: ./02-context-engineering/sources.md#12

## [02-context-engineering] Memory & context management cookbook (Anthropic Cookbook)
- URL: https://platform.claude.com/cookbook/tool-use-memory-cookbook
- recency: 2025
- one_line: memory tool + context editing 구현 노트북. 트리거 30-40k 토큰 권고와 메모리 파일의 prompt injection 경고.
- in: ./02-context-engineering/sources.md#13

## [02-context-engineering] Compaction docs (OpenAI)
- URL: https://developers.openai.com/api/docs/guides/compaction
- recency: 2025
- one_line: server-side compaction과 standalone `/responses/compact` 엔드포인트 사양. 결과는 encrypted opaque item.
- in: ./02-context-engineering/sources.md#14

## [02-context-engineering] Conversation state (OpenAI docs)
- URL: https://platform.openai.com/docs/guides/conversation-state
- recency: 2025
- one_line: 컨텍스트를 수동 message 배열 / `previous_response_id` 체이닝 / Conversations API로 다루는 가이드.
- in: ./02-context-engineering/sources.md#15

## [02-context-engineering] Did Filesystem Tools Kill Vector Search? (LlamaIndex blog)
- URL: https://www.llamaindex.ai/blog/did-filesystem-tools-kill-vector-search
- recency: 2026
- one_line: small/medium/large 코퍼스에서 RAG vs agentic file search 비교 벤치. 확장 시 RAG 우위.
- in: ./02-context-engineering/sources.md#16

## [02-context-engineering] Files Are All You Need (LlamaIndex blog)
- URL: https://www.llamaindex.ai/blog/files-are-all-you-need
- recency: 2026
- one_line: 파일이 (1) 장기 컨텍스트 저장, (2) RAG 대체 검색, (3) Skills/MCP 대체의 세 가지 인터페이스가 되고 있다는 주장.
- in: ./02-context-engineering/sources.md#17

## [02-context-engineering] Is grep all you need? Lexical VS Sematic Search for Agents (LlamaIndex blog)
- URL: https://www.llamaindex.ai/blog/is-grep-all-you-need-lexical-vs-sematic-search-for-agents
- recency: 2026
- one_line: 작은 평문 코퍼스에서는 grep 우위, 대규모·비정형·자연어 쿼리에서는 의미 검색 우위라는 결론.
- in: ./02-context-engineering/sources.md#18

## [02-context-engineering] 12-Factor Agents (HumanLayer / Dex Horthy)
- URL: https://github.com/humanlayer/12-factor-agents
- recency: 2025
- one_line: 컨텍스트 윈도우·프롬프트·제어 흐름·에러 압축을 코드로 소유하라는 12-factor 원칙 모음.
- in: ./02-context-engineering/sources.md#19

## 03 — observability

## [03-observability] Traceloop/openllmetry — recency 2026; one_line: OTel 기반 LLM 옵저버빌리티 SDK; 14개 provider, 7개 vector DB, 12개 framework, MCP 자동 계측; in: ./03-observability/sources.md#1
## [03-observability] langfuse/langfuse — recency 2026; one_line: OSS LLM 엔지니어링 플랫폼 (ClickHouse 자회사); 트레이싱 + 프롬프트 관리 + 평가 + Playground; in: ./03-observability/sources.md#2
## [03-observability] Arize-ai/phoenix — recency 2026; one_line: OpenInference 기반 AI 옵저버빌리티+평가; Playground에서 trace 재실행; Remote MCP 내장; in: ./03-observability/sources.md#3
## [03-observability] Arize-ai/openinference — recency 2026; one_line: OTel 위 LLM/agent 시맨틱 컨벤션 + 30+ 자동 계측 — 사실상 2026 LLM 트레이싱 표준; in: ./03-observability/sources.md#4
## [03-observability] Helicone/helicone — recency 2026; one_line: LLM 옵저버빌리티 + 100+ 모델 AI Gateway; 헤더 기반 session path 명시적 트리; in: ./03-observability/sources.md#5
## [03-observability] OpenTelemetry GenAI semconv registry — recency 2026; one_line: OTel 정식 `gen_ai.*` attribute 레지스트리 (deprecated/moved to semantic-conventions-genai); in: ./03-observability/sources.md#6
## [03-observability] open-telemetry/semantic-conventions-genai — recency 2026; one_line: OTel 정식 GenAI semantic conventions 새 거점; agent spans, MCP, OpenAI/Anthropic/Bedrock/Azure별; in: ./03-observability/sources.md#7
## [03-observability] Maxim AI Platform — recency 2026; one_line: experiment + evaluation + observability + data engine 통합; production 분산 트레이싱; in: ./03-observability/sources.md#8
## [03-observability] LangSmith Observability Concepts — recency 2026; one_line: LangChain 사; run/trace/thread/trajectory 4계층 데이터 모델; in: ./03-observability/sources.md#9
## [03-observability] PromptLayer Documentation — recency 2026; one_line: prompt management + observability + workflows; OpenTelemetry 지원; in: ./03-observability/sources.md#10
## [03-observability] Lunary Observability — recency 2026; one_line: analytics + logs + tracing; wrapAgent/wrapTool 데코레이터로 자동 부모-자식 연결; in: ./03-observability/sources.md#11
## [03-observability] Datadog Agent Observability — recency 2026; one_line: Datadog APM 통합; LLM span만 과금, tool/agent/retrieval 무료; MCP 설치; in: ./03-observability/sources.md#12
## [03-observability] Portkey AI Gateway — recency 2026; one_line: 250+ 모델 gateway + 옵저버빌리티; 2026 Palo Alto Networks 인수; in: ./03-observability/sources.md#13
## [03-observability] Arize Phoenix — What are Traces — recency 2026; one_line: Phoenix span kind taxonomy + attribute 예시; in: ./03-observability/sources.md#14
## [03-observability] OpenInference Specification — recency 2026; one_line: 10개 span kind + privacy masking + token economics; in: ./03-observability/sources.md#15
## [03-observability] Langfuse Core Concepts — recency 2026; one_line: Observations/Traces/Sessions 3계층; OTel 비동기 배치 export; in: ./03-observability/sources.md#16
## [03-observability] Langfuse Sessions — recency 2026; one_line: sessionId + session replay UI; multi-trace 그룹; in: ./03-observability/sources.md#17
## [03-observability] Langfuse Observation Types — recency 2026; one_line: 10-type 분류 (OpenInference와 1:1 정렬); in: ./03-observability/sources.md#18
## [03-observability] OpenInference Semantic Conventions — recency 2026; one_line: 전체 attribute 레퍼런스 — cache_read/write, reasoning tokens, agent/graph.node; in: ./03-observability/sources.md#19
## [03-observability] Helicone Sessions — recency 2026; one_line: 헤더 트리플 (Session-Id/Path/Name)로 명시적 트리; in: ./03-observability/sources.md#20
## [03-observability] Arize Phoenix Sessions — recency 2026; one_line: multi-turn conversation 그룹; chatbot-like UI; in: ./03-observability/sources.md#21
## [03-observability] Maxim Bifrost Gateway — recency 2026; one_line: Maxim 자회사 gateway; OTel 옵저버빌리티 내장; MCP gateway; in: ./03-observability/sources.md#22
## [03-observability] PromptLayer Observability Overview — recency 2026; one_line: Request Log + Trace 2-축 아티팩트; in: ./03-observability/sources.md#23

## 04 — compaction

## [04-compaction] LongLLMLingua (paper)
- URL: https://arxiv.org/abs/2310.06839
- recency: 2023-10 / 2024-08
- one_line: 2x-6x 압축에서 1.4x-2.6x latency 단축, 4x 토큰 절감 시 NaturalQuestions +21.4% (GPT-3.5-Turbo).
- in: ./04-compaction/sources.md#1

## [04-compaction] LLMLingua series (OSS repo)
- URL: https://github.com/microsoft/LLMLingua
- recency: 2023-2025
- one_line: 작은 LM으로 prompt 내 비핵심 토큰을 제거해 20x 압축; 호출자 트리거.
- in: ./04-compaction/sources.md#2

## [04-compaction] RECOMP (paper)
- URL: https://arxiv.org/abs/2310.04408
- recency: 2023-10
- one_line: extractive / abstractive compressor + selective augmentation; 6% 압축률에서 LM/ODQA 손실 최소.
- in: ./04-compaction/sources.md#3

## [04-compaction] MemGPT (paper)
- URL: https://arxiv.org/abs/2310.08560
- recency: 2023-10 / 2024-02
- one_line: OS-style hierarchical memory — main context + archival/recall; LLM이 tool call로 page in/out.
- in: ./04-compaction/sources.md#4

## [04-compaction] Generative Agents (paper)
- URL: https://arxiv.org/abs/2304.03442
- recency: 2023-04 / 2023-08
- one_line: Memory stream + importance threshold + reflection — threshold-based 계층적 요약.
- in: ./04-compaction/sources.md#5

## [04-compaction] letta-ai/letta (legacy landing page)
- URL: https://github.com/letta-ai/letta
- recency: 2024-2026
- one_line: MemGPT → letta 리네임, V1 archive, 활성 코드는 letta-ai/letta-code로.
- in: ./04-compaction/sources.md#6

## [04-compaction] letta-ai/letta-code (active 2025-2026)
- URL: https://github.com/letta-ai/letta-code
- recency: 2025-2026
- one_line: MemFS + dreaming + doctor + subagent — production-grade memory paging.
- in: ./04-compaction/sources.md#7

## [04-compaction] Letta docs — Memory & Dreaming
- URL: https://docs.letta.com/configuration/memory
- recency: 2025-2026
- one_line: Dreaming trigger = "step-count or when context window is compacted".
- in: ./04-compaction/sources.md#8

## [04-compaction] mem0ai/mem0 (OSS memory layer)
- URL: https://github.com/mem0ai/mem0
- recency: 2025-2026 (April 2026 algo)
- one_line: ADD-only single-pass + entity linking + multi-signal retrieval; LoCoMo 92.5, ~7K tokens.
- in: ./04-compaction/sources.md#9

## [04-compaction] Sleep-time Compute (paper)
- URL: https://arxiv.org/abs/2504.13171
- recency: 2025-04
- one_line: 쿼리 전 background pre-compute; test-time compute 5x↓, 정확도 +13-18%.
- in: ./04-compaction/sources.md#10

## [04-compaction] ADAS (paper)
- URL: https://arxiv.org/abs/2408.08435
- recency: 2024-08 / 2025-03
- one_line: Meta Agent Search — prompt/tool/workflow를 자동 발견; 압축 build block 후보.
- in: ./04-compaction/sources.md#11

## [04-compaction] Anthropic — Effective context engineering for AI agents
- URL: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
- recency: 2025-09
- one_line: 3-techniques taxonomy (compaction, note-taking, sub-agents) — Claude Code compaction 행동 명시.
- in: ./04-compaction/sources.md#12

## [04-compaction] Anthropic — Managing context on the Claude Developer Platform
- URL: https://www.anthropic.com/news/context-management
- recency: 2025-09
- one_line: Context editing + memory tool; 100-turn 웹서치 84% 토큰 절감.
- in: ./04-compaction/sources.md#13

## [04-compaction] Anthropic — Contextual Retrieval
- URL: https://www.anthropic.com/news/contextual-retrieval
- recency: 2024-09
- one_line: 50-100 토큰의 chunk-specific context prepend로 retrieval failure rate 49%↓.
- in: ./04-compaction/sources.md#14

## [04-compaction] Anthropic — Building effective agents
- URL: https://www.anthropic.com/engineering/building-effective-agents
- recency: 2024-12
- one_line: augmented LLM을 building block으로; 이후 context engineering 시리즈의 토대.
- in: ./04-compaction/sources.md#15

## [04-compaction] Anthropic — How we built our multi-agent research system
- URL: https://www.anthropic.com/engineering/multi-agent-research-system
- recency: 2025-06
- one_line: "Subagents facilitate compression" — multi-agent를 압축의 한 형태로 봄; 15x 토큰, +90.2% 정확도.
- in: ./04-compaction/sources.md#16

## [04-compaction] Anthropic — Harness design for long-running apps
- URL: https://www.anthropic.com/engineering/harness-design-long-running-apps
- recency: 2026-03
- one_line: Compaction vs context reset 구분; "context anxiety"는 모델 버전 의존.
- in: ./04-compaction/sources.md#17

## [04-compaction] Anthropic — Scaling Managed Agents
- URL: https://www.anthropic.com/engineering/managed-agents
- recency: 2026-04
- one_line: Session log를 외부 객체로 두고 `getEvents()`로 가역 조회; compaction의 비가역성 한계 명시.
- in: ./04-compaction/sources.md#18

## [04-compaction] OpenAI — Compaction guide
- URL: https://platform.openai.com/docs/guides/compaction
- recency: 2025-2026
- one_line: `context_management` + `compact_threshold`로 server-side 자동 압축; 또는 `/responses/compact`; item은 encrypted.
- in: ./04-compaction/sources.md#19

## [04-compaction] OpenAI — Conversation state
- URL: https://platform.openai.com/docs/guides/conversation-state
- recency: 2025-2026
- one_line: `previous_response_id` / Conversations API; compaction guide로 연결.
- in: ./04-compaction/sources.md#20

## [04-compaction] Voyage AI — Rerankers
- URL: https://docs.voyageai.com/docs/reranker
- recency: 2025-12
- one_line: `rerank-2.5` 32K context, 1000 docs max; retrieval-time 압축.
- in: ./04-compaction/sources.md#21

## [04-compaction] Cohere — Rerank v4
- URL: https://docs.cohere.com/docs/rerank-2
- recency: 2025-2026
- one_line: `rerank-v4.0-pro`/`fast`, 4096 tokens, 자동 chunk-then-rerank.
- in: ./04-compaction/sources.md#22

## [04-compaction] Wikipedia — Google Gemini
- URL: https://en.wikipedia.org/wiki/Gemini_(chatbot)
- recency: 2026-08
- one_line: Gemini 1.5 Pro 1M 토큰 — "압축 대신 길게"라는 design point. (first-party docs 미확보)
- in: ./04-compaction/sources.md#23

## 05 — prompt-caching

## [05-prompt-caching] Anthropic — Prompt Caching (official docs)
- URL: https://platform.claude.com/docs/en/build-with-claude/prompt-caching
- recency: 2026
- one_line: Anthropic's prompt-caching reference: automatic vs explicit `cache_control`, 4-breakpoint max, 5m/1h TTL, exact-match, 20-block lookback, tools→system→messages hierarchy.
- in: ./05-prompt-caching/sources.md#1

## [05-prompt-caching] Anthropic — Cache Diagnostics (beta)
- URL: https://platform.claude.com/docs/en/build-with-claude/cache-diagnostics
- recency: 2026
- one_line: Beta API that compares two consecutive requests and reports the first point of prefix divergence (model_changed, system_changed, tools_changed, messages_changed).
- in: ./05-prompt-caching/sources.md#2

## [05-prompt-caching] Anthropic — "Prompt caching with Claude" launch blog
- URL: https://www.anthropic.com/news/prompt-caching
- recency: 2024-08-14 (GA 2024-12-17)
- one_line: Launch numbers — 100K-token cached prompt TTFT 11.5s→2.4s (-79%), cost -90%.
- in: ./05-prompt-caching/sources.md#3

## [05-prompt-caching] OpenAI — Prompt Caching (official docs)
- URL: https://platform.openai.com/docs/guides/prompt-caching
- recency: 2026
- one_line: `prompt_cache_options.mode` (implicit/explicit), `prompt_cache_key` for routing, 30m TTL on GPT-5.6+, 1.25× write / 0.1× read pricing.
- in: ./05-prompt-caching/sources.md#4

## [05-prompt-caching] OpenAI — "Prompt Caching in the API" launch blog
- URL: https://openai.com/index/api-prompt-caching/
- recency: 2024-10-01
- one_line: Original 2024 OpenAI launch — implicit-only, 1,024-token minimum, 128-token increments, 50% discount, no explicit breakpoints.
- in: ./05-prompt-caching/sources.md#5

## [05-prompt-caching] Google Gemini — Context Caching
- URL: https://ai.google.dev/gemini-api/docs/caching
- recency: 2025-12
- one_line: Two-mode design — implicit (automatic on 2.5) and explicit (`caches.create` / `cached_content`); 1,024–4,096 token minimums.
- in: ./05-prompt-caching/sources.md#6

## [05-prompt-caching] vLLM — Automatic Prefix Caching (feature docs)
- URL: https://docs.vllm.ai/en/latest/features/automatic_prefix_caching.html
- recency: 2026-04-28
- one_line: `enable_prefix_caching=True` toggle; prefilling-only benefit; example workloads (long doc query, multi-round chat).
- in: ./05-prompt-caching/sources.md#7

## [05-prompt-caching] vLLM — Automatic Prefix Caching (design doc, technical)
- URL: https://docs.vllm.ai/en/latest/design/prefix_caching/
- recency: 2026-06-23
- one_line: Block hashing (parent_hash + tokens + extras), `cache_salt` for multi-tenant isolation, sha256/cbor/xxhash options, image placeholder hash, LRU eviction.
- in: ./05-prompt-caching/sources.md#8

## [05-prompt-caching] SGLang / LMSYS — RadixAttention launch blog
- URL: https://lmsys.org/blog/2024-01-17-sglang/
- recency: 2024-01-17
- one_line: SGLang introduces RadixAttention — KV cache in a radix tree for automatic prefix matching, LRU eviction, 5× throughput over Guidance/vLLM.
- in: ./05-prompt-caching/sources.md#9

## [05-prompt-caching] SGLang — Welcome page (current state of project)
- URL: https://docs.sglang.ai/index.html
- recency: 2026
- one_line: SGLang home — RadixAttention and prefix caching as the runtime's core differentiator.
- in: ./05-prompt-caching/sources.md#10

## [05-prompt-caching] NVIDIA TensorRT-LLM — KV Cache Reuse
- URL: https://nvidia.github.io/TensorRT-LLM/advanced/kv-cache-reuse.html
- recency: 2025-09-15
- one_line: Paged-context FMHA requirement, default-on, LRU eviction, host-memory offloading, p-tuning extra-ids workaround.
- in: ./05-prompt-caching/sources.md#11

## [05-prompt-caching] AWS Bedrock — Prompt Caching
- URL: https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html
- recency: 2026
- one_line: Per-model minimums (512–4,096), 4-checkpoint max, tools→system→messages order, separate paths for Anthropic and OpenAI.
- in: ./05-prompt-caching/sources.md#12

## [05-prompt-caching] Azure OpenAI — Prompt Caching
- URL: https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/prompt-caching
- recency: 2026-08-11
- one_line: `prompt_cache_key` routing, 15 req/min threshold, 24h retention offloads KV to GPU-local storage, PTU-M vs Standard differences.
- in: ./05-prompt-caching/sources.md#13

## [05-prompt-caching] Mistral — Chat Completion API spec
- URL: https://docs.mistral.ai/api/endpoint/chat
- recency: 2026
- one_line: `prompt_cache_key` field — cached tokens billed at 10% of standard input price; no explicit-mode docs found.
- in: ./05-prompt-caching/sources.md#14

## [05-prompt-caching] llama.cpp — HTTP server README (KV/prompt cache flags)
- URL: https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md
- recency: 2026
- one_line: `--cache-prompt` (default on), `--cache-reuse N` (KV shifting), `--cache-ram N`, `--slot-prompt-similarity 0.10`, unified KV buffer.
- in: ./05-prompt-caching/sources.md#15

## [05-prompt-caching] LMCache — KV cache infrastructure (project home)
- URL: https://lmcache.ai/
- recency: 2026
- one_line: Cross-engine KV cache layer; CacheBlend for non-exact-prefix matching; storage/reuse/compression/migration/observability.
- in: ./05-prompt-caching/sources.md#16

## [05-prompt-caching] LMSYS — "Unified Radix Cache: One Tree for Hybrid Model Prefix Caching"
- URL: https://lmsys.org/blog/2026-08-11-unified-radix-cache/
- recency: 2026-08-11
- one_line: 2026 follow-up extending RadixAttention to hybrid (full + linear) attention models.
- in: ./05-prompt-caching/sources.md#17

## 06 — tool-and-subagent-loops

### [ReAct: Synergizing Reasoning and Acting in Language Models (Yao et al. 2022)]
- URL: https://arxiv.org/abs/2210.03629
- recency: pre-2024
- one_line: Thought/Action/Observation을 자연어 trajectory에 누적하는 최초의 tool-loop 패턴.
- in: ./06-tool-and-subagent-loops/sources.md#1

### [ReWOO: Decoupling Reasoning from Observations (Xu et al. 2023)]
- URL: https://arxiv.org/abs/2305.18323
- recency: pre-2024
- one_line: Planner-Worker-Solver 분리로 도구 결과를 Planner 컨텍스트로 합치지 않는 모듈형 루프.
- in: ./06-tool-and-subagent-loops/sources.md#2

### [Toolformer (Schick et al. 2023)]
- URL: https://arxiv.org/abs/2302.04761
- recency: pre-2024
- one_line: API 호출을 LM 출력에 in-line splice — tool role 없이 모두 자연어 토큰.
- in: ./06-tool-and-subagent-loops/sources.md#3

### [Gorilla (Patil et al. 2023)]
- URL: https://arxiv.org/abs/2305.15334
- recency: pre-2024
- one_line: 도구 명세를 retrieval된 문맥으로 모델에 주입.
- in: ./06-tool-and-subagent-loops/sources.md#4

### [Tool Learning with Foundation Models (Qin et al. 2024 v3)]
- URL: https://arxiv.org/abs/2304.08354
- recency: 2024
- one_line: 18개 도구로 평가한 tool learning survey.
- in: ./06-tool-and-subagent-loops/sources.md#5

### [OpenAI Function Calling guide]
- URL: https://platform.openai.com/docs/guides/function-calling
- recency: 2025-2026
- one_line: 도구 명세를 top-level `tools`로 받고 system에 inject; 결과는 `function_call_output` typed item + call_id.
- in: ./06-tool-and-subagent-loops/sources.md#6

### [Anthropic Tool Use docs]
- URL: https://docs.anthropic.com/en/docs/tool-use
- recency: 2025-2026
- one_line: 도구 결과는 user-role 메시지의 `tool_result` content block + tool_use_id.
- in: ./06-tool-and-subagent-loops/sources.md#7

### [LangGraph repo + Graph API]
- URL: https://github.com/langchain-ai/langgraph
- URL: https://docs.langchain.com/oss/python/langgraph/graph-api
- recency: 2026
- one_line: typed state + reducer; sub-agent via subgraph + Command(PARENT).
- in: ./06-tool-and-subagent-loops/sources.md#8
- in: ./06-tool-and-subagent-loops/sources.md#9

### [AutoGen repo]
- URL: https://github.com/microsoft/autogen
- recency: 2026 (maintenance mode)
- one_line: AgentTool로 sub-agent를 wrap; return_value_as_last_message로 부모 tool result 슬롯에 합류.
- in: ./06-tool-and-subagent-loops/sources.md#10

### [Microsoft Agent Framework repo]
- URL: https://github.com/microsoft/agent-framework
- recency: 2026
- one_line: AutoGen 후속. sequential/concurrent/handoff/group-chat 워크플로우 + OTel 기본 통합.
- in: ./06-tool-and-subagent-loops/sources.md#11

### [CrewAI repo]
- URL: https://github.com/crewAIInc/crewAI
- recency: 2026
- one_line: hierarchical process + Flow placeholder 치환으로 sub-agent 결과 재구성.
- in: ./06-tool-and-subagent-loops/sources.md#12

### [Smolagents repo + launch blog]
- URL: https://github.com/huggingface/smolagents
- URL: https://huggingface.co/blog/smolagents
- recency: 2024-12 ~ 2026
- one_line: CodeAgent는 Python 함수 호출로 도구 호출; 도구 결과는 execution logs.
- in: ./06-tool-and-subagent-loops/sources.md#13
- in: ./06-tool-and-subagent-loops/sources.md#14

### [DSPy repo]
- URL: https://github.com/stanfordnlp/dspy
- recency: 2026
- one_line: typed signature-driven; tool spec은 adapter-specific; sub-agent는 module composition.
- in: ./06-tool-and-subagent-loops/sources.md#15

### [Anthropic Building Effective Agents (Dec 2024)]
- URL: https://www.anthropic.com/research/building-effective-agents
- recency: 2024-12
- one_line: 5 workflow 패턴 + orchestrator-workers 정의 + ACI 원칙.
- in: ./06-tool-and-subagent-loops/sources.md#16

### [Anthropic Multi-Agent Research System (Jun 2025)]
- URL: https://www.anthropic.com/engineering/multi-agent-research-system
- recency: 2025-06
- one_line: lead agent + subagent + filesystem artifact; sub-agent는 1k-2k 토큰 요약 반환.
- in: ./06-tool-and-subagent-loops/sources.md#17

### [Anthropic Effective Context Engineering (Sep 2025)]
- URL: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
- recency: 2025-09
- one_line: compaction/note-taking/multi-agent 3가지 long-horizon 전략 비교; tool result clearing 권고.
- in: ./06-tool-and-subagent-loops/sources.md#18

### [Anthropic Managed Agents (Apr 2026)]
- URL: https://www.anthropic.com/engineering/managed-agents
- recency: 2026-04
- one_line: session log + getEvents() slice; sub-agent는 `execute(name, input) → string` 도구.
- in: ./06-tool-and-subagent-loops/sources.md#19

### [Cognition Don't Build Multi-Agents (Walden Yan, Dec 2025)]
- URL: https://www.cognition.ai/blog/dont-build-multi-agents
- recency: 2025-12
- one_line: 두 가지 원칙 — full trace 공유, actions carry implicit decisions. read-only sub-agent + compression sub-agent.
- in: ./06-tool-and-subagent-loops/sources.md#20

### [MCP introduction]
- URL: https://modelcontextprotocol.io/introduction
- recency: 2026
- one_line: 도구 명세를 wire-format 표준으로 — JSON-RPC; 다중 서버 scope.
- in: ./06-tool-and-subagent-loops/sources.md#21

### [OpenAI Agents SDK intro]
- URL: https://openai.github.io/openai-agents-python/
- recency: 2026
- one_line: Swarm 후속; handoff + agent-as-tool; sub-agent 결과는 tool result 슬롯으로.
- in: ./06-tool-and-subagent-loops/sources.md#22

### [GEPA (Agrawal et al. 2025/2026)]
- URL: https://arxiv.org/abs/2507.19457
- recency: 2025-07 (v1) / 2026-02 (v2, ICLR 2026 Oral)
- one_line: trajectory 전체를 별도 LLM이 반성해 prompt를 재작성하는 post-hoc 재구성.
- in: ./06-tool-and-subagent-loops/sources.md#23

## 07 — memory-architectures

## [07-memory-architectures] Letta docs — Memory & dreaming
- URL: https://docs.letta.com/configuration/memory
- recency: 2025-2026
- one_line: Letta의 memory 시스템 — dreaming은 step-count 또는 context-window-compacted 이벤트에서 background subagent로 발화.
- in: ./07-memory-architectures/sources.md#1

## [07-memory-architectures] Letta docs — MemFS (memory filesystem)
- URL: https://docs.letta.com/concepts/memfs
- recency: 2025-2026
- one_line: Letta의 git-backed memory filesystem — `system/` 디렉터리의 markdown만 매 턴 system prompt에 inject, 그 외는 file tree만 노출하여 just-in-time fetch.
- in: ./07-memory-architectures/sources.md#2

## [07-memory-architectures] Letta docs — Stateful agents
- URL: https://docs.letta.com/concepts/stateful-agents
- recency: 2025-2026
- one_line: "stateful agent" 정의 — name + system prompt + MemFS memory + model/tools + conversations를 묶어 동일 agent를 세션·컴퓨터 간 재사용.
- in: ./07-memory-architectures/sources.md#3

## [07-memory-architectures] Letta docs — Overview
- URL: https://docs.letta.com/
- recency: 2025-2026
- one_line: Letta 문서 인덱스 — Concepts(Stateful agents / MemFS / Shared memory) + Configuration(Memory & dreaming / Skills / Subagents) + Channels(Slack/Telegram 등).
- in: ./07-memory-architectures/sources.md#4

## [07-memory-architectures] letta-ai/letta-code (OSS)
- URL: https://github.com/letta-ai/letta-code
- recency: 2025-2026
- one_line: MemGPT/sleep-time compute의 production 구현 — memory blocks, message search, MemFS, Skills, Subagents, dreaming, doctor가 모두 harness 내부 프리미티브.
- in: ./07-memory-architectures/sources.md#5

## [07-memory-architectures] mem0ai/mem0 (OSS)
- URL: https://github.com/mem0ai/mem0
- recency: 2025-2026 (April 2026 algorithm update)
- one_line: ADD-only 단일 pass + entity linking + multi-signal retrieval; LoCoMo 92.5 / LongMemEval 94.4, 컨텍스트 ~7K tokens.
- in: ./07-memory-architectures/sources.md#6

## [07-memory-architectures] Mem0 paper — Chhikara et al. 2025
- URL: https://arxiv.org/abs/2504.19413
- recency: 2025-04-28
- one_line: ADD-only Mem0가 OpenAI 대비 LLM-as-Judge 26% 상대 향상, full-context 대비 p95 latency 91%↓ / 토큰 90%+↓.
- in: ./07-memory-architectures/sources.md#7

## [07-memory-architectures] Generative Agents — Park et al. 2023
- URL: https://arxiv.org/abs/2304.03442
- recency: 2023-04 (v1), 2023-08 (v2)
- one_line: Memory stream + importance score + reflection — observation/planning/reflection 3요소가 시뮬레이션 자연스러움의 핵심.
- in: ./07-memory-architectures/sources.md#8

## [07-memory-architectures] RAG — Lewis et al. 2020
- URL: https://arxiv.org/abs/2005.11401
- recency: 2020-05 (v1), 2021-04 (v4); NeurIPS 2020
- one_line: parametric memory (seq2seq) + non-parametric memory (Wikipedia dense vector index)를 결합한 RAG 원조.
- in: ./07-memory-architectures/sources.md#9

## [07-memory-architectures] Self-RAG — Asai et al. 2023
- URL: https://arxiv.org/abs/2310.11511
- recency: 2023-10-17
- one_line: reflection token으로 retrieval 필요성을 on-demand 판단 — 7B/13B LM이 ChatGPT·RAG-Llama2-chat 대비 factuality·citation 정확도 우위.
- in: ./07-memory-architectures/sources.md#10

## [07-memory-architectures] CRAG — Yan et al. 2024
- URL: https://arxiv.org/abs/2401.15884
- recency: 2024-01 (v1), 2024-10 (v3)
- one_line: retrieval evaluator가 confidence degree를 반환 → {Correct / Incorrect / Ambiguous} 분기로 web search + decompose-then-recompose corrective loop.
- in: ./07-memory-architectures/sources.md#11

## [07-memory-architectures] RAPTOR — Sarthi et al. 2024
- URL: https://arxiv.org/abs/2401.18059
- recency: 2024-01-31
- one_line: recursive embed/cluster/summarize로 multi-level summary tree 구성; QuALITY benchmark +20% absolute accuracy.
- in: ./07-memory-architectures/sources.md#12

## [07-memory-architectures] RAG Survey — Gao et al. 2023/2024
- URL: https://arxiv.org/abs/2312.10997
- recency: 2023-12 (v1), 2024-03 (v5)
- one_line: Naive RAG → Advanced RAG → Modular RAG 패러다임 survey — retrieval/generation/augmentation 3축.
- in: ./07-memory-architectures/sources.md#13

## [07-memory-architectures] MemGPT — Packer et al. 2023/2024
- URL: https://arxiv.org/abs/2310.08560
- recency: 2023-10 (v1), 2024-02 (v2)
- one_line: OS 계층 메모리 모델 — main context (RAM-like) + archival/recall (disk-like); LLM이 tool call로 page in/out.
- in: ./07-memory-architectures/sources.md#14

## [07-memory-architectures] Zep (vendor homepage)
- URL: https://www.getzep.com/
- recency: 2026
- one_line: Context Lake 위에서 작동하는 agent memory 인프라 — temporal knowledge graph로 fact validity 추적, sub-200ms p95 retrieval.
- in: ./07-memory-architectures/sources.md#15

## [07-memory-architectures] getzep/zep (OSS examples)
- URL: https://github.com/getzep/zep
- recency: 2025-2026
- one_line: Zep Cloud SDK + integrations 모음 — Google ADK, MS Agent Framework, AutoGen, AG2, CrewAI, LangGraph, LiveKit 등 다중 framework.
- in: ./07-memory-architectures/sources.md#16

## [07-memory-architectures] getzep/graphiti (OSS temporal KG engine)
- URL: https://github.com/getzep/graphiti
- recency: 2025-2026
- one_line: Zep를 구동하는 temporal KG 엔진 — entity/fact(시간 유효 기간)/episode(원본)/custom ontology 4구성; hybrid retrieval + bi-temporal fact invalidation.
- in: ./07-memory-architectures/sources.md#17

## [07-memory-architectures] Zep paper — Rasmussen et al. 2025
- URL: https://arxiv.org/abs/2501.13956
- recency: 2025-01-20
- one_line: Graphiti 엔진 academic 공개 — DMR 94.8% (MemGPT 93.4% 대비), LongMemEval +18.5% accuracy / -90% latency.
- in: ./07-memory-architectures/sources.md#18

## [07-memory-architectures] topoteretes/cognee (OSS memory platform)
- URL: https://github.com/topoteretes/cognee
- recency: 2025-2026
- one_line: vector + graph + cognitive ontology 기반 OSS memory platform — `remember / recall / forget / improve` 4 operation; BEAM 100K 0.79, 10M 0.67 SOTA.
- in: ./07-memory-architectures/sources.md#19

## [07-memory-architectures] Cognee paper — Markovic et al. 2025
- URL: https://arxiv.org/abs/2505.24478
- recency: 2025-05-30
- one_line: KG↔LLM 인터페이스의 hyperparameter 최적화 — chunking/graph/retrieval/prompting 각각의 튜닝이 일관되지만 균일하지 않은 개선.
- in: ./07-memory-architectures/sources.md#20

## [07-memory-architectures] Anthropic — Claude Projects
- URL: https://www.anthropic.com/news/projects
- recency: 2024-06-25
- one_line: Claude.ai Projects — 프로젝트당 200K 컨텍스트에 문서/지식 베이스 + 커스텀 인스트럭션을 더해 cold-start를 해소.
- in: ./07-memory-architectures/sources.md#21

## [07-memory-architectures] Anthropic — Bringing memory to Claude
- URL: https://claude.com/blog/memory
- recency: 2025-09-11 (Pro/Max rollout 2025-10-23)
- one_line: Claude app memory feature — project-scoped memory, summary 통합 UI, Incognito chat 옵션.
- in: ./07-memory-architectures/sources.md#22

## [07-memory-architectures] Anthropic — Managing context (memory tool + context editing)
- URL: https://claude.com/blog/context-management
- recency: 2025-09-29
- one_line: Sonnet 4.5의 memory tool(파일 기반 외부 저장) + context editing — 100-turn 웹서치에서 토큰 84%↓, agentic search eval +39%.
- in: ./07-memory-architectures/sources.md#23

## [07-memory-architectures] Anthropic — Memory tool reference docs
- URL: https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool
- recency: 2025-08-18 schema
- one_line: Anthropic SDK memory tool 사양 — client-side, 6 command, `/memories` prefix, path traversal 차단 필수; 시스템 프롬프트에 memory protocol 자동 inject.
- in: ./07-memory-architectures/sources.md#24

## [07-memory-architectures] OpenAI — Memory and new controls for ChatGPT
- URL: https://openai.com/index/memory-and-new-controls-for-chatgpt/
- recency: 2024-02-13; updates 2024-09-05, 2025-04-10, 2025-06-03
- one_line: ChatGPT memory — "saved memories"(explicit) + "chat history"(implicit) 두 트랙; deletion decoupled from chat deletion; GPTs 별도 memory.
- in: ./07-memory-architectures/sources.md#25

## [07-memory-architectures] microsoft/semantic-kernel (OSS)
- URL: https://github.com/microsoft/semantic-kernel
- recency: 2025-2026 (now succeeded by Microsoft Agent Framework 1.0)
- one_line: Semantic Kernel은 Microsoft Agent Framework 1.0으로 계승 — multi-agent orchestration + memory abstractions.
- in: ./07-memory-architectures/sources.md#26

## [07-memory-architectures] LangChain overview (vendor docs)
- URL: https://docs.langchain.com/oss/python/langchain/overview
- recency: 2026
- one_line: LangChain v1의 `create_agent` — Deep Agents가 automatic context compression + virtual filesystem + subagent-spawning을 포함한 옵션.
- in: ./07-memory-architectures/sources.md#27

## [07-memory-architectures] LangGraph — Memory overview (vendor docs)
- URL: https://docs.langchain.com/oss/python/langgraph/memory
- recency: 2026
- one_line: LangGraph의 메모리 분류 — short-term (thread-scoped checkpoint) + long-term (cross-thread JSON Store); semantic/episodic/procedural 3분류.
- in: ./07-memory-architectures/sources.md#28

## [07-memory-architectures] langchain-ai/langgraph (OSS)
- URL: https://github.com/langchain-ai/langgraph
- recency: 2026
- one_line: LangGraph OSS — durable execution + short-term/long-term memory + LangSmith 디버깅.
- in: ./07-memory-architectures/sources.md#29

## [07-memory-architectures] CoALA paper — Sumers et al. 2023/2024 (TMLR)
- URL: https://arxiv.org/abs/2309.02427
- recency: 2023-09 (v1), 2024-03 (v3 TMLR)
- one_line: cognitive science에서 차용한 modular memory components + structured action space + declarative/episodic/procedural 분류.
- in: ./07-memory-architectures/sources.md#30

## [07-memory-architectures] Anthropic — Introducing Contextual Retrieval
- URL: https://www.anthropic.com/news/contextual-retrieval
- recency: 2024-09-19
- one_line: chunk 앞 50-100 토큰의 chunk-specific context prepend로 retrieval 실패율 -49%, reranker 합쳐 -67%.
- in: ./07-memory-architectures/sources.md#31

## 08 — retrieval-and-reranking

### Papers
- [01] RAG (Lewis et al. 2020) — recency: pre-2024; one_line: canonical RAG — dense Wikipedia index + seq2seq, RAG-Sequence vs RAG-Token formulations; in: ./08-retrieval-and-reranking/sources.md#1
- [02] Self-RAG (Asai et al. 2023) — recency: 2023; one_line: adaptive on-demand retrieval via reflection tokens (`Retrieve`, `ISREL`, `ISSUP`, `ISUSE`); in: ./08-retrieval-and-reranking/sources.md#2
- [03] CRAG (Yan et al. 2024) — recency: 2024; one_line: lightweight retrieval evaluator → Accept/Web-fallback/Refine; decompose-then-recompose strips; in: ./08-retrieval-and-reranking/sources.md#3
- [04] FLARE (Jiang et al. 2023) — recency: 2023 (EMNLP 2023); one_line: forward-looking active retrieval during generation, sentence-level regeneration; in: ./08-retrieval-and-reranking/sources.md#4
- [05] ColBERTv2 (Santhanam et al. 2022) + ColBERT repo — recency: 2021-2022 (NAACL 2022); one_line: late-interaction MaxSim with residual compression, 6–10× storage reduction; in: ./08-retrieval-and-reranking/sources.md#5
- [06] PLAID (Santhanam et al. 2022) — recency: 2022 (CIKM 2022); one_line: centroid-interaction engine — 7× GPU / 45× CPU ColBERTv2 speedup; in: ./08-retrieval-and-reranking/sources.md#6

### Vendor docs
- [07] Cohere Rerank v4.0 — recency: 2025-2026; one_line: cross-encoder rerank, 32K context, auto-chunk 32,764-token slices, 10K docs/call max; in: ./08-retrieval-and-reranking/sources.md#7
- [08] Voyage AI Rerank-2.5 — recency: 2025-08; one_line: 32K context, 1K docs max, instruction-following, score non-comparable across versions; in: ./08-retrieval-and-reranking/sources.md#8
- [09] Weaviate Hybrid search — recency: 2025-2026; one_line: alpha-weighted dense+BM25F in one call; `alpha=1` vector, `alpha=0` keyword; in: ./08-retrieval-and-reranking/sources.md#9
- [10] Weaviate Rerank — recency: 2025-2026; one_line: in-query rerank stage; `Rerank(prop=..., query=...)` decouples retrieval & rerank queries; in: ./08-retrieval-and-reranking/sources.md#10
- [11] Qdrant Hybrid Search article — recency: 2026-08; one_line: prefetch + RRF/DBSF; RRF beat single retriever on 4/5 datasets; +0.6–1.47 ms latency; in: ./08-retrieval-and-reranking/sources.md#11
- [12] Qdrant Tune Hybrid article — recency: 2026-08; one_line: tune order — confirm fusion → pick RRF/DBSF → set `k` → sweep weights → held-out validate; in: ./08-retrieval-and-reranking/sources.md#12
- [13] Qdrant When Reranker Worth It — recency: 2026-08; one_line: cross-encoder rerank benchmark — only 2/5 gains held out; 0.2–5 sec/query CPU at 100 cand; in: ./08-retrieval-and-reranking/sources.md#13
- [14] Pinecone Hybrid (vector API) — recency: 2025-2026; one_line: single-index alpha-weighted dotproduct OR separate-indexes client RRF OR document-schema FTS-filter; in: ./08-retrieval-and-reranking/sources.md#14
- [15] Pinecone Rerank — recency: 2025-2026; one_line: integrated `search(rerank=...)` + standalone; bge-reranker-v2-m3 100 docs/1024 token pair; cohere-rerank-4-fast replaces 3.5; in: ./08-retrieval-and-reranking/sources.md#15
- [16] Pinecone Full-text Search (BM25) — recency: 2026-01.alpha (preview); one_line: doc-schema BM25 with Lucene query_string; `$match_phrase/$match_all/$match_any` text filters; in: ./08-retrieval-and-reranking/sources.md#16

### Blog / vendor research
- [17] Anthropic Contextual Retrieval — recency: 2024-09-19; one_line: 50–100 token chunk context prepend; 49% / 67% retrieval failure reduction with/without rerank; top-K=20; in: ./08-retrieval-and-reranking/sources.md#17
- [18] LangChain Self-Reflective RAG with LangGraph (Gola, Feb 2024) — recency: 2024-02-07; one_line: LangGraph graph for CRAG + Self-RAG — grade → conditional rewrite → re-retrieve; Pydantic binary grader; in: ./08-retrieval-and-reranking/sources.md#18
- [19] LangChain Retrieval overview (RAG architectures) — recency: 2025-2026; one_line: 2-step vs Agentic vs Hybrid RAG taxonomy; "any KB can become a tool"; in: ./08-retrieval-and-reranking/sources.md#19
- [20] LangGraph Agentic RAG tutorial — recency: 2025-2026; one_line: canonical graph — generate_query_or_respond → retrieve → grade → {generate_answer, rewrite_question}; retrieval result is `\n\n`-joined `page_content` (no scores/ids); in: ./08-retrieval-and-reranking/sources.md#20
- [21] LlamaIndex Retriever / Node Postprocessor docs — recency: 2025-2026; one_line: clean retriever / postprocessor split; LongContextReorder implements Lost-in-the-Middle; RRF retriever via `QueryFusionRetriever`; in: ./08-retrieval-and-reranking/sources.md#21
- [22] LlamaIndex RAG is dead, long live agentic retrieval (Desai, May 2025) — recency: 2025-05-29; one_line: 4 retrieval modes (chunk / files_via_metadata / files_via_content / auto_routed) + composite retriever with `rerank_top_n=5`; in: ./08-retrieval-and-reranking/sources.md#22
- [23] LlamaIndex Is grep all you need? (Bertelli, May 2026) — recency: 2026-05-26; one_line: agentic multi-mode retrieval — grep + semantic + BM25 as tools the agent chooses; in: ./08-retrieval-and-reranking/sources.md#23

## 09 — cost-latency-optimization

### Vendor pricing (official docs)
- [1] OpenAI Pricing — recency 2026; one_line: gpt-5.6 line + 5 tiers (Standard/Batch/Flex/Fast/Cyber) + cached input + cache write line items; in: ./09-cost-latency-optimization/sources.md#1
- [2] Anthropic Pricing — recency 2026; one_line: Fable 5 / Opus 5 / Sonnet 5 / Haiku 4.5 prices; cache write +25%, cache read 10%; in: ./09-cost-latency-optimization/sources.md#2
- [3] Mistral API Pricing — recency 2026; one_line: Mistral Medium 3.5/Small 4/Large 3/GLM 5.2/Ministral 3 + cached input -90%; no cache-write fee surfaced; in: ./09-cost-latency-optimization/sources.md#3
- [4] Google Gemini Vertex AI Pricing — recency 2026; one_line: Gemini 3/3.5/3.6/3.7/2.5 across Standard/Priority/Flex tiers; failed requests free; function declarations count as input tokens; in: ./09-cost-latency-optimization/sources.md#4

### Batch & streaming (vendor docs)
- [5] OpenAI Batch API guide — recency 2026; one_line: 50% discount, 24h SLA, 50k requests/batch, separate rate-limit pool; in: ./09-cost-latency-optimization/sources.md#5
- [6] Anthropic Message Batches API guide — recency 2026; one_line: 50% discount, ≤100k requests/256MB, cache + batch stacking supported (30–98% cache hit rates reported); in: ./09-cost-latency-optimization/sources.md#6
- [7] Anthropic Streaming Messages — recency 2026; one_line: SSE event flow; usage tokens cumulative in deltas; error recovery differs between 4.5 and 4.6+; in: ./09-cost-latency-optimization/sources.md#7
- [8] OpenAI Streaming API — recency 2026; one_line: SSE transport + typed events; moderation scores arrive only on completion, not in partial deltas; in: ./09-cost-latency-optimization/sources.md#8

### Inference engine throughput / speculative decoding
- [9] SGLang RadixAttention launch blog (LMSYS) — recency 2024; one_line: KV cache in radix tree, 5× throughput over Guidance/vLLM (2024 measurement); in: ./09-cost-latency-optimization/sources.md#9
- [10] SGLang Speculative Decoding docs — recency 2026; one_line: EAGLE-2/3, MTP, DFlash, STANDALONE, NGRAM; MT-bench 158→244→373 tok/s on Llama-3.1-8B/H100; in: ./09-cost-latency-optimization/sources.md#10
- [11] vLLM Speculative Decoding docs — recency 2026; one_line: EAGLE/MTP/draft/PARD/MLP/n-gram/suffix; cross-vocab Token-Level Intersection; lossless guarantees; in: ./09-cost-latency-optimization/sources.md#11
- [12] Leviathan/Kalman/Matias — Speculative Decoding paper — recency 2022/2023; one_line: ICML 2023 Oral; lossless decoding 2–3× on T5-XXL; the original speculative-decoding paper; in: ./09-cost-latency-optimization/sources.md#12
- [13] Li et al. — EAGLE-3 paper — recency 2025; one_line: multi-layer feature fusion + direct token prediction; up to 6.5× speedup, 1.4× over EAGLE-2; in: ./09-cost-latency-optimization/sources.md#13
- [21] vLLM blog index (throughput entries) — recency 2026; one_line: v0.6.0 2.7× throughput, EAGLE-3 up to 2.0× on Kimi-K2.5, 2.2k tok/s/H200 DeepSeek-WideEP, prefix-cache-aware switch pricing; in: ./09-cost-latency-optimization/sources.md#21

### Tokenizers (cost measurement libraries)
- [14] openai/tiktoken — recency 2026; one_line: BPE tokenizer for OpenAI models; o200k_base/cl100k_base/p50k_base/r50k_base; 3–6× faster than comparable OSS; in: ./09-cost-latency-optimization/sources.md#14
- [15] huggingface/tokenizers — recency 2026; one_line: Rust-based BPE/WordPiece/Unigram; 20s/GB tokenization on CPU; Python/Node/Ruby bindings; in: ./09-cost-latency-optimization/sources.md#15

### Agent cost analysis (blogs)
- [16] Anthropic — How we built our multi-agent research system — recency 2025; one_line: multi-agent 15× chat tokens; token usage explains 80% of BrowseComp variance; parallel tool calls cut research time 90%; in: ./09-cost-latency-optimization/sources.md#16
- [17] Cognition — Don't Build Multi-Agents — recency 2025; one_line: counter-position — single-thread + compression model; "Actions carry implicit decisions"; in: ./09-cost-latency-optimization/sources.md#17
- [18] Anthropic — Claude Sonnet 4.5 launch — recency 2025; one_line: same $3/$15 pricing; Figma Make 9%→0% edit errors; Hai security -44% intake time; 30+ hour single-task focus; in: ./09-cost-latency-optimization/sources.md#18
- [19] Snell et al. — Scaling LLM Test-Time Compute Optimally — recency 2024; one_line: compute-optimal allocation >4× more efficient than best-of-N; can outperform 14× larger model; in: ./09-cost-latency-optimization/sources.md#19
- [20] LangChain — The rise of context engineering — recency 2025; one_line: "right information + right tools + right format"; most agent failures are communication failures; in: ./09-cost-latency-optimization/sources.md#20

## 10 — evaluation-benchmarks

### OSS repos / Papers
- [01] SWE-bench (SWE-bench/SWE-bench) — recency 2024-2025; one_line: GitHub 이슈 + 코드베이스 → 패치 생성 평가; SWE-bench Verified 500 instances with human annotation; in: ./10-evaluation-benchmarks/sources.md#1
- [02] AgentBench (THUDM/AgentBench) — recency 2023-2025; one_line: 8환경 LLM-as-Agent 종합 벤치; ICLR 2024; 2025-10 FC containerized; in: ./10-evaluation-benchmarks/sources.md#2
- [03] LongBench v1+v2 (THUDM/LongBench) — recency 2024-2025; one_line: 8k-2M 단어 503 MCQ; --no_context/--rag/--cot ablation으로 컨텍스트 효과 분리; in: ./10-evaluation-benchmarks/sources.md#3
- [04] NIAH v2 (gkamradt/needle-in-a-haystack) — recency 2023-2026; one_line: (context × depth × seed) cell sweep; recipe-based JSONL with niah reconstruct; in: ./10-evaluation-benchmarks/sources.md#4
- [05] RULER (Hsieh et al., NVIDIA COLM 2024) — recency 2024; one_line: NIAH 한계 지적 + 13 task multi-hop/aggregation 평가; 17 모델 평가; in: ./10-evaluation-benchmarks/sources.md#5
- [06] ToolBench / ToolLLM (OpenBMB, ICLR'24 spotlight) — recency 2023-2024; one_line: 16,464 API + ToolEval pass/win rate; human-auto agreement 87.1%/80.3% 보고; in: ./10-evaluation-benchmarks/sources.md#6
- [07] HumanEval (openai/human-eval) — recency 2021 stable; one_line: 164 hand-written 문제 + pass@k; 모든 코드 벤치의 표준 pipeline; in: ./10-evaluation-benchmarks/sources.md#7
- [08] MT-Bench / FastChat (LMSYS, NeurIPS 2023 D&B) — recency 2023-2024; one_line: 80 multi-turn questions + GPT-4 judge; Chatbot Arena 1.5M+ human votes; in: ./10-evaluation-benchmarks/sources.md#8
- [09] AlpacaEval 2.0 LC (tatsu-lab/alpaca_eval) — recency 2024; one_line: Length-controlled win rate, Spearman 0.98 with Arena; 8 annotators 비교; in: ./10-evaluation-benchmarks/sources.md#9
- [10] Agent-as-Judge (Zheng et al., NeurIPS 2023 D&B) — recency 2023; one_line: LLM-as-judge + 3 bias(position/verbosity/self-enhancement); 80%+ human agreement; in: ./10-evaluation-benchmarks/sources.md#10
- [13] OpenAI Evals (openai/evals) — recency 2023-2026; one_line: YAML 기반 eval 레지스트리; completion-fn protocol for tool agents; in: ./10-evaluation-benchmarks/sources.md#13
- [14] LongLLMLingua (MSR ACL 2024) — recency 2024; one_line: 3-challenge (cost/perf/position) 압축; NQ +21.4% @ 4x 압축; in: ./10-evaluation-benchmarks/sources.md#14
- [15] O1-Journey (GAIR-NLP, 2024-10) — recency 2024; one_line: Journey learning 327 samples + 8% MATH; trajectory-level eval 필요성; in: ./10-evaluation-benchmarks/sources.md#15
- [16] EvalPlus (NeurIPS 2023, COLM 2024) — recency 2023-2024; one_line: HumanEval+/MBPP+/EvalPerf; HumanEval pass rate overestimate 정량화; in: ./10-evaluation-benchmarks/sources.md#16
- [17] LiveCodeBench — recency 2024; one_line: release-date contamination-free; 4 시나리오(code gen/self-repair/test output/execution); in: ./10-evaluation-benchmarks/sources.md#17
- [18] Aider benchmarks — recency 2023-2024; one_line: 133 Exercism exercises × 4 edit-format; temperature=0 비결정성 실증; in: ./10-evaluation-benchmarks/sources.md#18

### Vendor docs / blog
- [11] LangSmith Evaluation (LangChain) — recency 2025-2026; one_line: offline vs online eval 2축; 4 evaluator 카테고리(human/code/LLM-as-judge/pairwise); in: ./10-evaluation-benchmarks/sources.md#11
- [12] Anthropic — Prompt engineering overview — recency 2025-2026; one_line: "Define success criteria and build evaluations"가 prompt engineering의 entry; in: ./10-evaluation-benchmarks/sources.md#12
- [19] Anthropic — Define success criteria and build evaluations — recency 2025-2026; one_line: SMART criteria + 8 평가 카테고리 (incl. context utilization); cross-model judge 권고; in: ./10-evaluation-benchmarks/sources.md#19

### Notes
- 본 축 노트는 `notes.md`의 3개 core finding 참조: (F1) 측정 단위 4단계 위계, (F2) 자동 평가의 65-70% 인간 합의 ceiling, (F3) "context quality" 직접 측정 공백.
- candidate measurement target 8개 (T1 cell-based, T2 trajectory preference, T3 recipe replay, T4 ablation, T5 compression-fidelity proxy, T6 bias-reporting evaluator, T7 multi-turn tracking, T8 discipline tests).
- cross_axis_links: 축 02 (Anthropic eval rubric 짝, LongBench ablation), 축 04 (LongLLMLingua 양 축 evidence, RECOMP eval suite), 축 08 (NIAH/RULER가 retrieval quality 측정 도구), 축 09 (정확도+비용+지연 3축 보고), 축 03 (LangSmith run/thread 추적 = 우리 counterfactual replay 인프라).

## 11 — skill-plugin-mcp

### Official MCP / open standard
- [01] MCP introduction (modelcontextprotocol.io) — recency 2026; one_line: MCP 공식 소개 — JSON-RPC 2.0 + 호스트/클라이언트/서버 토폴로지; in: ./11-skill-plugin-mcp/sources.md#1
- [02] MCP Specification 2025-06-18 — recency 2025-06-18; one_line: 서버 Tools/Resources/Prompts + 클라이언트 Sampling/Roots/Elicitation의 표준; in: ./11-skill-plugin-mcp/sources.md#2
- [03] MCP Architecture overview — recency 2026; one_line: 호스트-클라이언트-서버 3-tier, 데이터/트랜스포트 2-layer, cacheable tool list; in: ./11-skill-plugin-mcp/sources.md#3
- [04] modelcontextprotocol/modelcontextprotocol (GitHub) — recency 2026; one_line: MCP 공식 spec/schema/docs 레포, MIT; in: ./11-skill-plugin-mcp/sources.md#4
- [05] Build an MCP server quickstart — recency 2026; one_line: Python type hints + docstring → 자동 JSON Schema 생성 SDK; in: ./11-skill-plugin-mcp/sources.md#5
- [11] Agent Skills open-standard site (agentskills.io) — recency 2026; one_line: Skills 표준 사이트. 40+ vendor adoption; SKILL.md 폴더 구조; in: ./11-skill-plugin-mcp/sources.md#11

### Anthropic Skills / Claude tool use
- [06] Anthropic tool use docs (docs.claude.com) — recency 2026; one_line: tools는 top-level, 결과는 user msg의 tool_result block + tool_use_id; in: ./11-skill-plugin-mcp/sources.md#6
- [07] Anthropic Agent Skills announcement — recency 2025-10-16/2025-12-18; one_line: Skills의 Composable/Portable/Efficient/Powerful 4-특성 + API/Claude Code/apps 3-서피스; in: ./11-skill-plugin-mcp/sources.md#7
- [08] Anthropic Agent Skills engineering deep-dive — recency 2025-10-16; one_line: 3-level progressive disclosure + filesystem/code-execution으로 사실상 무제한 컨텍스트 번들링; in: ./11-skill-plugin-mcp/sources.md#8
- [09] Claude Agent Skills API overview — recency 2026; one_line: Level 1 ~100 tok/Skill startup, Level 2 <5k trigger, cross-surface 비공유; in: ./11-skill-plugin-mcp/sources.md#9
- [10] Claude Code Skills docs (code.claude.com) — recency 2026; one_line: 19-field frontmatter, context:fork, dynamic context injection, agent skills standard 확장; in: ./11-skill-plugin-mcp/sources.md#10
- [24] Building Effective Agents (Anthropic 2024-12) — recency 2024-12; one_line: workflow vs agent 5-패턴, ACI 원칙, MCP를 augmented LLM 표준으로 위치; in: ./11-skill-plugin-mcp/sources.md#24

### OpenAI function calling / Skills / MCP
- [12] OpenAI Function Calling guide (platform.openai.com) — recency 2026; one_line: tools는 system 메시지에 under-the-hood inject, function_call_output typed item; in: ./11-skill-plugin-mcp/sources.md#12
- [13] OpenAI MCP / Connectors guide (developers.openai.com/api/docs/mcp) — recency 2026; one_line: Responses API의 type:mcp 도구 + deep-research search/fetch 스키마 + structuredContent/content 이중 채널; in: ./11-skill-plugin-mcp/sources.md#13
- [14] OpenAI GPT Actions intro (legacy) — recency 2026; one_line: Custom GPTs의 Actions는 function calling 기반 RESTful API 통합; in: ./11-skill-plugin-mcp/sources.md#14
- [15] GPTs in ChatGPT (OpenAI Help Center) — recency 2026; one_line: 6-요소 GPT 정의, Apps vs Actions 상호 배타, 2026에 신규 GPT 생성 동결; in: ./11-skill-plugin-mcp/sources.md#15
- [16] Introducing GPTs (OpenAI 2023-11-06) — recency 2023-11-06; one_line: Custom GPTs 출시, plugins beta 후속으로 Actions 도입; in: ./11-skill-plugin-mcp/sources.md#16
- [17] OpenAI Skills guide — recency 2026; one_line: /v1/skills API + hosted/local shell, **Skills 메타는 user prompt에 주입**; in: ./11-skill-plugin-mcp/sources.md#17
- [18] OpenAI Agents SDK — Tools — recency 2026; one_line: 5-카테고리 도구, HostedMCPTool, tool search namespaces, agents-as-tools; in: ./11-skill-plugin-mcp/sources.md#18
- [23] OpenAI openai-openapi (GitHub repo) — recency 2026; one_line: OpenAPI 3.1 spec for OpenAI API, tool shape의 canonical source; in: ./11-skill-plugin-mcp/sources.md#23

### Cursor / Cline MCP integration (user-facing)
- [19] Cursor MCP integration docs (cursor.com) — recency 2026; one_line: stdio/SSE/Streamable HTTP, MCP Apps extension, 서버 장애 격리; in: ./11-skill-plugin-mcp/sources.md#19
- [20] Cline MCP docs (docs.cline.bot) — recency 2026; one_line: cline mcp CLI, autoApprove 화이트리스트, ~/.cline/mcp.json; in: ./11-skill-plugin-mcp/sources.md#20

### LangChain / LlamaIndex tools
- [21] LangChain tools docs (Python) — recency 2026; one_line: @tool 데코레이터 + ToolRuntime, multimodal MCP integration; in: ./11-skill-plugin-mcp/sources.md#21
- [22] LlamaIndex Tools module guide — recency 2026; one_line: FunctionTool/QueryEngineTool/ToolSpec 3-계층, MCP 발행·소비 양방향; in: ./11-skill-plugin-mcp/sources.md#22

## 12 — session-state-management

### Vendor docs / blog / release notes
- [01] Anthropic — Harness design for long-running apps — recency 2026-03; one_line: Compaction vs context reset 비교, "context anxiety"는 Sonnet 4.5特有的 행동; in: ./12-session-state-management/sources.md#1
- [02] Anthropic — Scaling Managed Agents — recency 2026-04; one_line: Session을 append-only 외부 log로 두고 getEvents()로 슬라이스 조회; in: ./12-session-state-management/sources.md#2
- [03] Anthropic — Effective context engineering for AI agents — recency 2025-09; one_line: 3-techniques (compaction/note-taking/multi-agent) + Claude Code compaction 행동; in: ./12-session-state-management/sources.md#3
- [04] Anthropic — Managing context on the Claude Developer Platform — recency 2025-09; one_line: Context editing + memory tool + 100-turn 웹서치 -84% 토큰; in: ./12-session-state-management/sources.md#4
- [05] Anthropic — Compaction docs (beta `compact-2026-01-12`) — recency 2026-01; one_line: input_tokens ≥ 150k(def), 50k(min) 트리거; pause_after_compaction; in: ./12-session-state-management/sources.md#5
- [06] Anthropic — Memory tool docs — recency 2025-08; one_line: client-side `/memories` 파일시스템 (view/create/str_replace/insert/delete/rename) + 자동 inject system prompt; in: ./12-session-state-management/sources.md#6
- [07] Anthropic — Memory & context management cookbook — recency 2026; one_line: Session 1/2 cross-conversation learning + Session 3 자동 정리; in: ./12-session-state-management/sources.md#7
- [08] Anthropic — Context editing (beta) — recency 2025-09/10; one_line: server-side tool_use + thinking clear, `keep`/`clear_at_least`/`exclude_tools`; in: ./12-session-state-management/sources.md#8
- [09] Anthropic — Effective harnesses for long-running agents — recency 2025-11; one_line: initializer + coding agent, init.sh + claude-progress.txt + JSON feature list; in: ./12-session-state-management/sources.md#9
- [10] Anthropic — Building effective agents — recency 2024-12; one_line: workflow/agent 구분, 5 패턴; augmented LLM = memory+tools+retrieval; in: ./12-session-state-management/sources.md#10
- [11] OpenAI — Compaction — recency 2025-2026; one_line: `context_management.compact_threshold` 또는 `/responses/compact`; 결과는 encrypted opaque item; in: ./12-session-state-management/sources.md#11
- [12] OpenAI — Conversation state — recency 2025-2026; one_line: 수동 message array / `previous_response_id` / Conversations API (durable id); in: ./12-session-state-management/sources.md#12
- [13] OpenAI — Memory and new controls for ChatGPT — recency 2024-02 (with 2024-09/2025-04/2025-06 updates); one_line: ChatGPT memory = saved memories + chat history synthesis; per-GPT 메모리; in: ./12-session-state-management/sources.md#13
- [14] OpenAI — Memory FAQ — recency 2025-2026; one_line: memory summary 자동 합성 + 출처 lineage (custom instructions / past chats / files / memories); in: ./12-session-state-management/sources.md#14
- [15] OpenAI — Temporary Chat FAQ — recency 2025-2026; one_line: 메모리 비활성 세션 분기 (chat history 액세스/쓰기 둘 다 OFF); in: ./12-session-state-management/sources.md#15
- [22] OpenAI — Introducing GPTs — recency 2023-11; one_line: per-GPT 메모리 스코프 규칙의 시작점; in: ./12-session-state-management/sources.md#22

### OSS repos / OSS docs
- [16] LangChain — Agents (`create_agent` + thread_id) — recency 2025-2026; one_line: `AgentState.messages` append-only, thread_id+checkpointer = OSS 표준 resumable session, Deep Agents 프리빌트; in: ./12-session-state-management/sources.md#16
- [17] LangGraph — Graph API (state/reducer/branching) — recency 2025-2026; one_line: `MessagesState` + `add_messages` reducer, Command(PARENT) subgraph 분기, 그래프 마이그레이션 정책; in: ./12-session-state-management/sources.md#17
- [18] LangSmith — Observability — recency 2025-2026; one_line: 표준 LLM/에이전트 session replay 툴링 (filter/export/compare/dashboard/rules/online eval); in: ./12-session-state-management/sources.md#18
- [20] Letta — Stateful agents / conversations / fork / compact — recency 2025-2026; one_line: messages/runs/conversations/compact/fork 모두 1급 리소스, attachment 기반 in-context memory blocks; in: ./12-session-state-management/sources.md#20
- [21] Helicone — Sessions — recency 2025-2026; one_line: 헤더 3개로 trace group + 계층 path + 이름, path는 기능별 그룹 (시간순 아님); in: ./12-session-state-management/sources.md#21

### Papers
- [19] Park, O'Brien, Cai, Morris, Liang, Bernstein — Generative Agents: Interactive Simulacra of Human Behavior — recency 2023-04 (v1) / 2023-08 (v2); one_line: memory stream + importance 기반 retrieval + reflection — 본 축의 학술 토대; in: ./12-session-state-management/sources.md#19