# 04 — compaction: sources

> 축 04 (compaction) 자료 모음. 모든 항목은 URL + 메타 + 1줄 요약 + raw 스냅샷 링크.
> 가져온 시점: 2026-08-25.

## [1] LongLLMLingua (paper)
- URL: https://arxiv.org/abs/2310.06839
- source_type: paper
- recency: 2023-10 (v1), 2024-08 (v2); ACL 2024
- license: arXiv nonexclusive-distrib
- axis: 04
- one_line: MicroSoft의 prompt-level compression; 2x-6x 압축에서 1.4x-2.6x latency 단축, 4x 토큰 절감 시 NaturalQuestions +21.4% (GPT-3.5-Turbo).
- raw: ./raw/2026-08-25_longllmlingua_arxiv.md
- quote_for_axis: "LongLLMLingua boosts performance by up to 21.4% with around 4x fewer tokens in GPT-3.5-Turbo, leading to substantial cost savings. It achieves a 94.0% cost reduction in the LooGLE benchmark."

## [2] LLMLingua series (OSS repo, Microsoft)
- URL: https://github.com/microsoft/LLMLingua
- source_type: oss-repo
- recency: 2023-2025 (LLMLingua 2023, LongLLMLingua 2024, LLMLingua-2 2024, SecurityLingua 2025)
- license: MIT
- axis: 04
- one_line: 작은 LM (GPT-2 / LLaMA-7B / BERT)로 prompt 내 비핵심 토큰을 제거해 20x 압축까지 달성; 호출자 트리거(`target_token`/`rate`).
- raw: ./raw/repo_microsoft_LLMLingua_index.md
- quote_for_axis: "LLMLingua utilizes a compact, well-trained language model (e.g., GPT2-small, LLaMA-7B) to identify and remove non-essential tokens in prompts. ... achieving up to 20x compression with minimal performance loss."

## [3] RECOMP (paper, Xu et al.)
- URL: https://arxiv.org/abs/2310.04408
- source_type: paper
- recency: 2023-10
- license: CC BY 4.0
- axis: 04
- one_line: 검색된 문서를 압축해 LLM에 prepend — extractive(문장 선택) / abstractive(다중 문서 요약) 두 compressor + selective augmentation(무관하면 빈 문자열).
- raw: ./raw/2026-08-25_recomp_arxiv.md
- quote_for_axis: "We present two compressors — an extractive compressor which selects useful sentences from retrieved documents and an abstractive compressor which generates summaries by synthesizing information from multiple documents."

## [4] MemGPT: Towards LLMs as Operating Systems (paper)
- URL: https://arxiv.org/abs/2310.08560
- source_type: paper
- recency: 2023-10 (v1), 2024-02 (v2)
- license: arXiv nonexclusive-distrib
- axis: 04 (and 07)
- one_line: OS 계층 메모리에서 착안 — main context(in-context, RAM) + archival/recall(out-of-context, disk); LLM이 tool call로 page in/out하고 token-limit interrupt도 사용.
- raw: ./raw/2026-08-25_memgpt_arxiv.md
- quote_for_axis: "We propose virtual context management, a technique drawing inspiration from hierarchical memory systems in traditional operating systems that provide the appearance of large memory resources through data movement between fast and slow memory."

## [5] Generative Agents (paper, Park et al.)
- URL: https://arxiv.org/abs/2304.03442
- source_type: paper
- recency: 2023-04 (v1), 2023-08 (v2)
- license: arXiv nonexclusive-distrib
- axis: 04 (and 07)
- one_line: Memory stream + importance score + reflection — 누적 importance가 임계값을 넘으면 reflection으로 계층적 요약 발생.
- raw: ./raw/2026-08-25_generative_agents_arxiv.md
- quote_for_axis: "an architecture that extends a large language model to store a complete record of the agent's experiences using natural language, synthesize those memories over time into higher-level reflections, and retrieve them dynamically to plan behavior."

## [6] letta-ai/letta (legacy landing page, V1 source on `archive` branch)
- URL: https://github.com/letta-ai/letta
- source_type: oss-repo
- recency: 2024-2026 (landing page after V1 archival)
- license: Apache-2.0
- axis: 04
- one_line: MemGPT가 리네임되어 letta가 됨; 24.4k stars, V1은 archive 브랜치, 활성 개발은 `letta-ai/letta-code`로 이전.
- raw: ./raw/repo_letta-ai_letta_index.md
- quote_for_axis: "Letta (f.k.a. MemGPT) is actively developed. The current source code lives in `letta-ai/letta-code`."

## [7] letta-ai/letta-code (active 2025-2026 codebase)
- URL: https://github.com/letta-ai/letta-code
- source_type: oss-repo
- recency: 2025-2026
- license: Apache-2.0
- axis: 04 (and 07)
- one_line: MemGPT/sleep-time compute의 production 구현 — MemFS(git-backed) + dreaming(background consolidation) + doctor(memory audit) + subagent + skills.
- raw: ./raw/repo_letta-ai_letta-code_index.md
- quote_for_axis: "Letta Code is developed by the creators of MemGPT and sleep-time compute (now called 'dreaming')."

## [8] Letta docs — Memory & Dreaming
- URL: https://docs.letta.com/configuration/memory
- source_type: vendor-docs
- recency: 2025-2026
- license: © Letta (Apache-2.0 for code)
- axis: 04 (and 07)
- one_line: Dreaming은 step-count 또는 context-window-compacted 이벤트에서 트리거되는 background compaction; doctor는 self-audit trigger.
- raw: ./raw/2026-08-25_letta_memory_dreaming_docs.md
- quote_for_axis: "Configure dreaming with `/sleeptime` in the CLI or **Dream settings** in the app. Choose when it runs: after a set number of completed agent steps or when the context window is compacted."

## [9] mem0ai/mem0 (OSS memory layer)
- URL: https://github.com/mem0ai/mem0
- source_type: oss-repo
- recency: 2025-2026 (April 2026 algorithm update)
- license: Apache-2.0
- axis: 04 (and 07)
- one_line: 범용 메모리 레이어 — ADD-only single-pass 추출 + 엔티티 링킹 + 다중 시그널 retrieval; LoCoMo 92.5 / LongMemEval 94.4, 토큰 ~7K로 유지.
- raw: ./raw/repo_mem0ai_mem0_index.md
- quote_for_axis: "Single-pass ADD-only extraction -- one LLM call, no UPDATE/DELETE. Memories accumulate; nothing is overwritten."

## [10] Sleep-time Compute (paper, Lin et al., Letta/UCB)
- URL: https://arxiv.org/abs/2504.13171
- source_type: paper
- recency: 2025-04
- license: CC BY 4.0
- axis: 04 (and 07)
- one_line: 쿼리 전 background "sleep"에서 컨텍스트를 사전 계산 — test-time compute를 5x 줄이거나 정확도 +13-18%; 예측 가능한 쿼리일수록 효과 큼.
- raw: ./raw/2026-08-25_sleep_time_compute_arxiv.md
- quote_for_axis: "sleep-time compute can reduce the amount of test-time compute needed to achieve the same accuracy by ~ 5x on Stateful GSM-Symbolic and Stateful AIME."

## [11] Automated Design of Agentic Systems (ADAS, paper)
- URL: https://arxiv.org/abs/2408.08435
- source_type: paper
- recency: 2024-08 (v1), 2025-03 (v2)
- license: CC BY 4.0
- axis: 04 (related — meta-search over agent design)
- one_line: Meta Agent Search가 prompt/tool/workflow를 자동으로 발견; 압축도 build block 후보. 본 축의 직접 reference는 아니지만 자동 압축 전략 탐색의 토대.
- raw: ./raw/2026-08-25_adas_arxiv.md
- quote_for_axis: "ADAS ... aims to automatically create powerful agentic system designs, including inventing novel building blocks and/or combining them in new ways."

## [12] Anthropic — Effective context engineering for AI agents
- URL: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
- source_type: blog (vendor engineering)
- recency: 2025-09
- license: © Anthropic
- axis: 04 (canonical)
- one_line: 컴팩션·노트작성·서브에이전트 3종을 명시적으로 구분; Claude Code는 message history를 모델에 요약시키고 최근 5개 파일만 verbatim 유지.
- raw: ./raw/2026-08-25_anthropic_effective_context_engineering.md
- quote_for_axis: "Compaction is the practice of taking a conversation nearing the context window limit, summarizing its contents, and reinitiating a new context window with the summary."

## [13] Anthropic — Managing context on the Claude Developer Platform
- URL: https://www.anthropic.com/news/context-management
- source_type: blog (vendor engineering)
- recency: 2025-09
- license: © Anthropic
- axis: 04
- one_line: Context editing(tool 결과 자동 정리) + memory tool(파일 기반 영구 저장); 100-turn 웹 서치에서 84% 토큰 절감, 검색 eval에서 29-39% 정확도 향상.
- raw: ./raw/2026-08-25_anthropic_context_management.md
- quote_for_axis: "In a 100-turn web search evaluation, context editing enabled agents to complete workflows that would otherwise fail due to context exhaustion—while reducing token consumption by 84%."

## [14] Anthropic — Contextual Retrieval
- URL: https://www.anthropic.com/news/contextual-retrieval
- source_type: blog (vendor engineering)
- recency: 2024-09
- license: © Anthropic
- axis: 04 (RAG-style compression)
- one_line: 50-100 토큰의 LLM 생성 context를 각 chunk에 prepend해 top-20 retrieval failure rate 49%↓ (rerank 합쳐 67%↓); Claude 3 Haiku를 contextualizer로 사용.
- raw: ./raw/2026-08-25_anthropic_contextual_retrieval.md
- quote_for_axis: "Combining Contextual Embeddings and Contextual BM25 reduced the top-20-chunk retrieval failure rate by 49% (5.7% → 2.9%)."

## [15] Anthropic — Building effective agents
- URL: https://www.anthropic.com/engineering/building-effective-agents
- source_type: blog (vendor engineering)
- recency: 2024-12
- license: © Anthropic
- axis: 04 (and 06)
- one_line: Workflows vs agents 구분, augmented LLM을 building block으로; compation 자체는 등장 안 하지만 이후 context engineering 시리즈의 토대.
- raw: ./raw/2026-08-25_anthropic_building_effective_agents.md
- quote_for_axis: "The basic building block of agentic systems is an LLM enhanced with augmentations such as retrieval, tools, and memory."

## [16] Anthropic — How we built our multi-agent research system
- URL: https://www.anthropic.com/engineering/multi-agent-research-system
- source_type: blog (vendor engineering)
- recency: 2025-06
- license: © Anthropic
- axis: 04 (and 06)
- one_line: Multi-agent 자체를 "압축"의 한 형태로 봄 — "subagents facilitate compression by operating in parallel with their own context windows"; chat 대비 4x, multi-agent는 15x 토큰 사용.
- raw: ./raw/2026-08-25_anthropic_multi_agent_research.md
- quote_for_axis: "The essence of search is compression: distilling insights from a vast corpus. Subagents facilitate compression by operating in parallel with their own context windows."

## [17] Anthropic — Harness design for long-running application development
- URL: https://www.anthropic.com/engineering/harness-design-long-running-apps
- source_type: blog (vendor engineering)
- recency: 2026-03
- license: © Anthropic
- axis: 04 (and 01, 06)
- one_line: Compaction과 context reset을 명시적으로 구분; Sonnet 4.5는 "context anxiety" 때문에 reset 필요, Opus 4.5는 compaction만으로 충분 — 모델 버전별 필요 compaction이 바뀜.
- raw: ./raw/2026-08-25_anthropic_harness_design.md
- quote_for_axis: "This differs from compaction, where earlier parts of the conversation are summarized in place so the same agent can keep going on a shortened history. While compaction preserves continuity, it doesn't give the agent a clean slate."

## [18] Anthropic — Scaling Managed Agents
- URL: https://www.anthropic.com/engineering/managed-agents
- source_type: blog (vendor engineering)
- recency: 2026-04
- license: © Anthropic
- axis: 04
- one_line: Session log를 context 외부 객체로 두고 `getEvents()`로 가역 조회; "irreversible decisions to selectively retain or discard context can lead to failures" — compaction의 한계 명시.
- raw: ./raw/2026-08-25_anthropic_managed_agents.md
- quote_for_axis: "irreversible decisions to selectively retain or discard context can lead to failures. It is difficult to know which tokens the future turns will need."

## [19] OpenAI — Compaction guide (official docs)
- URL: https://platform.openai.com/docs/guides/compaction
- source_type: vendor-docs
- recency: 2025-2026
- license: © OpenAI
- axis: 04
- one_line: `context_management` 파라미터 + `compact_threshold`로 server-side 자동 압축; 또는 `/responses/compact` standalone endpoint; compaction item은 opaque/encrypted.
- raw: ./raw/2026-08-25_openai_compaction_docs.md
- quote_for_axis: "The returned compaction item carries forward key prior state and reasoning into the next run using fewer tokens. It is opaque and not intended to be human-interpretable."

## [20] OpenAI — Conversation state
- URL: https://platform.openai.com/docs/guides/conversation-state
- source_type: vendor-docs
- recency: 2025-2026
- license: © OpenAI
- axis: 04 (related)
- one_line: `previous_response_id`와 `Conversations API`로 conversation state 관리; compaction에 대한 링크는 분리된 `/docs/guides/compaction` 페이지로 위임.
- raw: ./raw/2026-08-25_openai_conversation_state_docs.md
- quote_for_axis: "Detailed compaction guidance now lives in Compaction."

## [21] Voyage AI — Rerankers
- URL: https://docs.voyageai.com/docs/reranker
- source_type: vendor-docs
- recency: 2025-12
- license: © Voyage AI
- axis: 04 (retrieval-time compression) and 08
- one_line: Cross-encoder reranker (`rerank-2.5` / `rerank-2.5-lite`, 32K context). 검색 후보를 줄여 LLM 입력 토큰을 간접 압축하는 retrieval-time compaction.
- raw: ./raw/2026-08-25_voyage_reranker_docs.md
- quote_for_axis: "A reranker, given a query and many documents, returns the (ranks of) relevancy between the query and documents."

## [22] Cohere — Rerank v4
- URL: https://docs.cohere.com/docs/rerank-2
- source_type: vendor-docs
- recency: 2025-2026
- license: © Cohere
- axis: 04 (retrieval-time compression) and 08
- one_line: `rerank-v4.0-pro` / `fast` (다국어, JSON 포함), 4096 토큰 컨텍스트; 문서가 길면 자동 chunk-then-rerank.
- raw: ./raw/2026-08-25_cohere_rerank_docs.md
- quote_for_axis: "If the combined number of tokens from the query and a given document exceeds the model's context length for a single document, the document will automatically get chunked and processed in multiple inferences."

## [23] Wikipedia — Google Gemini
- URL: https://en.wikipedia.org/wiki/Gemini_(chatbot)
- source_type: community/wiki
- recency: 2026-08
- license: CC BY-SA
- axis: 04 (long context alternative to compaction)
- one_line: Gemini 1.5 Pro는 1M 토큰 컨텍스트(1시간 영상/11시간 오디오/30,000 라인 코드) — "압축 대신 길게"라는 design point. **first-party Gemini long-context docs 미확보**로 보강 필요.
- raw: ./raw/2026-08-25_wikipedia_gemini.md
- quote_for_axis: "The 1.5 and 3 model generations introduced extended context windows, enabling the analysis of large datasets such as entire codebases, long-form videos, or extensive document archives in a single prompt."
