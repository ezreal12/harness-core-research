# 07 — memory-architectures: sources

> 축 07 (메모리 아키텍처) 자료 모음. 모든 항목은 URL + 메타 + 1줄 요약 + raw 스냅샷 링크.
> 가져온 시점: 2026-08-25.

## [1] Letta docs — Memory & dreaming
- URL: https://docs.letta.com/configuration/memory
- source_type: vendor-docs
- recency: 2025-2026
- license: © Letta (Apache-2.0 for code)
- axis: 07
- one_line: Letta의 memory 시스템을 `/init`/`/remember`/`/doctor`/`/sleeptime`(dreaming) 명령으로 노출 — dreaming은 step-count 또는 context-window-compacted 이벤트에서 background subagent로 발화.
- raw: ./raw/2026-08-25_letta_memory_dreaming_docs.md
- quote_for_axis: "Choose when it [dreaming] runs: after a set number of completed agent steps or when the context window is compacted."

## [2] Letta docs — MemFS (memory filesystem)
- URL: https://docs.letta.com/concepts/memfs
- source_type: vendor-docs
- recency: 2025-2026
- license: © Letta (Apache-2.0 for code)
- axis: 07
- one_line: Letta의 git-backed memory filesystem — `system/` 디렉터리의 markdown 파일만 매 턴 system prompt에 inject되고, 그 외 파일은 file tree만 노출하여 just-in-time fetch.
- raw: ./raw/2026-08-25_letta_memfs_docs.md
- quote_for_axis: "Files under `system/` are loaded into the agent's system prompt on every turn. ... Files outside `system/` stay out of context until they are needed."

## [3] Letta docs — Stateful agents
- URL: https://docs.letta.com/concepts/stateful-agents
- source_type: vendor-docs
- recency: 2025-2026
- license: © Letta
- axis: 07
- one_line: "stateful agent" 정의를 (name + system prompt + long-term memory in MemFS + model/tools + conversations)로 명시 — 동일 agent를 세션·컴퓨터·인터페이스 간 재사용.
- raw: ./raw/2026-08-25_letta_stateful_agents_docs.md
- quote_for_axis: "A stateful agent is a persistent AI identity with its own memory, model configuration, tools, and message history. ... Memory is shared across an agent's conversations."

## [4] Letta docs — Overview
- URL: https://docs.letta.com/
- source_type: vendor-docs
- recency: 2025-2026
- license: © Letta
- axis: 07
- one_line: Letta의 전체 문서 구조 — Concepts(Stateful agents / Conversations / MemFS / Shared memory) + Configuration(Memory & dreaming / Skills / Subagents) + Channels(Slack/Telegram 등)로 메모리가 어디에 정의되어 있는지 제공.
- raw: ./raw/2026-08-25_letta_overview_docs.md
- quote_for_axis: "The Letta agent harness is fully open source and builds on our lab's latest research in AI memory and continual learning."

## [5] letta-ai/letta-code (OSS repo, 3.1k stars)
- URL: https://github.com/letta-ai/letta-code
- source_type: oss-repo
- recency: 2025-2026
- license: Apache-2.0
- axis: 07
- one_line: MemGPT·sleep-time compute의 production 구현 — self-improvement, memory blocks, message search, MemFS, Skills, Subagents, dreaming, doctor 등이 모두 agent loop 내부 메모리 프리미티브로 노출.
- raw: ./raw/repo_letta-ai_letta-code_index.md
- quote_for_axis: "Letta Code is developed by the creators of MemGPT and sleep-time compute (now called 'dreaming')."

## [6] mem0ai/mem0 (OSS repo, 64k stars)
- URL: https://github.com/mem0ai/mem0
- source_type: oss-repo
- recency: 2025-2026 (April 2026 algorithm update)
- license: Apache-2.0
- axis: 07
- one_line: 범용 메모리 레이어 — single-pass ADD-only 추출 + 엔티티 링킹 + BM25/시멘틱/엔티티 multi-signal retrieval; LoCoMo 92.5 / LongMemEval 94.4, 컨텍스트 ~7K tokens.
- raw: ./raw/repo_mem0ai_mem0_index.md
- quote_for_axis: "Single-pass ADD-only extraction -- one LLM call, no UPDATE/DELETE. Memories accumulate; nothing is overwritten."

## [7] Mem0 paper — Chhikara et al. 2025
- URL: https://arxiv.org/abs/2504.19413
- source_type: paper
- recency: 2025-04-28
- license: arXiv nonexclusive-distrib
- axis: 07
- one_line: 메모리 아키텍처의 academic 비교 — ADD-only 변형이 OpenAI 대비 LLM-as-Judge 26% 상대 향상, full-context 대비 p95 latency 91%↓ / 토큰 90%+↓ (LoCoMo 벤치마크).
- raw: ./raw/2026-08-25_mem0_arxiv.md
- quote_for_axis: "Mem0 attains a 91% lower p95 latency and saves more than 90% token cost, offering a compelling balance between advanced reasoning capabilities and practical deployment constraints."

## [8] Generative Agents — Park et al. 2023
- URL: https://arxiv.org/abs/2304.03442
- source_type: paper
- recency: 2023-04 (v1), 2023-08 (v2)
- license: arXiv nonexclusive-distrib
- axis: 07
- one_line: Memory stream + importance score + reflection — observation / planning / reflection 3요소의 ablation이 시뮬레이션 자연스러움의 핵심이라고 주장한 원조 논문.
- raw: ./raw/2026-08-25_generative_agents_arxiv.md
- quote_for_axis: "an architecture that extends a large language model to store a complete record of the agent's experiences using natural language, synthesize those memories over time into higher-level reflections, and retrieve them dynamically to plan behavior."

## [9] Retrieval-Augmented Generation — Lewis et al. 2020
- URL: https://arxiv.org/abs/2005.11401
- source_type: paper
- recency: 2020-05 (v1), 2021-04 (v4); NeurIPS 2020
- license: arXiv nonexclusive-distrib
- axis: 07 (and 08)
- one_line: parametric memory (seq2seq) + non-parametric memory (Wikipedia dense vector index)를 결합한 RAG 원조 — knowledge-intensive QA에서 SOTA.
- raw: ./raw/2026-08-25_rag_arxiv.md
- quote_for_axis: "We introduce RAG models where the parametric memory is a pre-trained seq2seq model and the non-parametric memory is a dense vector index of Wikipedia, accessed with a pre-trained neural retriever."

## [10] Self-RAG — Asai et al. 2023
- URL: https://arxiv.org/abs/2310.11511
- source_type: paper
- recency: 2023-10-17
- license: CC BY 4.0
- axis: 07 (and 08)
- one_line: reflection token으로 retrieval 필요성을 on-demand 판단 — 7B/13B LM이 ChatGPT·RAG-Llama2-chat 대비 factuality·citation 정확도 우위.
- raw: ./raw/2026-08-25_self_rag_arxiv.md
- quote_for_axis: "Self-RAG ... adaptively retrieves passages on-demand, and generates and reflects on retrieved passages and its own generations using special tokens, called reflection tokens."

## [11] CRAG (Corrective RAG) — Yan et al. 2024
- URL: https://arxiv.org/abs/2401.15884
- source_type: paper
- recency: 2024-01 (v1), 2024-10 (v3)
- license: arXiv nonexclusive-distrib
- axis: 07 (and 08)
- one_line: retrieval evaluator가 confidence degree를 반환 → retrieved docs를 {Correct / Incorrect / Ambiguous}로 분류하고 web search·decompose-then-recompose 알고리즘을 결합하는 corrective loop.
- raw: ./raw/2026-08-25_crag_arxiv.md
- quote_for_axis: "a lightweight retrieval evaluator is designed to assess the overall quality of retrieved documents for a query, returning a confidence degree based on which different knowledge retrieval actions can be triggered."

## [12] RAPTOR — Sarthi et al. 2024
- URL: https://arxiv.org/abs/2401.18059
- source_type: paper
- recency: 2024-01-31
- license: arXiv nonexclusive-distrib
- axis: 07 (and 08)
- one_line: chunk를 recursively embed/cluster/summarize해 multi-level summary tree를 구성 — retrieval 시 chunk-only retrieval의 holistic 이해 한계를 보완 (QuALITY +20%).
- raw: ./raw/2026-08-25_raptor_arxiv.md
- quote_for_axis: "recursively embedding, clustering, and summarizing chunks of text, constructing a tree with differing levels of summarization from the bottom up. At inference time, our RAPTOR model retrieves from this tree, integrating information across lengthy documents at different levels of abstraction."

## [13] RAG Survey — Gao et al. 2023/2024
- URL: https://arxiv.org/abs/2312.10997
- source_type: paper
- recency: 2023-12 (v1), 2024-03 (v5)
- license: arXiv nonexclusive-distrib
- axis: 07 (and 08)
- one_line: Naive RAG → Advanced RAG → Modular RAG로 발전하는 RAG 패러다임 survey — retrieval / generation / augmentation 3축을 명시적으로 분류.
- raw: ./raw/2026-08-25_rag_survey_arxiv.md
- quote_for_axis: "This comprehensive review paper offers a detailed examination of the progression of RAG paradigms, encompassing the Naive RAG, the Advanced RAG, and the Modular RAG."

## [14] MemGPT — Packer et al. 2023/2024
- URL: https://arxiv.org/abs/2310.08560
- source_type: paper
- recency: 2023-10 (v1), 2024-02 (v2)
- license: CC BY 4.0
- axis: 07 (and 04)
- one_line: OS 계층 메모리에서 착안 — main context (in-context, RAM) + archival/recall (out-of-context, disk); LLM이 tool call로 page in/out하고 interrupts로 control flow 관리.
- raw: ./raw/2026-08-25_memgpt_arxiv.md
- quote_for_axis: "We propose virtual context management, a technique drawing inspiration from hierarchical memory systems in traditional operating systems that provide the appearance of large memory resources through data movement between fast and slow memory."

## [15] Zep (vendor homepage)
- URL: https://www.getzep.com/
- source_type: vendor-docs
- recency: 2026
- license: © Zep Software, Inc.
- axis: 07
- one_line: Context Lake 위에서 작동하는 agent memory 인프라 — temporal knowledge graph로 사실의 validity window를 추적, sub-200ms p95 retrieval, LoCoMo 94.7% / LongMemEval 90.2%.
- raw: ./raw/2026-08-25_zep_homepage.md
- quote_for_axis: "Retrieval stays under 200 milliseconds, regardless of graph size or count."

## [16] getzep/zep (OSS examples/integrations repo, 4.9k stars)
- URL: https://github.com/getzep/zep
- source_type: oss-repo
- recency: 2025-2026
- license: Apache-2.0
- axis: 07
- one_line: Zep Cloud SDK + integrations 모음 — Google ADK, Microsoft Agent Framework, AutoGen, AG2, CrewAI, LangGraph, LiveKit, Pydantic AI, Strands Agents 등 다중 framework용 memory layer 통합.
- raw: ./raw/repo_getzep_zep_index.md
- quote_for_axis: "This repository is not Zep's product or service. It contains example code, framework integrations, and tools for building agent memory with Zep Cloud."

## [17] getzep/graphiti (OSS temporal KG engine, 30.3k stars)
- URL: https://github.com/getzep/graphiti
- source_type: oss-repo
- recency: 2025-2026
- license: Apache-2.0
- axis: 07
- one_line: Zep를 구동하는 open-source temporal knowledge graph 엔진 — entity / fact(시간 유효 기간) / episode(원본) / custom ontology 4구성 요소; hybrid retrieval + bi-temporal 추적 + automatic fact invalidation.
- raw: ./raw/repo_getzep_graphiti_index.md
- quote_for_axis: "Graphiti continuously integrates user interactions, structured and unstructured enterprise data, and external information into a coherent, queryable graph."

## [18] Zep paper — Rasmussen et al. 2025
- URL: https://arxiv.org/abs/2501.13956
- source_type: paper
- recency: 2025-01-20
- license: CC BY-NC-SA 4.0
- axis: 07
- one_line: Graphiti 엔진의 academic 공개 — DMR 94.8% (MemGPT 93.4% 대비), LongMemEval에서 +18.5% accuracy & -90% latency.
- raw: ./raw/2026-08-25_zep_paper_arxiv.md
- quote_for_axis: "Zep addresses this fundamental limitation through its core component Graphiti — a temporally-aware knowledge graph engine that dynamically synthesizes both unstructured conversational data and structured business data while maintaining historical relationships."

## [19] topoteretes/cognee (OSS memory platform, 30.3k stars)
- URL: https://github.com/topoteretes/cognee
- source_type: oss-repo
- recency: 2025-2026
- license: Apache-2.0
- axis: 07
- one_line: vector + graph + cognitive ontology 기반 OSS AI memory platform — `remember / recall / forget / improve` 4 operation API; BEAM 100K에서 0.79, 10M에서 0.67로 SOTA 갱신.
- raw: ./raw/repo_topoteretes_cognee_index.md
- quote_for_axis: "Cognee is an open-source AI memory platform for AI Agents. Ingest data in any format, and Cognee continuously builds a self-hosted knowledge graph that gives your agents persistent long-term memory across sessions."

## [20] Cognee paper — Markovic et al. 2025
- URL: https://arxiv.org/abs/2505.24478
- source_type: paper
- recency: 2025-05-30
- license: CC BY-NC-ND 4.0
- axis: 07
- one_line: KG↔LLM 인터페이스의 hyperparameter 최적화 — chunking/graph/retrieval/prompting 각각의 튜닝이 HotPotQA/TwoWikiMultiHop/MuSiQue에서 일관되지만 균일하지 않은 개선을 만듦.
- raw: ./raw/2026-08-25_cognee_paper_arxiv.md
- quote_for_axis: "We study this problem in the context of Cognee, a modular framework for end-to-end KG construction and retrieval."

## [21] Anthropic — Collaborate with Claude on Projects
- URL: https://www.anthropic.com/news/projects
- source_type: blog (vendor)
- recency: 2024-06-25
- license: © Anthropic
- axis: 07
- one_line: Claude.ai Projects — 각 프로젝트당 200K 컨텍스트 윈도우에 문서/지식 베이스 + 커스텀 인스트럭션을 더해 cold-start를 해소하는 vendor 차원의 memory slot.
- raw: ./raw/2026-08-25_anthropic_projects_blog.md
- quote_for_axis: "Each project includes a 200K context window, the equivalent of a 500-page book, so users can add all of the relevant documents, code, and insights to enhance Claude's effectiveness."

## [22] Anthropic — Bringing memory to Claude
- URL: https://claude.com/blog/memory
- source_type: blog (vendor)
- recency: 2025-09-11 (Pro/Max rollout 2025-10-23)
- license: © Anthropic
- axis: 07
- one_line: Claude app memory feature — project-scoped memory (각 프로젝트 별도 memory), summary 통합 UI, Incognito chat 옵션; Team/Enterprise에 우선 출시 후 Pro/Max까지 확장.
- raw: ./raw/2026-08-25_anthropic_memory_blog.md
- quote_for_axis: "Claude uses a memory summary to capture all its memories in one place for you to view and edit. ... Claude creates a separate memory for each project."

## [23] Anthropic — Managing context on the Claude Developer Platform
- URL: https://claude.com/blog/context-management
- source_type: blog (vendor)
- recency: 2025-09-29
- license: © Anthropic
- axis: 07 (and 04)
- one_line: Sonnet 4.5의 memory tool(파일 기반 외부 저장) + context editing(stale tool result 자동 정리) — 100-turn 웹서치에서 토큰 84%↓, agentic search eval에서 context editing +29% / memory tool +39%.
- raw: ./raw/2026-08-25_anthropic_context_management_blog.md
- quote_for_axis: "The memory tool enables Claude to store and consult information outside the context window through a file-based system. ... Combining the memory tool with context editing improved performance by 39% over baseline."

## [24] Anthropic — Memory tool reference docs
- URL: https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool
- source_type: vendor-docs
- recency: 2025-08-18 schema, current 2026
- license: © Anthropic
- axis: 07
- one_line: Anthropic SDK의 memory tool 사양 — client-side, `view / create / str_replace / insert / delete / rename` 6 command, `/memories` prefix에 한정, path traversal 차단 필요; 시스템 프롬프트에 memory protocol 자동 inject.
- raw: ./raw/2026-08-25_anthropic_memory_tool_docs.md
- quote_for_axis: "Memory supports just-in-time context retrieval. Rather than loading all relevant information up front, an agent records what it learns in memory files and reads them back on demand."

## [25] OpenAI — Memory and new controls for ChatGPT
- URL: https://openai.com/index/memory-and-new-controls-for-chatgpt/
- source_type: blog (vendor)
- recency: 2024-02-13 (v1); 2024-09-05, 2025-04-10, 2025-06-03 updates
- license: © OpenAI
- axis: 07
- one_line: ChatGPT memory feature — "saved memories"(explicit) + "chat history"(implicit) 두 트랙; deletion is decoupled from chat deletion; Temporary Chat으로 memory 미사용 세션; GPTs 별도 memory.
- raw: ./raw/2026-08-25_openai_chatgpt_memory_blog.md
- quote_for_axis: "ChatGPT's memories evolve with your interactions and aren't linked to specific conversations. Deleting a chat doesn't erase its memories; you must delete the memory itself."

## [26] microsoft/semantic-kernel (OSS repo, 28.5k stars)
- URL: https://github.com/microsoft/semantic-kernel
- source_type: oss-repo
- recency: 2025-2026 (now succeeded by Microsoft Agent Framework 1.0)
- license: MIT
- axis: 07
- one_line: Semantic Kernel은 Microsoft Agent Framework 1.0으로 계승 — multi-agent orchestration + memory abstractions를 Azure AI Search / Elasticsearch / Chroma 등의 벡터 DB에 연결.
- raw: ./raw/repo_microsoft_semantic-kernel_index.md
- quote_for_axis: "Build modular AI agents with access to tools/plugins, memory, and planning capabilities."

## [27] LangChain overview (vendor docs)
- URL: https://docs.langchain.com/oss/python/langchain/overview
- source_type: vendor-docs
- recency: 2026
- license: © LangChain
- axis: 07
- one_line: LangChain v1이 `create_agent`로 agent harness를 재정의 — Deep Agents가 automatic context compression + virtual filesystem + subagent-spawning을 포함한 "batteries-included" 옵션.
- raw: ./raw/2026-08-25_langchain_overview_docs.md
- quote_for_axis: "Start with Deep Agents for a 'batteries-included' agent with features like automatic context compression, a virtual filesystem, and subagent-spawning."

## [28] LangGraph — Memory overview (vendor docs)
- URL: https://docs.langchain.com/oss/python/langgraph/memory
- source_type: vendor-docs
- recency: 2026
- license: © LangChain
- axis: 07
- one_line: LangGraph의 메모리 분류 — short-term (thread-scoped checkpoint) + long-term (cross-thread JSON in Store); semantic / episodic / procedural 3분류 (CoALA 계보); in-the-hot-path vs background-memory write.
- raw: ./raw/2026-08-25_langgraph_memory_docs.md
- quote_for_axis: "Memory supports just-in-time context retrieval ... via three types: Semantic (facts), Episodic (experiences), Procedural (instructions)."

## [29] langchain-ai/langgraph (OSS repo, 40.4k stars)
- URL: https://github.com/langchain-ai/langgraph
- source_type: oss-repo
- recency: 2026
- license: MIT
- axis: 07
- one_line: LangGraph OSS — durable execution + human-in-the-loop + short-term/long-term memory + LangSmith 디버깅; Pregel/Apache Beam/NetworkX에서 영감.
- raw: ./raw/repo_langchain-ai_langgraph_index.md
- quote_for_axis: "Comprehensive memory — Create truly stateful agents with both short-term working memory for ongoing reasoning and long-term persistent memory across sessions."

## [30] CoALA paper — Sumers et al. 2023/2024 (TMLR)
- URL: https://arxiv.org/abs/2309.02427
- source_type: paper
- recency: 2023-09 (v1), 2024-03 (v3 TMLR camera ready)
- license: CC BY 4.0
- axis: 07
- one_line: Cognitive science에서 차용한 modular memory components + structured action space + generalized decision-making — declarative / episodic / procedural 메모리 분류로 LLM agent를 정리.
- raw: ./raw/2026-08-25_coala_paper_arxiv.md
- quote_for_axis: "CoALA describes a language agent with modular memory components, a structured action space to interact with internal memory and external environments, and a generalized decision-making process to choose actions."

## [31] Anthropic — Introducing Contextual Retrieval
- URL: https://www.anthropic.com/news/contextual-retrieval
- source_type: blog (vendor)
- recency: 2024-09-19
- license: © Anthropic
- axis: 07 (and 08)
- one_line: chunk 앞에 50-100 토큰의 chunk-specific context를 prepend해 retrieval 실패율 -49%, reranker 결합 시 -67%; contextualizer 모델로 Claude 3 Haiku 사용.
- raw: ./raw/2026-08-25_anthropic_contextual_retrieval.md
- quote_for_axis: "Contextual Retrieval ... can reduce the number of failed retrievals by 49% and, when combined with reranking, by 67%."

---

## 비고

- 총 **31개 entry**. (요구 최소 15개 충족.)
- 2024-2026 범위: RAG(2020) / MemGPT(2023) / Generative Agents(2023) / CoALA(2023)은 foundational이지만 후속 시스템(Mem0/Zep/Letta/Anthropic memory tool/Cognee/LangGraph)의 토대이므로 축의 lineage를 보여주기 위해 포함.
- 미확보 항목: LlamaIndex memory first-party doc (404), Microsoft Semantic Kernel first-party memory concept page (404), Help OpenAI ChatGPT memory FAQ 페이지 (404), chatgpt.com 직접 fetch (403). 모두 "unverified"로 notes.md에 명시.
- 08-retrieval-and-reranking(별도 축)에서도 CRAG/Self-RAG/RAG survey/Contextual Retrieval은 다시 인용될 수 있음 (cross_axis_links 참조).