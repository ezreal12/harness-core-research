# SEARCH_KEYWORDS

각 축의 1차 스카우트 결과다. 서브에이전트는 자기 축의 "필수 소스"는 반드시 조사하고, "추가 검색어"는 결과에 따라 15개 이상을 채운다.

> 표기: `[확인 필요]`는 학습 시점 정보이므로 서브에이전트가 직접 URL을 검증해야 함.

---

## 축 01 — harness-implementations

### 범위
- 오픈소스 코딩 에이전트 하네스가 모델 입력에 어떤 조각을 어떤 순서로 합치는지
- 비공개 제품(Devin, Manus)은 공개 글·사용자 후기·아키텍처 글만

### 필수 조사 대상 (최소 13개 OSS/제품)
1. Claude Code — anthropics/claude-code
2. OpenHands — All-Hands-AI/OpenHands
3. Cline — cline/cline
4. Aider — Aider-AI/aider
5. Hermes — NousResearch/Hermes (NousResearch의 Hermes-agent 변형 포함)
6. Pi / opencode — sst/opencode [확인 필요: 메인 에이전트 자신이 opencode이므로 비교 대상으로 가치 있음]
7. Open Interpreter — OpenInterpreter/open-interpreter
8. Goose (Block) — block/goose [확인 필요]
9. Continue.dev — continuedev/continue [확인 필요]
10. TabbyML — TabbyML/tabby [확인 필요]
11. SWE-agent — Princeton-NLP/SWE-agent
12. AutoCodeRover — AutoCodeRover/AutoCodeRover [확인 필요]
13. MetaGPT — geekan/MetaGPT
14. ChatDev — OpenBMB/ChatDev
15. Roo Code — RooCodeInc/Roo-Code [확인 필요]
16. Devin / Manus / Cursor / Windsurf / Trae — 비공개 제품, 공개 글·아키텍처 포스트·사용자 후기 위주

### 필수 답변 질문
- 시스템 프롬프트는 어디 정의되고 어디에 위치하는가
- 도구 명세는 메시지 흐름의 어느 슬롯에 들어가는가 (system? user? 첫 assistant 직전?)
- 도구 결과(tool result)는 user 메시지로 합쳐지는가, 별도 role로 분리되는가
- 파일/검색 결과는 어떻게 잘려서 어디에 들어가는가
- 서브에이전트 결과는 parent 세션에 어떤 role로 어떤 순서로 합쳐지는가
- 캐시·압축이 적용되는 경계는 어디인가

### 추가 검색어
- "claude code system prompt architecture"
- "openhands prompt manager"
- "cline context window management"
- "aider repo map prompt"
- "opencode prompt composition"
- "open interpreter message history"
- "goose block agent architecture"
- "agent harness comparison 2025"
- "continue.dev architecture"
- "tabby agent prompt"
- "swe-agent context"
- "autocoderover repo"
- "metagpt role prompt"
- "chatdev architecture"
- "roo code vs cline"
- "cursor context composition"
- "windsurf cascade architecture"
- "manus architecture post"
- "devin architecture cognition"

### 알려진 공백 (서브에이전트가 채울 것)
- Devin/Manus 내부 아키텍처 (공개 글 위주)
- 비공개 영역 (코드는 보이지 않으므로 사용자 후기로 추정만)

### 교차축 링크
- 02 (프롬프트 합성 원칙), 05 (캐시 prefix), 06 (도구/서브에이전트), 07 (메모리)

---

## 축 02 — context-engineering

### 범위
- "어떤 근거로 컨텍스트를 포함/배제/요약하는가"에 대한 학술·블로그·벤더 글

### 필수 조사 대상
1. Anthropic Engineering — context engineering 시리즈 (Effective context engineering for AI agents) [확인 필요]
2. Anthropic Engineering — Long context prompting tips [확인 필요]
3. Drew Breunig — "How Long Contexts Fail" 시리즈 [확인 필요]
4. LangChain — Context Engineering blog
5. LlamaIndex — context management blog
6. "Lost in the Middle" 논문 (Liu et al.)
7. "Bamboo" / "Needle in a Haystack" 류
8. "Context Rot" 류 최근 연구 [확인 필요]
9. OpenAI cookbook — context management
10. Google Gemini — long context best practices

### 필수 답변 질문
- 컨텍스트에 포함/배제할 때의 일반 가이드라인은 무엇인가
- 토큰/지연/품질 트레이드오프를 어떻게 다루는가
- "적정 컨텍스트 크기"에 대한 경험칙이 있는가
- attention sink, lost-in-the-middle 류 현상을 어떻게 다루는가

### 추가 검색어
- "context engineering blog 2025"
- "long context LLM best practices"
- "context window LLM 2025"
- "attention sink llm"
- "lost in the middle"
- "context rot LLM"
- "prompt caching prefix boundary"

### 알려진 공백
- 표준화된 lineage / counterfactual 비교는 적을 가능성 높음 (이 프로젝트의 차별점)

### 교차축 링크
- 01, 04, 05, 07

---

## 축 03 — observability

### 범위
- LLM/에이전트 호출을 추적·시각화·재생하는 도구와 표준

### 필수 조사 대상
1. OpenLLMetry — Traceloop/openllmetry
2. Langfuse — langfuse/langfuse
3. Arize Phoenix — Arize-ai/phoenix
4. OpenInference — Arize-ai/openinference
5. Helicone — Helicone/helicone
6. Maxim AI
7. LangSmith (vendor)
8. OpenTelemetry GenAI semantic conventions [확인 필요]
9. PromptLayer
10. Lunary

### 필수 답변 질문
- 각 도구가 캡처하는 단위는 무엇인가 (prompt/completion/turn/session)
- 컨텍스트를 어떤 필드로 노출하는가 (system / messages / tools / tool_results 분리 정도)
- 에이전트 트리(서브에이전트)를 어떻게 모델링하는가
- replay는 가능한가, 어떤 단위로 가능한가
- line-by-line lineage가 가능한가

### 추가 검색어
- "LLM observability 2025"
- "agent tracing OpenTelemetry"
- "opentelemetry gen ai semantic conventions"
- "prompt lineage"
- "agent telemetry comparison"
- "LLM span attributes"

### 알려진 공백
- counterfactual replay를 표준화한 OSS는 적을 가능성

### 교차축 링크
- 01, 02, 04, 06

---

## 축 04 — compaction

### 범위
- 컨텍스트를 줄이는 알고리즘 (요약, 필터, 압축)

### 필수 조사 대상
1. MemGPT / Letta — letta-ai/letta (구 MemGPT)
2. LLMLingua — microsoft/LLMLingua
3. LongLLMLingua [확인 필요]
4. RECOMP (extractive/abstractive compression)
5. ADAS (Automated Design of Agentic Systems) — 압축 자체는 아니지만 관련 [확인 필요]
6. Anthropic compaction [확인 필요 — Haiku로 summarize 류]
7. OpenAI auto-compaction
8. Gemini long context summarization
9. "Generative Agents" — 메모리 스트림 요약 (Park et al.)
10. Voyage AI / Cohere 임베딩 기반 retrieval 압축 [확인 필요]

### 필수 답변 질문
- 어떤 단위로 압축하는가 (전체 / 슬라이딩 윈도우 / 토큰 수준)
- 원본 대비 정보 손실 측정은 어떻게 하는가
- 압축 트리거는 무엇인가 (토큰 한도 / 시간 / 명시)
- "요약"을 누가 수행하는가 (외부 모델? 메인 모델?)

### 추가 검색어
- "context compression LLM 2025"
- "prompt compression microsoft"
- "compaction agent memory"
- "sliding window summarization agent"
- "memgpt virtual context"

### 교차축 링크
- 02, 07

---

## 축 05 — prompt-caching

### 범위
- 프롬프트 캐싱 메커니즘 (prefix cache, KV cache reuse)

### 필수 조사 대상
1. Anthropic — Prompt Caching 공식 docs
2. OpenAI — Prompt Caching / Automatic caching [확인 필요]
3. Google Gemini — Context caching
4. vLLM — prefix caching
5. SGLang — RadixAttention [확인 필요]
6. llama.cpp — cache [확인 필요]
7. NVIDIA TensorRT-LLM — KV cache reuse
8. AWS Bedrock — prompt caching
9. Azure OpenAI — prompt caching
10. Mistral — caching [확인 필요]

### 필수 답변 질문
- 캐시 키는 어떻게 결정되는가 (prefix? semantic? 자동?)
- prefix 경계는 누가 어떻게 설계하는가 (사용자? 라이브러리?)
- invalidation 규칙은 무엇인가
- 캐시 적중률/지연/비용의 벤치마크 자료가 있는가
- 하네스가 prefix를 어떻게 안정화하는가

### 추가 검색어
- "prompt caching 2025"
- "prefix caching vllm"
- "radix attention sglang"
- "claude prompt caching how it works"
- "openai automatic caching docs"
- "kv cache reuse inference"

### 교차축 링크
- 01, 02

---

## 축 06 — tool-and-subagent-loops

### 범위
- 도구 명세·결과·서브에이전트 결과가 메시지 흐름 어디에 끼어드는지

### 필수 조사 대상
1. ReAct paper — Yao et al. 2022
2. ReWOO paper
3. Toolformer paper — Schick et al.
4. Gorilla — Patil et al.
5. OpenAI Function Calling docs
6. Anthropic tool use docs
7. LangGraph — langchain-ai/langgraph
8. AutoGen — microsoft/autogen
9. CrewAI — crewAIInc/crewAI
10. Smolagents — huggingface/smolagents [확인 필요]
11. DSPy [확인 필요]
12. Anthropic "Building effective agents" [확인 필요]
13. "Orchestrating subagents" 류 Anthropic/Cognition 글

### 필수 답변 질문
- tool spec은 system prompt에 들어가는가, 별도 메타 영역에 들어가는가
- tool result는 어떤 role/위치로 들어가는가
- 다중 tool call이 한 turn에 일어나면 순서가 보존되는가
- 서브에이전트 결과를 부모 컨텍스트로 다시 합성할 때 어떤 변환을 거치는가

### 추가 검색어
- "tool calling prompt position"
- "sub-agent orchestration 2025"
- "toolformer architecture"
- "react agent paper"
- "langgraph multi-agent"

### 교차축 링크
- 01, 03, 07

---

## 축 07 — memory-architectures

### 범위
- 단기/장기/외부 메모리를 모델 입력에 합치는 방식

### 필수 조사 대상
1. Letta memory docs — letta.com/docs
2. Mem0 — mem0ai/mem0
3. Generative Agents — Park et al. 2023
4. RAG (Lewis et al.) 및 후속
5. Self-RAG, CRAG [확인 필요]
6. Anthropic Memory (Claude projects) [확인 필요]
7. ChatGPT memory feature (public posts)
8. Zep — getzep/zep [확인 필요]
9. LangChain memory modules (deprecated vs new)
10. LlamaIndex memory [확인 필요]
11. Cognee — topoteretes/cognee [확인 필요]
12. Microsoft Semantic Kernel memory — microsoft/semantic-kernel

### 필수 답변 질문
- 메모리는 어디에 저장되고 어디에서 합쳐지는가
- 단기 메모리(스크래치패드)와 장기 메모리는 어떻게 구분되는가
- retrieval 결과는 어떤 형식으로 어디에 끼워지는가
- 메모리 쓰기는 누가 언제 트리거하는가

### 추가 검색어
- "LLM long-term memory architecture 2025"
- "agent memory systems"
- "mem0 architecture"
- "letta memory model"
- "rag agent 2025"

### 교차축 링크
- 01, 02, 04, 06

---

## 축 08 — retrieval-and-reranking

### 범위
- 컨텍스트에 들어가는 검색·리랭킹 결과가 어떤 후보 선정·형식·순서·위치로 들어가는가

### 필수 조사 대상
1. RAG — Lewis et al. 2020 및 후속
2. Self-RAG — Akari et al. (Asai) [확인 필요]
3. CRAG — Yan et al. [확인 필요]
4. FLARE — Jiang et al. [확인 필요]
5. ColBERT / ColBERTv2 — stanford-futuredata/ColBERT [확인 필요]
6. Hybrid search (BM25 + dense)
7. Cohere Rerank
8. Voyage AI rerank
9. Pinecone, Weaviate, Qdrant, Milvus (retrieval 시스템)
10. LangChain retrievers
11. LlamaIndex retrievers
12. Agentic RAG 패턴

### 필수 답변 질문
- top-k 후보가 컨텍스트에 어떤 순서로 들어가는가 (점수순? 다양성? 시간순?)
- retrieval 결과 본문이 그대로 들어가는가, 압축/요약되는가
- 메타데이터(출처, 점수, 위치)는 어떻게 표현되는가
- 리랭킹은 어디서 일어나고 그 결과는 컨텍스트의 어디에 들어가는가

### 추가 검색어
- "RAG 2025 best practices"
- "hybrid search reranking LLM"
- "vector retrieval context window"
- "agentic RAG 2025"
- "contextual retrieval anthropic"
- "reranker LLM"

### 교차축 링크
- 02, 03, 07

---

## 축 09 — cost-latency-optimization

### 범위
- 토큰 비용·지연·캐시 효과의 측정과 최적화

### 필수 조사 대상
1. OpenAI pricing 공식 docs
2. Anthropic pricing 공식 docs
3. Google Gemini pricing
4. Mistral pricing
5. vLLM throughput benchmarks
6. SGLang throughput benchmarks
7. Speculative decoding papers (Leviathan et al. 등)
8. "에이전트 비용 분석" 류 (LangChain, Anthropic, Cognition 블로그)
9. Token counting 라이브러리 (tiktoken 등)
10. Batch API 비교
11. Streaming response 영향

### 필수 답변 질문
- 토큰 비용을 어떻게 측정·표준화하는가
- 캐시 적중률과 비용 절감의 관계 벤치마크가 있는가
- 에이전트 1 task당 평균 비용 추산 사례가 있는가
- speculative decoding·batching·streaming이 토큰 비용·지연시간에 미치는 영향

### 추가 검색어
- "LLM token cost optimization 2025"
- "inference latency benchmark"
- "agent cost analysis"
- "speculative decoding 2025"
- "vllm throughput benchmark"
- "tiktoken cl100k_base"

### 교차축 링크
- 05, 06, 10

---

## 축 10 — evaluation-benchmarks

### 범위
- 에이전트와 컨텍스트 품질을 어떻게 측정·비교하는가

### 필수 조사 대상
1. SWE-bench — SWE-bench/SWE-bench
2. AgentBench — THUDM/AgentBench [확인 필요]
3. LongBench — THUDM/LongBench [확인 필요]
4. Needle-in-a-Haystack (NIAH) 류
5. RULER — Hsieh et al. [확인 필요]
6. ToolBench — ToolBench/ToolBench [확인 필요]
7. HumanEval for agents 류
8. MT-Bench / MT-Bench-X
9. AlpacaEval
10. Agent-as-judge (Zheng et al.) [확인 필요]
11. LangSmith Evaluation
12. Anthropic prompt evaluation 가이드
13. OpenAI Evals

### 필수 답변 질문
- 각 벤치마크의 측정 단위(task/turn/메시지/토큰)
- 자동화 평가 vs 인간 평가의 비율
- "컨텍스트 품질"을 평가하는 벤치마크가 있는가 (vs 답변 품질)
- agent-as-judge의 신뢰도 평가

### 추가 검색어
- "LLM evaluation benchmark 2025"
- "agent evaluation framework"
- "context quality measurement"
- "long context benchmark"
- "needle in a haystack 2025"
- "ruler benchmark long context"

### 교차축 링크
- 02, 04, 08

---

## 축 11 — skill-plugin-mcp

### 범위
- MCP·Skills·플러그인이 도구 명세의 합성과 호출을 어떻게 표준화하는가

### 필수 조사 대상
1. Model Context Protocol (MCP) — anthropics/mcp 또는 modelcontextprotocol/...
2. Anthropic Skills — "Introducing Skills" 블로그 [확인 필요]
3. OpenAI GPTs / Actions
4. ChatGPT plugins (legacy)
5. Claude tool use docs
6. OpenAI function calling docs
7. LangChain tools
8. LlamaIndex tools
9. Cursor MCP 통합 (사용자 후기)
10. Cline MCP 통합 (사용자 후기)

### 필수 답변 질문
- MCP는 도구 명세를 어떻게 직렬화하고 위치시키는가
- 도구 결과의 직렬화 포맷(JSON / 텍스트 / 마크다운)
- 멀티 MCP 서버의 컨텍스트 합성 방식
- Skills가 시스템 프롬프트에 어떻게 끼워지는가

### 추가 검색어
- "Model Context Protocol architecture"
- "MCP server 2025"
- "Anthropic Skills blog"
- "OpenAI GPTs actions"
- "mcp cline cursor"
- "skill injection prompt"

### 교차축 링크
- 01, 06

---

## 축 12 — session-state-management

### 범위
- 장기 세션·분기·재개 시 컨텍스트가 어떻게 재구성되는가

### 필수 조사 대상
1. ChatGPT memory feature (public posts/blog)
2. Claude projects (Anthropic 공식)
3. LangChain conversation memory (현재 상태)
4. Generative Agents memory stream (Park et al. 2023)
5. Branching conversations — OpenAI, Anthropic (공개 기능)
6. Session replay tooling
7. "Resumable agent" 패턴
8. Anthropic "Long-running agent" 관련 글 [확인 필요]
9. OpenAI "memory and state" 관련 글 [확인 필요]

### 필수 답변 질문
- 세션이 길어질 때 컨텍스트가 어떻게 재구성되는가 (요약? 슬라이딩? 메모리 참조?)
- 요약/삭제 트리거는 무엇인가
- 분기/재개 시 일관성을 어떻게 유지하는가
- "재개 가능한 세션"은 어떤 메타데이터를 남기는가

### 추가 검색어
- "long-running agent session"
- "conversation memory 2025"
- "session replay LLM"
- "branching chat anthropic"
- "claude projects memory"
- "chatgpt memory architecture"

### 교차축 링크
- 01, 04, 07

---

## 공통 지시

- `sst/opencode` (메인 에이전트 자신의 프로젝트)는 비교 대상으로 가치가 있으니 축01에서 빠지지 않게.
- 모든 검색은 2024~2026 자료 위주. 2023 이전 자료는 토대/원형으로만.
- 1차 스카우트에서 누락된 OSS/논문이 발견되면 동일 축에서 +5까지 자유 추가.
- cross-axis 발견(예: 축01에서 본 자료가 축05와도 강하게 연결) 발견 시 `notes.md` 끝에 `cross_axis_links` 섹션으로 기록.