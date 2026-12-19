# 02 — context-engineering: sources

> 축 02의 자료 목록. 모든 항목은 webfetch 스냅샷을 `./raw/`에 보유한다. 출처 URL·1줄 요약·인용 위치는 필수.

## [1] Effective context engineering for AI agents (Anthropic Engineering)
- URL: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
- source_type: vendor-docs
- recency: 2025
- license: © Anthropic (research snapshot)
- axis: 02
- one_line: Anthropic이 컨텍스트를 "finite resource with diminishing marginal returns"로 정의하고, 시스템 프롬프트·도구·예시·long-horizon 작업에 대한 압축·노트·서브에이전트 전략을 정리한 기준 글.
- raw: ./raw/2026-08-25_anthropic-effective-context-engineering.md
- quote_for_axis: "Context engineering is iterative and the curation phase happens each time we decide what to pass to the model." "Good context engineering means finding the smallest possible set of high-signal tokens that maximize the likelihood of some desired outcome."

## [2] Prompt engineering for Claude's long context window (Anthropic News)
- URL: https://www.anthropic.com/news/prompting-long-context
- source_type: vendor-docs
- recency: 2023 (pre-2024 but foundational — included as baseline reference)
- license: © Anthropic
- axis: 02
- one_line: 100k 토큰 컨텍스트에서 recall을 끌어올리는 두 기법 (참조 인용 추출 + 섹션별 few-shot 예시)을 정량 실험으로 입증한 초기 벤치마크 글.
- raw: ./raw/2026-08-25_anthropic-prompting-long-context.md
- quote_for_axis: "For Claude Instant, there seems to be a monotonic inverse relationship between performance and the distance of the relevant passage to the question and the end of the prompt."

## [3] How Long Contexts Fail (Drew Breunig)
- URL: https://www.dbreunig.com/2025/06/22/how-contexts-fail-and-how-to-fix-them.html
- source_type: blog
- recency: 2025
- license: CC BY-NC 4.0
- axis: 02
- one_line: 긴 컨텍스트가 망가지는 네 가지 실패 모드(poisoning, distraction, confusion, clash)를 이름 붙이고 정리한 시리즈 Part 1.
- raw: ./raw/2026-08-25_dbreunig-how-long-contexts-fail.md
- quote_for_axis: "Overloading your context can cause your agents and applications to fail in surprising ways." 네 가지: Context Poisoning, Context Distraction, Context Confusion, Context Clash.

## [4] How to Fix Your Context (Drew Breunig)
- URL: https://www.dbreunig.com/2025/06/26/how-to-fix-your-context.html
- source_type: blog
- recency: 2025
- license: CC BY-NC 4.0
- axis: 02
- one_line: 시리즈 Part 2. 위 네 가지 실패에 대응하는 6가지 컨텍스트 관리 전술(RAG, Tool Loadout, Quarantine, Pruning, Summarization, Offloading)을 정리.
- raw: ./raw/2026-08-25_dbreunig-how-to-fix-your-context.md
- quote_for_axis: "Context is not free. Every token in the context influences the model's behavior, for better or worse."

## [5] The rise of "context engineering" (LangChain blog)
- URL: https://blog.langchain.com/the-rise-of-context-engineering/
- source_type: vendor-docs
- recency: 2025
- license: © LangChain
- axis: 02
- one_line: Harrison Chase가 "right information + right tools + right format" 정의를 대중화하고, prompt engineering이 context engineering의 부분집합이라는 위계를 정립한 글.
- raw: ./raw/2026-08-25_langchain-rise-of-context-engineering.md
- quote_for_axis: "Context engineering is building dynamic systems to provide the right information and tools in the right format such that the LLM can plausibly accomplish the task."

## [6] Context Rot: How Increasing Input Tokens Impacts LLM Performance (Chroma research)
- URL: https://research.trychroma.com/context-rot
- source_type: paper (vendor technical report)
- recency: 2025
- license: unknown (Chroma technical report)
- axis: 02
- one_line: 18개 LLM에 대한 통제 실험으로 단순 작업에서도 입력 길이가 증가할수록 성능이 비균일하게 저하됨을 보이고, "context rot"라는 명칭을 제시한 보고서.
- raw: ./raw/2026-08-25_chroma-context-rot.md
- quote_for_axis: "Whether relevant information is present in a model's context is not all that matters; what matters more is how that information is presented."

## [7] Lost in the Middle: How Language Models Use Long Contexts (Liu et al., arXiv)
- URL: https://arxiv.org/abs/2307.03172
- source_type: paper
- recency: 2023 (pre-2024 but canonical)
- license: unknown (arXiv standard)
- axis: 02
- one_line: multi-doc QA와 key-value retrieval에서 관련 정보가 컨텍스트 중간에 있을 때 성능이 U자형으로 저하됨을 보인 원조 논문.
- raw: ./raw/2026-08-25_lost-in-the-middle.md
- quote_for_axis: "Performance is often highest when relevant information occurs at the beginning or end of the input context, and significantly degrades when models must access relevant information in the middle of long contexts."

## [8] NoLiMa: Long-Context Evaluation Beyond Literal Matching (Modarressi et al., arXiv)
- URL: https://arxiv.org/abs/2502.05167
- source_type: paper
- recency: 2025 (ICML 2025)
- license: CC BY-NC-SA 4.0
- axis: 02
- one_line: NIAH의 한계(lexical match로 cheating 가능)를 비판하고 잠재 연관 추론이 필요한 NIAH 변형 NoLiMa에서 13개 LLM이 짧은 컨텍스트를 제외하면 크게 떨어짐을 입증.
- raw: ./raw/2026-08-25_nolima-long-context.md
- quote_for_axis: "At 32K, for instance, 11 models drop below 50% of their strong short-length baselines. Even GPT-4o ... experiences a reduction from an almost-perfect baseline of 99.3% to 69.7%."

## [9] Managing context on the Claude Developer Platform (Anthropic product announcement)
- URL: https://claude.com/blog/context-management
- source_type: vendor-docs
- recency: 2025
- license: © Anthropic
- axis: 02
- one_line: Claude Sonnet 4.5에 도입된 두 API — context editing(stale tool call/result 자동 제거)과 memory tool(파일 기반 외부 메모리)의 사양과 내부 벤치(39% 성능 향상, 토큰 84% 절감).
- raw: ./raw/2026-08-25_anthropic-context-management.md
- quote_for_axis: "Combining the memory tool with context editing improved performance by 39% over baseline. Context editing alone delivered a 29% improvement."

## [10] Writing effective tools for agents — with agents (Anthropic Engineering)
- URL: https://www.anthropic.com/engineering/writing-tools-for-agents
- source_type: vendor-docs
- recency: 2025
- license: © Anthropic
- axis: 02
- one_line: 도구 자체가 모델 컨텍스트에 들어가므로 "어떤 도구를 노출할지"가 곧 컨텍스트 디자인이라는 관점에서, 적은 도구·네임스페이싱·자연어 ID·토큰 효율·응답 verbosity enum 같은 5가지 원칙을 제시.
- raw: ./raw/2026-08-25_anthropic-writing-tools-for-agents.md
- quote_for_axis: "For Claude Code, we restrict tool responses to 25,000 tokens by default."

## [11] Building effective agents (Anthropic Research)
- URL: https://www.anthropic.com/research/building-effective-agents
- source_type: vendor-docs
- recency: 2024
- license: © Anthropic
- axis: 02 (also axes 01, 06)
- one_line: workflow vs agent 구분, prompt chaining/routing/parallelization/orchestrator-workers/evaluator-optimizer 패턴 카탈로그, ACI(agent-computer interface) 설계 원칙을 정리한 기준 글.
- raw: ./raw/2026-08-25_anthropic-building-effective-agents.md
- quote_for_axis: "Carefully craft your agent-computer interface (ACI) through thorough tool documentation and testing."

## [12] How we built our multi-agent research system (Anthropic Engineering)
- URL: https://www.anthropic.com/engineering/multi-agent-research-system
- source_type: vendor-docs
- recency: 2025
- license: © Anthropic
- axis: 02 (also axes 06, 07)
- one_line: 다중 에이전트가 "압축의 도구"로 작동한다는 명제, 90.2% 성능 향상, 토큰 사용량 15배 증가 같은 트레이드오프, 그리고 서브에이전트 출력의 artifact 시스템 패턴을 다룬 사례 글.
- raw: ./raw/2026-08-25_anthropic-multi-agent-research.md
- quote_for_axis: "Subagents facilitate compression by operating in parallel with their own context windows ... before condensing the most important tokens for the lead research agent."

## [13] Memory & context management cookbook (Anthropic Cookbook)
- URL: https://platform.claude.com/cookbook/tool-use-memory-cookbook
- source_type: vendor-docs
- recency: 2025
- license: © Anthropic
- axis: 02 (also axes 04, 07)
- one_line: Claude의 memory_20250818 + clear_tool_uses_20250919 + clear_thinking_20251015 API를 사용한 구현 노트북. 메모리 파일이 곧 컨텍스트에 다시 들어가므로 prompt injection 표면이 됨을 경고.
- raw: ./raw/2026-08-25_anthropic-memory-cookbook.md
- quote_for_axis: "Set context editing triggers at 30-40k tokens for production use."

## [14] Compaction docs (OpenAI)
- URL: https://developers.openai.com/api/docs/guides/compaction
- source_type: vendor-docs
- recency: 2025
- license: © OpenAI
- axis: 02 (also axis 04)
- one_line: OpenAI Responses API의 server-side compaction(`context_management.compact_threshold`)과 standalone `/responses/compact` 엔드포인트 사양. 압축 결과는 encrypted opaque item으로 다음 윈도우로 carry-forward.
- raw: ./raw/2026-08-25_openai-compaction.md
- quote_for_axis: "The returned compaction item carries forward key prior state and reasoning into the next run using fewer tokens. It is opaque and not intended to be human-interpretable."

## [15] Conversation state (OpenAI docs)
- URL: https://platform.openai.com/docs/guides/conversation-state
- source_type: vendor-docs
- recency: 2025
- license: © OpenAI
- axis: 02 (also axes 04, 07, 12)
- one_line: OpenAI가 컨텍스트를 (a) 수동 message 배열, (b) `previous_response_id` 체이닝, (c) Conversations API 객체라는 세 가지 영속성 수준으로 다루는 가이드.
- raw: ./raw/2026-08-25_openai-conversation-state.md
- quote_for_axis: "The context window is the maximum number of tokens that can be used in a single request. This max tokens number includes input, output, and reasoning tokens."

## [16] Did Filesystem Tools Kill Vector Search? (LlamaIndex blog)
- URL: https://www.llamaindex.ai/blog/did-filesystem-tools-kill-vector-search
- source_type: vendor-docs
- recency: 2026
- license: © LlamaIndex
- axis: 02 (also axes 08, 01)
- one_line: 5개·100개·1000개 논문 코퍼스에서 traditional RAG vs agentic file search를 비교한 벤치. 소규모에서는 fs-explorer 우위, 확장 시 RAG 우위.
- raw: ./raw/2026-08-25_llamaindex-filesystem-vs-vector.md
- quote_for_axis: "Combined with the correct context engineering techniques such as context compaction, giving your agent access to file system can certainly yield high success rates."

## [17] Files Are All You Need (LlamaIndex blog)
- URL: https://www.llamaindex.ai/blog/files-are-all-you-need
- source_type: vendor-docs
- recency: 2026
- license: © LlamaIndex
- axis: 02 (also axes 01, 07, 11)
- one_line: Jerry Liu(LlamaIndex)가 파일이 (1) 장기 컨텍스트 저장, (2) RAG 대체 외부 검색, (3) Skills/MCP 대체의 세 가지 컨텍스트 인터페이스가 되고 있다고 정리.
- raw: ./raw/2026-08-25_llamaindex-files-are-all-you-need.md
- quote_for_axis: "We're evolving towards a world where the agent really only has access to a filesystem and ~5-10 tools: CLI over filesystem, code interpreter, web fetch."

## [18] Is grep all you need? Lexical VS Sematic Search for Agents (LlamaIndex blog)
- URL: https://www.llamaindex.ai/blog/is-grep-all-you-need-lexical-vs-sematic-search-for-agents
- source_type: vendor-docs
- recency: 2026
- license: © LlamaIndex
- axis: 02 (also axis 08)
- one_line: 작은 평문 코퍼스에서는 grep 우위, 수백만 건·비정형·자연어 쿼리에서는 의미 검색 우위라는 결론으로 lexical vs semantic 검색의 적용 경계를 정리.
- raw: ./raw/2026-08-25_llamaindex-grep-vs-rag.md
- quote_for_axis: "For small, plain-text corpora ... lexical search is fast, predictable, and gives agents exactly the precision they need."

## [19] 12-Factor Agents (HumanLayer / Dex Horthy)
- URL: https://github.com/humanlayer/12-factor-agents
- source_type: oss-docs
- recency: 2025
- license: CC BY-SA 4.0 (content) / Apache 2.0 (code)
- axis: 02
- one_line: 컨텍스트 윈도우·프롬프트·제어 흐름·에러 압축을 명시적으로 코드로 소유하라는 12-factor 원칙 모음. LangChain/Anthropic/Drew Breunig 글들이 모두 참조.
- raw: ./raw/2026-08-25_humanlayer-12-factor-agents.md
- quote_for_axis: "Factor 3: Own your context window." "Factor 9: Compact Errors into Context Window." "Factor 12: Make your agent a stateless reducer."

## [20] Google Gemini long context docs (vendor-docs, fetch failure)
- URL: https://ai.google.dev/gemini-api/docs/long-context
- source_type: vendor-docs
- recency: unknown
- license: unknown
- axis: 02
- one_line: (fetch timed out — placeholder for the Gemini long-context best-practices page; recommend manual verification or fetching the cached version.)
- raw: (none — fetch failed)
- quote_for_axis: unknown
