# RESEARCH_AXES

README의 "이미 성숙한 기능 vs 미해결 공백"에서 7개의 관점을 도출했다. 각 서브에이전트는 자기 축 한 개만 담당한다.

## 책임 매트릭스

| 축 | 슬러그 | 핵심 질문 | 우선 타깃 (1차 스카우트 기준) |
|---|---|---|---|
| 01 | harness-implementations | 공개된 하네스들은 컨텍스트를 어떤 순서/형식으로 합성하는가 | Claude Code, OpenHands, Cline, Aider, Hermes, Pi/opencode, Open Interpreter, Goose, Continue.dev, TabbyML, SWE-agent, AutoCodeRover, MetaGPT, ChatDev, Roo Code, Devin/Manus/Cursor/Windsurf/Trae 공개 글 |
| 02 | context-engineering | 컨텍스트를 어떤 근거로 포함/배제/요약하는가 | Anthropic "Effective context engineering" 시리즈, 관련 학술·블로그 |
| 03 | observability | 컨텍스트 흐름을 어떻게 캡처·시각화·재생하는가 | OpenLLMetry, Langfuse, Arize Phoenix, Helicone, OpenInference |
| 04 | compaction | 어떤 알고리즘으로 컨텍스트를 줄이는가 | MemGPT/Letta, LLMLingua/LongLLMLingua, RECOMP, ADAS |
| 05 | prompt-caching | 캐시 키·prefix 경계를 누가 어떻게 설계하는가 | Anthropic caching docs, OpenAI automatic caching, Gemini caching, vLLM/SGLang 캐시, llama.cpp, Mistral, AWS Bedrock, Azure OpenAI |
| 06 | tool-and-subagent-loops | tool spec/result와 서브에이전트 결과를 어디에 끼워 넣는가 | ReAct, ReWOO, Toolformer, OpenAI Function Calling, Anthropic tool use, multi-agent 오케스트레이션 프레임워크 |
| 07 | memory-architectures | 단기/장기/외부 메모리를 어떻게 입력 흐름에 합치는가 | Letta 메모리 모델, Mem0, retrieval-augmented memory, Anthropic memory, Cognee, Zep, Microsoft Semantic Kernel memory |
| 08 | retrieval-and-reranking | 검색·리랭킹 결과가 어떤 형식·순서·위치로 컨텍스트에 들어가는가 | RAG, Self-RAG, CRAG, FLARE, ColBERT, hybrid search, Cohere Rerank, Voyage AI |
| 09 | cost-latency-optimization | 토큰 비용·지연·캐시 효과를 어떻게 측정·최적화하는가 | OpenAI/Anthropic/Gemini 가격 정책, vLLM/SGLang throughput, speculative decoding, "에이전트 비용" 분석 |
| 10 | evaluation-benchmarks | 에이전트와 컨텍스트 품질을 어떻게 측정·비교하는가 | SWE-bench, AgentBench, LongBench, Needle-in-a-Haystack, ToolBench, MT-Bench, AlpacaEval, agent-as-judge |
| 11 | skill-plugin-mcp | MCP·Skills·플러그인이 도구 명세 합성을 어떻게 표준화하는가 | Model Context Protocol, Anthropic Skills, OpenAI GPTs/actions, ChatGPT plugins (legacy) |
| 12 | session-state-management | 장기 세션·분기·재개 시 컨텍스트가 어떻게 재구성되는가 | ChatGPT memory, Claude projects, LangChain memory, Generative Agents memory stream, branching conversations |

## 출력 계약

각 서브에이전트는 자기 폴더에서:

1. `sources.md` — 최소 15개 entry (백업 규약 준수)
2. `notes.md` — 다음을 반드시 포함
   - 핵심 발견 3개 (한 단락 이내)
   - 비교 가능한 사실 vs 모호한 주장 구분
   - "이 프로젝트가 본 축에서 가져갈 수 있는 측정 대상" 후보
3. `raw/` — 본문 .md 스냅샷
4. `INDEX.md` 갱신 (자기 축 부분만)
5. 마지막 메시지에 인용 자료 수, 가장 유용한 3개, 발견 못한 공백

## 동적 조정

15개는 시작 가이드. 1차 스카우트와 통합 단계에서 공백이 보이면 같은 축에 한해 +5까지 늘릴 수 있다. 단, 축을 추가하거나 빼려면 사용자 사인오프를 다시 받는다.