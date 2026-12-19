# LLM 에이전트 하네스 데이터·프롬프트·컨텍스트 흐름 최적화 경쟁 지형

- 확인일: **2026-08-23 (Asia/Seoul)**
- 조사 범위: 프롬프트 캐싱, 컨텍스트 선택·압축·편집, 도구 스키마 점진 공개, 장·단기 메모리, 모델/공급자 라우팅, observability·tracing·evals, 토큰·비용 최적화, 인접한 추론 서버 KV-cache 기술
- 우선 출처: 논문 원문/학회, 공식 문서, 공식 GitHub. 업체가 공개한 성능·도입 수치는 독립 검증값이 아니라 **업체 주장**으로 취급한다.
- 이 문서의 성숙도 평가는 공개 근거를 바탕으로 한 연구팀의 판단이며, 시장 매출이나 비공개 고객 수를 추정하지 않는다.

## 1. 결론

이 연구 영역은 이미 존재하며 상당 부분은 제품화되었다. 다만 전체가 해결된 것은 아니다.

1. **프롬프트 캐싱, 공급자 라우팅, 일반 LLM 추적은 성숙한 시장**이다. OpenAI·Anthropic·Google·AWS가 캐싱을 API 기능으로 제공하고, OpenRouter·LiteLLM이 공급자 라우팅을, LangSmith·Braintrust·Langfuse·Phoenix가 추적/평가를 제공한다. 이 기능을 그대로 다시 만드는 것은 차별화가 약하다. [OpenAI prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching), [Anthropic prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching), [Gemini context caching](https://ai.google.dev/gemini-api/docs/caching), [Amazon Bedrock prompt caching](https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html), [OpenRouter provider routing](https://openrouter.ai/docs/guides/routing/provider-selection), [LiteLLM Router](https://docs.litellm.ai/docs/routing), [LangSmith Observability](https://docs.langchain.com/langsmith/observability), [Braintrust](https://www.braintrust.dev/docs), [Langfuse](https://langfuse.com/docs), [Phoenix](https://github.com/Arize-ai/phoenix)
2. **컨텍스트 압축·기억·도구 점진 공개는 연구와 구현이 빠르게 상용 기능으로 합쳐지는 중**이다. LLMLingua, ACON, MemGPT/Letta 같은 연구·OSS가 있고, OpenAI/Anthropic은 compaction과 tool search를 API에 넣었다. 따라서 “압축 기능 하나”가 아니라, 업무별로 품질 손실을 검증하며 어떤 기법을 언제 적용할지 결정하는 제어기가 필요하다. [LLMLingua](https://arxiv.org/abs/2310.05736), [ACON](https://www.microsoft.com/en-us/research/publication/acon-optimizing-context-compression-for-long-horizon-llm-agents/), [MemGPT](https://arxiv.org/abs/2310.08560), [OpenAI compaction](https://developers.openai.com/api/docs/guides/compaction), [Anthropic context management](https://platform.claude.com/docs/en/agents-and-tools/tool-use/manage-tool-context)
3. **가장 큰 미충족 영역은 하네스 공통의 ‘컨텍스트 의사결정 관측·재현·최적화’ 계층**이다. 기존 관측 도구는 호출, 토큰, 비용, 지연, 출력 평가를 잘 기록하지만, “왜 이 컨텍스트 조각을 넣었는가”, “어떤 정보가 캐시를 깨뜨렸는가”, “이 조각을 빼도 업무 성공률이 유지되는가”, “압축으로 어떤 사실·권한·출처가 소실됐는가”를 공통 규격으로 설명하고 반사실 재생하는 표준은 아직 확립되지 않았다. OpenTelemetry GenAI 규격조차 2026년 현재 별도 저장소로 이동 중이고 저장소의 Schema URL이 TODO인 상태다. [OpenTelemetry GenAI semantic conventions repository](https://github.com/open-telemetry/semantic-conventions-genai)
4. **Pi와 Hermes는 좋은 양극단 실험대**다. Pi는 단순한 `transformContext → convertToLlm → provider` 경로와 확장 지점을 제공하고, Hermes는 캐시 계층화·턴별 컨텍스트 선택·점진적 도구 공개를 이미 구현한다. 연구조직은 두 프로젝트를 포크해 기능을 복제하기보다, 양쪽에 붙는 어댑터와 동일 벤치마크로 일반성을 입증해야 한다. [Pi agent loop](https://github.com/earendil-works/pi/blob/a1f955e9f47fd3379b44f4aace65ab916c80519a/packages/agent/src/agent-loop.ts#L289-L306), [Hermes system prompt tiers](https://github.com/NousResearch/hermes-agent/blob/530028c213ae9eed5d7f1a826451e0edf24a11d2/agent/system_prompt.py#L341-L355)
5. **범용 harness 자체도 2026년에 대형 사업자의 정식 경쟁 영역이 됐다.** Microsoft Agent Framework는 released Harness에 context provider, compaction, memory, approval, OpenTelemetry 등을 조합하고 있고, AWS AgentCore Harness는 GA managed harness에 memory, identity, filesystem, observability, evaluations/optimization, versioning을 포함한다. 따라서 “범용 harness runtime” 또는 “prompt/tool 설명 추천과 A/B test”만으로는 AWS/Microsoft와 직접 경쟁한다. [Microsoft Agent Harness](https://learn.microsoft.com/en-us/agent-framework/concepts/harness), [AWS AgentCore Harness](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness.html)

즉, 사업 기회는 “또 하나의 LLM 관측 대시보드”가 아니라 **특정 고객용 하네스가 실제 업무를 성공시키는 데 필요한 최소·안전 컨텍스트를 측정하고, 재현하고, 자동 편성하는 엔진**에 있다.

## 2. 성숙도 기준

각 항목은 `연구/구현/배포` 3축으로 0~4점을 부여했다.

| 점수 | 연구 성숙도 | 구현 성숙도 | 배포·상용화 성숙도 |
|---|---|---|---|
| 0 | 개념 없음 | 구현 없음 | 배포 없음 |
| 1 | 아이디어·초기 프리프린트 | 실험 코드 | 데모·비공개 파일럿 |
| 2 | 복수 논문·제한적 벤치마크 | 사용 가능한 OSS/베타 | 일부 실제 사용·제한적 제품 |
| 3 | 동료평가·복수 벤치마크 | 안정적 API/활발한 OSS | 정식 제품·반복 배포 |
| 4 | 축적된 연구·한계까지 알려짐 | 다수 호환 구현·운영 도구 | 대규모 상용 인프라의 기본 기능 |

## 3. 한눈에 보는 경쟁 강도

| 영역 | 대표 연구·표준 | 대표 OSS | 대표 상용/클라우드 | 성숙도 `연구/구현/배포` | 경쟁 판단 |
|---|---|---|---|---|---|
| 정확-prefix 프롬프트 캐싱 | KV/prefix reuse 연구 | vLLM, SGLang, LMCache | OpenAI, Anthropic, Gemini, Bedrock | **4/4/4** | 매우 붐빔. 독립 제품 핵심으로 부적합 |
| 컨텍스트 압축·편집 | LLMLingua, LongLLMLingua, ACON | LLMLingua, ACON | OpenAI/Anthropic compaction·editing | **3/3/3** | 빠르게 제품화 중. 업무별 손실 제어는 기회 |
| 컨텍스트 선택/RAG | 방대한 RAG·context engineering 연구 | LangChain/LangGraph, LlamaIndex 등 | 각 클라우드 검색·RAG | **4/4/4** | 일반 검색은 붐빔. 에이전트 상태 선택은 미성숙 |
| 도구 스키마 점진 공개 | tool retrieval/gating 연구 초기 | Hermes, 여러 MCP gateway 패턴 | OpenAI Tool Search, Anthropic Tool Search | **3/4/3** | 단순 기능은 이미 경쟁. 정책·정확도 최적화는 기회 |
| 장기 메모리 | MemGPT, LongMemEval, MemBench | Letta, LangGraph, Graphiti | Letta Cloud, Zep | **3/3/2~3** | 제품은 많으나 일관된 품질·망각·충돌 처리는 미해결 |
| 모델·공급자 라우팅 | RouteLLM 등 | RouteLLM, LiteLLM | OpenRouter 및 AI gateways | **3/4/4** | 공급자 라우팅은 붐빔. 업무 성공 기반 라우팅은 기회 |
| tracing/observability | OTel GenAI 규격 진행 중 | Langfuse, Phoenix, OpenInference | LangSmith, Braintrust, Arize AX | **3/4/4** | 일반 추적은 붐빔. 컨텍스트 계보·반사실 평가는 공백 |
| prompt/eval 최적화 | DSPy/MIPROv2 등 | DSPy | OpenAI Prompt Optimizer, 상용 eval 플랫폼 | **3/3/3** | 품질 최적화는 존재. 토큰·보안 포함 다목적 최적화는 초기 |
| 자체 호스팅 KV-cache | PagedAttention, RadixAttention | vLLM, SGLang, LMCache | GPU/클라우드 추론 스택 | **4/4/3~4** | 인프라 전문 영역. 하네스 연구의 인접 파트너 영역 |
| 범용/managed agent harness | agent runtime·context provider 패턴 | Microsoft Agent Framework, Strands | AWS AgentCore Harness | **3/3~4/3~4** | 2026년 급성장. 범용 runtime은 대형사와 직접 경쟁 |
| cross-harness 학습·평가 환경 | trajectory distillation/RL/eval | Microsoft Orchard Env | 주로 연구 인프라 | **2~3/2/1** | Pi/Hermes 교차평가까지 등장. 단순 공통 runner는 차별화 약화 |
| 하네스 공통 컨텍스트 컴파일러 | 초기 context engineering/agent compression | 파편화된 훅·미들웨어 | 뚜렷한 중립 표준 없음 | **2/1~2/0~1** | **핵심 연구·제품 기회** |

## 4. 세부 분석

### 4.1 프롬프트 캐싱: 연구 문제가 아니라 운영 기본기

**현재 상태.** OpenAI는 최근 모델에서 반복되는 정확한 prompt prefix의 캐싱을 자동 지원하고, 정적 내용을 앞에 두고 변동 내용을 뒤에 두도록 권장한다. [OpenAI prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching) Anthropic은 `tools → system → messages` 순서의 prefix와 명시적 cache control을 지원한다. [Anthropic prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) Gemini는 2.5 이상에서 implicit caching을 기본 제공하고 명시적 cache object/TTL도 제공한다. [Gemini context caching](https://ai.google.dev/gemini-api/docs/caching) Bedrock은 여러 모델에 cache checkpoint, TTL, cache read/write 계측을 제공한다. [Amazon Bedrock prompt caching](https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html)

**제품 성숙도.** 네 주요 API/클라우드가 과금과 사용량 필드까지 제공하므로 배포 성숙도는 4로 평가한다. 공급자 문서가 공통적으로 정확한 prefix 안정성을 요구하기 때문에 하네스 수준의 실무 과제는 “캐시를 구현”하는 것이 아니라 **prompt layout을 안정화하고 cache break의 원인을 찾는 것**이다.

**남은 틈.** 다음은 공급자 기능만으로 해결되지 않는다.

- 세션·사용자·조직·민감도 경계별 cache key와 공유 정책을 자동 생성하고 검증하는 기능.
- system prompt, tool schema, skills, AGENTS.md/CLAUDE.md, 메모리, 대화가 각각 얼마나 자주 바뀌며 어느 변경이 cache miss를 만들었는지 보여주는 **prefix diff/lineage**.
- cache write 비용, hit 확률, TTL, 지연, 품질을 함께 고려한 breakpoint 최적화. 캐싱과 context editing이 상충할 수 있으며 Anthropic도 clearing이 cache를 무효화해 오히려 비용이 늘 수 있다고 설명한다. [Anthropic context editing](https://platform.claude.com/docs/en/build-with-claude/context-editing), [Anthropic cost optimization](https://platform.claude.com/docs/en/about-claude/models/optimizing-for-cost-and-intelligence)
- 멀티 공급자 전환 시 동일한 논리 prompt가 각 공급자의 직렬화 차이 때문에 다른 prefix가 되는 문제.

**사업 판단.** 캐시 자체는 경쟁 우위가 아니지만, 캐시 적중률과 보안 경계를 자동 튜닝하는 하네스 계층은 연구 가치가 있다.

### 4.2 컨텍스트 압축·선택·편집: 기법은 많고, 안전한 자동화가 부족

**연구.** LLMLingua는 작은 언어모델로 중요도가 낮은 토큰을 제거하며 원 논문은 최대 20배 압축과 제한적인 성능 손실을 보고했다. [LLMLingua paper](https://arxiv.org/abs/2310.05736), [official GitHub](https://github.com/microsoft/LLMLingua) LongLLMLingua는 긴 문맥에서 질문 인지형 압축과 문서 재배치를 다룬다. [LongLLMLingua](https://arxiv.org/abs/2310.06839) 다만 2026년 실제 환경 연구는 조건이 맞을 때 LLMLingua의 end-to-end 속도 향상이 최대 18% 수준이라고 보고해, “토큰 20배 감소 = 지연 20배 감소”가 아님을 보여준다. [Prompt Compression in the Wild](https://arxiv.org/abs/2604.02985)

ACON은 장기 에이전트의 관찰과 이력 모두를 압축하고 실패 사례로 압축 지침을 최적화한다. ICML 2026 결과는 AppWorld·OfficeBench·다목적 QA에서 peak token 26~54% 감소, 작은 compressor로 증류했을 때 95% 이상의 정확도 보존, 작은 agent 모델에서 최대 46% 성능 향상을 보고한다. [Microsoft Research ACON](https://www.microsoft.com/en-us/research/publication/acon-optimizing-context-compression-for-long-horizon-llm-agents/), [paper](https://arxiv.org/abs/2510.00615), [official code](https://github.com/microsoft/ACON) 그러나 공식 저장소는 확인 시점에 커밋 수와 사용자 기반이 작아 연구 구현으로 보는 것이 안전하다. [ACON GitHub](https://github.com/microsoft/ACON)

긴 문맥을 그대로 넣는다고 항상 좋아지지 않는다. TACL의 “Lost in the Middle”은 관련 정보 위치에 따라 성능이 달라지고, 더 많은 검색 문서를 넣는 이득이 작을 수 있음을 보였다. [Lost in the Middle](https://aclanthology.org/2024.tacl-1.9/) 2025년 context engineering survey는 retrieval/generation, processing, management를 한 분야로 묶으며 1,400편 이상의 관련 연구를 정리한다. [A Survey of Context Engineering for LLMs](https://arxiv.org/abs/2507.13334)

**상용화.** OpenAI는 서버측/독립 compaction을 제공하며 임계치를 넘으면 이후 상태를 보존하는 더 작은 opaque encrypted item을 반환한다. [OpenAI compaction](https://developers.openai.com/api/docs/guides/compaction) Anthropic은 server-side compaction, 오래된 tool result/thinking block 제거, client SDK compaction을 제공하고 세밀한 context editing은 beta라고 명시한다. [Anthropic compaction](https://platform.claude.com/docs/en/build-with-claude/compaction), [Anthropic context editing](https://platform.claude.com/docs/en/build-with-claude/context-editing)

**남은 틈.** 현재 제품은 압축을 수행하지만 다음을 보장하지 못한다.

- 업무별 **필수 상태 불변식** 보존: 금액, 날짜, 사용자의 금지 조건, 이미 수행한 부작용, 승인 상태, 출처, 권한 경계.
- 압축 전후 의미 차이와 실패 원인을 사람이 감사할 수 있는 증거. OpenAI compaction item은 의도적으로 opaque이므로 독립 감사나 공급자 전환에 불리하다. [OpenAI compaction](https://developers.openai.com/api/docs/guides/compaction)
- “요약, 삭제, 검색, 원문 유지, 외부 메모리화” 중 무엇을 언제 적용할지 결정하는 다목적 정책.
- 평균 토큰 감소가 아니라 실제 고객 업무 성공률, cache hit, 지연, 비용, 보안 누출을 동시에 보는 평가.
- tool result, 대화, 프로젝트 규칙, 스킬, 메모리 등 **출처 유형별 압축 정책**. 지시문과 관찰값을 같은 방식으로 압축하면 명령 우선순위가 훼손될 수 있다.

**사업 판단.** 범용 텍스트 압축기는 경쟁이 있지만, 특정 직군의 업무 불변식과 승인 규칙을 보존하는 **검증 가능한 context compiler**는 충분한 연구 여지가 있다.

### 4.3 도구 스키마 점진 공개: 빠르게 표준 기능이 되는 중

Anthropic Tool Search는 전체 도구 정의를 upfront로 넣지 않고 필요할 때 검색·로드한다. 공식 문서는 일반적인 다중 서버 구성의 schema가 약 55k tokens를 소비할 수 있고, tool search가 보통 85% 이상 줄이며 30~50개 도구를 넘으면 선택 정확도가 저하될 수 있다고 설명한다. 이 기능은 Claude API에서 GA다. [Anthropic Tool Search](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool)

OpenAI Tool Search도 함수·namespace·MCP server에 `defer_loading`을 설정하고 hosted 또는 client-executed 검색으로 필요한 subset만 로드한다. 공식 문서는 namespace/MCP 단위로 미루는 것이 개별 함수보다 토큰 절약에 유리하고 namespace당 10개 미만 함수를 권장한다. [OpenAI Tool Search](https://developers.openai.com/api/docs/guides/tools-tool-search)

Anthropic은 tool search, programmatic tool calling, prompt caching, context editing을 서로 다른 압력원에 대응하는 조합 가능한 네 방법으로 설명한다. 특히 programmatic tool calling은 중간 결과를 대화에 모두 싣지 않고 sandbox 내부에서 여러 호출을 실행한다. [Manage tool context](https://platform.claude.com/docs/en/agents-and-tools/tool-use/manage-tool-context)

연구는 아직 진행 중이다. 2026년 Tool Attention 논문은 embedding 기반 gating, 상태·권한 precondition, 2단계 lazy schema loading을 제안하지만 120-tool 시뮬레이션의 token 감소 외 end-to-end 품질·지연 수치는 투영값이라고 명시한다. [Tool Attention](https://arxiv.org/abs/2604.21816) MCP 자체의 native progressive disclosure는 2026년 6월에도 제안 토론 단계였다. [MCP discussion #772](https://github.com/orgs/modelcontextprotocol/discussions/772)

**남은 틈.** 단순 lazy loading은 이미 제품 기능이다. 연구 가치는 다음에 있다.

- 현재 업무 상태, 사용자 권한, 위험도, 과거 실패, 비용까지 포함한 **policy-aware tool gating**.
- 검색에서 필요한 도구를 놓친 false negative와 불필요한 도구를 노출한 false positive의 업무별 측정.
- tool summary가 악성/오해 소지가 있을 때의 ranking poisoning 방어.
- schema 버전과 실행 결과의 provenance, tool argument 단위의 데이터 공개 최소화. 2026년 PrivateNLP 논문은 2,344개 tool spec 중 36.9%가 적어도 하나의 약하게 제한된 free-text 채널을 노출해 과다 공개 가능성을 만든다고 보고한다. [From Conventional Web Privacy to Agentic Disclosure](https://aclanthology.org/2026.privatenlp-main.1/)
- cache와 tool discovery의 결합: 도구 catalog가 조금 바뀌었을 때 전체 stable prefix를 깨지 않는 배치·namespace 전략.

### 4.4 메모리: 제품은 많지만 신뢰성 평가가 아직 흔들린다

MemGPT는 OS의 virtual memory에서 영감을 받아 제한된 context와 외부 저장소 사이를 에이전트가 관리하는 계층형 메모리를 제안했다. [MemGPT paper](https://arxiv.org/abs/2310.08560) 후속 OSS/제품인 Letta는 stateful agent, core memory block, 장기 메모리 파일을 제공하며 Apache-2.0 OSS와 cloud/API를 함께 운영한다. [Letta GitHub](https://github.com/letta-ai/letta), [Letta stateful agents](https://docs.letta.com/v1-sdk/concepts/stateful-agents) LangGraph는 checkpointer를 통한 short-term state와 store를 통한 long-term memory를 제공한다. [LangGraph memory](https://docs.langchain.com/oss/python/langgraph/add-memory) Zep은 temporal knowledge graph 기반의 상용 memory/context 서비스이며 핵심 Graphiti 라이브러리를 OSS로 제공한다. [Zep graph](https://help.getzep.com/v2/understanding-the-graph), [Zep overview](https://help.getzep.com/overview)

벤치마크도 빠르게 발전하고 있다. LongMemEval은 500개 질문으로 정보 추출, 다중 세션 추론, 시간 추론, 지식 갱신, abstention을 평가하며 ICLR 2025에 채택됐다. [LongMemEval paper](https://proceedings.iclr.cc/paper_files/paper/2025/file/d813d324dbf0598bbdc9c8e79740ed01-Paper-Conference.pdf), [official repository](https://github.com/xiaowu0162/LongMemEval) MemBench는 사실·성찰 기억과 참여·관찰 시나리오, 효율·용량까지 평가한다. [MemBench ACL Findings 2025](https://aclanthology.org/2025.findings-acl.989/) MemoryAgentBench는 정확한 검색, test-time learning, 장거리 이해, 선택적 망각을 평가하며 현재 방법들이 네 능력을 모두 달성하지 못한다고 보고한다. [MemoryAgentBench](https://arxiv.org/abs/2507.05257) LongMemEval-V2는 2026년 웹 에이전트 trajectory 최대 500개·115M tokens 환경에서 업무 경험 기억을 평가한다. [LongMemEval-V2](https://xiaowu0162.github.io/longmemeval-v2/)

**남은 틈.** 메모리 API와 저장소는 상용화됐지만, 다음은 미성숙하다.

- 잘못된 기억의 수정·충돌·유효기간·망각과 사용자별 삭제권.
- 기억을 추출한 원문·시점·도구·동의 범위로 되돌아가는 provenance.
- 기억 검색 비용까지 포함한 end-to-end token/cost 측정. 같은 benchmark라도 ingestion, extraction, retrieval, judge 비용을 다르게 계산하면 비교가 무의미해진다. 이를 표준화하려는 OSS MemEval이 등장한 이유다. [ProsusAI MemEval](https://github.com/ProsusAI/MemEval)
- 단순 QA 회상 점수가 아니라 실제 장기 업무 성공, 잘못된 행동, 권한 오용을 측정하는 평가.
- 서로 다른 업무의 구조화 기억 모델을 같은 memory schema로 처리해서는 안 된다. 각 workload의 사실·동의·유효기간·삭제 규칙을 독립적으로 보존해야 한다.

### 4.5 라우팅: 공급자/모델 선택은 성숙, 업무 단계별 선택은 연구 기회

RouteLLM은 선호 데이터로 강한 모델과 약한 모델 사이를 라우팅하며, 공식 프로젝트는 MT-Bench에서 GPT-4 성능의 95%를 유지하며 비용을 최대 85% 줄였다고 보고한다. [RouteLLM paper](https://arxiv.org/abs/2406.18665), [official GitHub](https://github.com/lm-sys/RouteLLM) 이 수치는 해당 모델 조합·벤치마크의 결과이지 모든 agent workflow에 일반화된 보장은 아니다.

LiteLLM Router는 다중 deployment의 retry, cooldown, fallback, timeout, Redis 기반 RPM/TPM 관리와 latency/cost/least-busy 전략을 제공한다. 문서는 production 기본값으로 simple-shuffle을 권장하고 usage-based routing은 Redis 연산의 지연 때문에 production에 권장하지 않는다고 명시한다. [LiteLLM Router](https://docs.litellm.ai/docs/routing) OpenRouter는 공급자 가격·uptime을 기본 고려하고 price/throughput/latency 정렬, fallback, ZDR/data policy 필터를 상용 API로 제공한다. [OpenRouter provider routing](https://openrouter.ai/docs/guides/routing/provider-selection)

**남은 틈.** 현재 라우팅은 query 또는 endpoint 수준이 중심이다. 특정 하네스에는 다음이 필요하다.

- 한 업무 안에서 planning, retrieval, tool argument 작성, 검증, 요약마다 다른 모델을 선택하는 **step-aware routing**.
- cache affinity를 보존하면서 품질·가격·latency·data residency·ZDR·tool capability를 함께 최적화.
- 업무별 실패 비용을 반영한 라우팅. “틀린 마케팅 초안”과 “틀린 주문·투자 실행”은 같은 quality threshold를 가질 수 없다.
- 모델이 바뀌어도 같은 prompt/context semantics가 유지되는지 평가하는 provider-portability test.
- router 자체 비용과 지연, 오분류 비용까지 포함한 관측. 쉬운 요청만 싼 모델로 보내는 정적 benchmark는 긴 agent trajectory의 오류 누적을 충분히 포착하지 못한다.

### 4.6 Observability, tracing, evals: 일반 시장은 붐비지만 context-native telemetry가 부족

**OSS.** Langfuse는 tracing, eval, prompt management, playground, dataset을 제공하는 self-host 가능한 AI engineering platform이다. [Langfuse docs](https://langfuse.com/docs), [official GitHub](https://github.com/langfuse/langfuse) Phoenix는 OpenTelemetry/OpenInference 기반 trace, eval, dataset, experiment, prompt replay를 제공하며 로컬·container·cloud에서 실행할 수 있다. [Phoenix GitHub](https://github.com/Arize-ai/phoenix), [Phoenix docs](https://arize.com/docs/phoenix)

**상용.** LangSmith는 provider/framework 중립 tracing, dashboard, alert, online eval, annotation queue와 cloud/hybrid/self-hosted 배포를 제공한다. [LangSmith Observability](https://docs.langchain.com/langsmith/observability) Braintrust는 production trace를 dataset으로 전환하고 playground, immutable experiment, CI eval, online scoring을 연결한다. [Braintrust docs](https://www.braintrust.dev/docs), [Braintrust evaluation](https://www.braintrust.dev/docs/evaluate)

**표준.** OpenTelemetry의 GenAI semantic conventions는 model calls, agent spans, MCP, provider-specific attributes를 다루지만 2026년 현재 core semconv 문서에서 별도 저장소로 이동했으며 새 저장소의 schema URL도 TODO다. 따라서 OTel transport를 채택하되 attribute 안정성을 전제로 제품 계약을 고정하면 안 된다. [OpenTelemetry moved notice](https://opentelemetry.io/docs/specs/semconv/gen-ai/), [new GenAI repository](https://github.com/open-telemetry/semantic-conventions-genai)

**남은 틈.** 기존 제품의 trace는 대체로 “무슨 호출이 있었는가”를 잘 보여준다. 하네스 연구에 필요한 추가 단위는 다음과 같다.

- **Context decision span**: 후보 정보, 선택/제외 이유, token budget, sensitivity, provenance, freshness, dedup 결과.
- **Prompt layout lineage**: system/developer/user/tool/memory/skill/context file의 원본→변환→직렬화→공급자 payload 관계.
- **Cache lineage**: cache key, prefix hash, breakpoint, hit/miss, miss 원인 diff, tenant boundary.
- **Compaction evidence**: 전후 fact/instruction/capability invariant와 삭제된 원문에 대한 참조.
- **Counterfactual replay**: 동일 trajectory에서 특정 context 조각, tool schema, memory, model만 바꾸어 성공률·비용·보안을 비교.
- **Side-effect-aware eval**: 최종 문장 점수뿐 아니라 tool argument, 실행 상태 변화, 승인 준수, 복구 비용을 평가.
- **Privacy-preserving telemetry**: prompt 원문을 중앙 관측 서비스에 복제하지 않고도 token, hash, label, provenance, policy decision을 분석.

일반 observability 시장은 경쟁이 치열하므로 별도 대시보드를 처음부터 크게 만드는 것보다 OpenTelemetry exporter와 Langfuse/Phoenix 호환 trace를 만들고, 위의 context-native 데이터 모델과 분석기를 차별화하는 편이 합리적이다. AWS AgentCore가 unified observability와 최적화까지 제공하므로 proprietary AWS 기능을 복제하기보다 같은 실험을 AWS 밖의 Pi/Hermes/Microsoft Harness에서도 재현하는 중립성을 증명해야 한다. [AWS AgentCore Harness](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness.html)

### 4.7 자동 prompt/eval 최적화: 품질 단일 목적에서 다목적으로 확장할 여지

DSPy는 선언적 LM program을 데이터와 metric에 맞춰 compile하며 MIPROv2는 instruction과 few-shot example을 함께 Bayesian optimization으로 탐색한다. [DSPy paper](https://arxiv.org/abs/2310.03714), [MIPROv2 paper](https://arxiv.org/abs/2406.11695), [MIPROv2 docs](https://github.com/stanfordnlp/dspy/blob/main/docs/docs/api/optimizers/MIPROv2.md) OpenAI Prompt Optimizer도 dataset과 grader feedback으로 prompt를 개선하지만, 자동 결과가 일부 입력에서 악화될 수 있으므로 수동 검토와 eval을 요구한다. [OpenAI Prompt Optimizer](https://developers.openai.com/api/docs/guides/prompt-optimizer)

**남은 틈.** 기존 optimizer는 대체로 출력 품질 metric에 집중한다. 하네스 연구는 다음 목적을 동시에 다뤄야 한다.

`업무 성공률 최대화 - token 비용 - latency - 민감정보 노출 위험 - 위험한 tool 권한 - cache miss 비용`

또한 prompt text만 최적화해서는 부족하고, tool set, context selection, memory retrieval, model routing, approval policy까지 같은 실험 단위로 다뤄야 한다. 이 다목적·제약 최적화가 조직의 핵심 연구 주제가 될 수 있다.

### 4.8 자체 호스팅 추론/KV-cache: 중요한 인접 영역이지만 별도 전문성 필요

vLLM Automatic Prefix Caching은 같은 prefix의 KV cache를 재사용해 long-document QA와 multi-turn chat의 prefill을 줄인다. 생성 token의 decode 시간은 줄이지 못한다는 한계도 공식 문서에 명시돼 있다. [vLLM APC](https://github.com/vllm-project/vllm/blob/main/docs/features/automatic_prefix_caching.md) vLLM은 per-request `cache_salt`로 공유 trust group을 제한해 timing 기반 cache inference 위험을 완화한다. [vLLM prefix caching design](https://github.com/vllm-project/vllm/blob/main/docs/design/prefix_caching.md)

LMCache는 GPU/CPU/disk/remote storage 사이에서 KV를 저장·재사용하고 vLLM·SGLang과 연동하는 별도 cache management layer다. [LMCache docs](https://docs.lmcache.ai/), [official GitHub](https://github.com/LMCache/LMCache), [paper](https://arxiv.org/abs/2510.09665) PagedAttention/vLLM 연구는 KV memory waste를 줄이고 request 간 공유를 가능하게 했다. [PagedAttention paper](https://arxiv.org/abs/2309.06180) SGLang의 RadixAttention도 prefix 공유와 cache-aware scheduling을 다룬다. [SGLang paper](https://openreview.net/forum?id=VqkAKQibpq)

이 영역은 API 기반 harness optimization보다 GPU serving에 가깝다. 초기 조직은 직접 경쟁하기보다 표준 계측과 cache policy 연구를 하고, 자체 모델을 운영하는 단계에서 vLLM/LMCache와 통합하는 것이 적절하다.

### 4.9 2026년 범용 Harness 경쟁자: Microsoft Agent Framework, AWS AgentCore, Orchard

이 세 항목은 본 사업의 포지셔닝을 직접 좁히는 중요한 교차검증 결과다.

**Microsoft Agent Framework Harness.** 공식 문서는 harness를 모델 호출, tool call, conversation state/context, approval policy, multi-step 진행을 담당하는 runtime scaffolding으로 정의한다. released `HarnessAgent`/`create_harness_agent`는 chat pipeline, per-service-call history persistence, optional compaction, session-scoped instructions·tools·memory·todo·mode, approval handling, OpenTelemetry, bounded looping을 조합한다. 다만 background agents, file access, looping은 experimental이고 shell tooling은 pre-release다. [Microsoft Agent Harness](https://learn.microsoft.com/en-us/agent-framework/concepts/harness) 2026년 7월 changelog에는 progressive MCP disclosure, context-aware skill filtering/cache isolation, cache/reasoning token 계측까지 추가됐다. [Microsoft Agent Framework changelog](https://github.com/microsoft/agent-framework/blob/main/python/CHANGELOG.md)

평가: `연구 3 / 구현 3 / 배포 2~3`. 핵심 factory는 release됐고 .NET/Python 패키지가 있으나 일부 장기 작업 기능은 아직 experimental이다. 우리의 context provider, compaction, approval, skill/MCP progressive disclosure 기본 구현은 Microsoft와 겹친다. 차별화하려면 Microsoft Harness도 제3의 adapter target으로 추가하고, 그 위에서 context provenance·업무 invariant·cross-harness replay를 제공해야 한다.

**AWS Bedrock AgentCore Harness.** AWS는 모델·tools·skills·instructions를 선언하면 compute, sandbox, secure tool connection, filesystem, memory, identity, networking, observability를 관리하는 managed harness를 GA로 제공한다. 문서는 real traffic을 AgentCore evaluations/optimization으로 점수화하고 prompt/tool-description 추천, session 단위 통계적 유의성 A/B test, immutable version/named endpoint/rollback, Step Functions 통합, Strands code export까지 제공한다고 명시한다. 별도 harness 요금 없이 사용한 하위 AgentCore 기능에 과금되며 지원 지역에서 GA다. [AWS AgentCore Harness](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness.html), [AWS release notes](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/release-notes.html)

평가: `연구 3 / 구현 4 / 배포 4`. 이는 “관리형 범용 harness + 일반 평가·최적화”가 이미 상용화됐음을 뜻한다. AWS가 제공하지 않는 중립성, Pi/Hermes/Microsoft/AWS 간 portability, 원문을 외부 SaaS에 보내지 않는 telemetry, typed context invariant, 특정 고객 workflow corpus가 핵심 방어선이다.

**Microsoft Orchard/OpenForge RL.** Orchard는 harness-agnostic Kubernetes sandbox와 trajectory 학습·평가 기반을 제공한다. 공식 저장소는 sandbox마다 `codex`, `claude`, `pi`, `opencode`, `hermes`를 미리 설치하고, lightweight proxy로 실제 harness의 inference call을 기록해 학습 sample로 복원한다고 설명한다. 또한 향후 snapshot/branching으로 counterfactual을 직접 측정하는 roadmap을 공개했다. [Microsoft Orchard](https://github.com/microsoft/Orchard)

평가: `연구 3 / 구현 2 / 배포 1~2`. 아직 연구 인프라 성격이 강하지만, “Pi와 Hermes를 같은 환경에서 실행해 trajectory를 수집한다”는 아이디어 자체는 이미 구현됐다. 따라서 우리의 replay 차별점은 container orchestration이 아니라 **context segment/permission/cache decision 수준의 branch**, domain-specific invariant와 privacy-preserving trace여야 한다.

**경쟁상 의미.** 2026년 시장은 세 층으로 분화하고 있다.

1. Microsoft/AWS: 범용 harness runtime과 managed operations.
2. Orchard: cross-harness environment, trajectory, training/evaluation substrate.
3. 본 조직이 노릴 층: 기존 harness 내부의 context/data/prompt decision을 typed·auditable하게 만들고, 특정 고객 workflow에서 최소 안전 context를 최적화하는 중립 compiler/evidence layer.

## 5. Pi·Hermes와의 중복 및 공백

### 5.1 Pi

Pi의 핵심 호출 경로는 메시지에 `transformContext`를 적용하고 `convertToLlm`으로 provider message로 변환한 뒤 system prompt·messages·tools를 stream function에 전달한다. 이 작은 경계는 컨텍스트 선택/압축과 before/after trace를 삽입하기 좋은 실험점이다. [Pi agent loop](https://github.com/earendil-works/pi/blob/a1f955e9f47fd3379b44f4aace65ab916c80519a/packages/agent/src/agent-loop.ts#L289-L306)

Pi는 의도적으로 MCP, 내장 sub-agent, permission popup을 핵심에서 제공하지 않고 extension/외부 환경으로 넘긴다. [Pi README](https://github.com/earendil-works/pi/blob/a1f955e9f47fd3379b44f4aace65ab916c80519a/packages/coding-agent/README.md#L498-L503) 따라서 Pi에서의 연구 가치는:

- 최소 baseline에서 context transformation 하나의 효과를 격리하기 쉽다.
- MCP/tool tax가 없는 baseline과 Hermes의 대형 tool surface를 비교할 수 있다.
- 반면 production용 권한·MCP·메모리·관측 기능은 연구조직이 adapter/extension으로 별도 제공해야 한다.

### 5.2 Hermes

Hermes는 system prompt를 cross-session `stable`, session-stable `context`, 변동성이 큰 `volatile`의 세 계층으로 조립하고 세션 동안 byte-stable prompt를 보존해 upstream cache hit를 유지한다. [Hermes system prompt](https://github.com/NousResearch/hermes-agent/blob/530028c213ae9eed5d7f1a826451e0edf24a11d2/agent/system_prompt.py#L341-L355) `ContextEngine.select_context()`는 turn마다 request-only context를 교체할 수 있는 훅을 제공한다. [Hermes context engine](https://github.com/NousResearch/hermes-agent/blob/530028c213ae9eed5d7f1a826451e0edf24a11d2/agent/context_engine.py#L215-L299) 도구 정의가 기본적으로 context window의 10%를 넘으면 `tool_search/tool_describe/tool_call` bridge로 지연 공개한다. [Hermes model tools](https://github.com/NousResearch/hermes-agent/blob/530028c213ae9eed5d7f1a826451e0edf24a11d2/model_tools.py#L619-L646) 이어지는 세션에서는 저장된 system prompt를 verbatim 복원한다. [Hermes conversation loop](https://github.com/NousResearch/hermes-agent/blob/530028c213ae9eed5d7f1a826451e0edf24a11d2/agent/conversation_loop.py#L809-L956)

즉 Hermes는 다음 아이디어를 이미 구현한다.

- prompt cache 친화적 stable/volatile layout
- per-turn context selection hook
- tool schema token budget과 progressive disclosure
- prompt snapshot persistence

따라서 이것들을 이름만 바꿔 구현하는 것은 연구 성과가 아니다. Hermes 위에서 필요한 것은 **정책 학습, 계측, 비교 실험, 안전한 자동 튜닝**이다.

### 5.3 두 프로젝트 모두에서 남은 공통 공백

| 공백 | Pi | Hermes | 연구조직의 기회 |
|---|---|---|---|
| 하네스 공통 trace schema | 경량 이벤트는 있으나 context decision 표준 없음 | hook/log는 풍부하나 Hermes 전용 | 공통 Trace Spec + OTel exporter |
| context 조각별 기여도 | transform 전후 A/B를 직접 만들어야 함 | 선택 훅은 있으나 causal attribution 없음 | ablation/counterfactual replay engine |
| 자동 다목적 최적화 | 정책 없음 | heuristic/config 중심 | 품질·비용·지연·보안 constrained optimizer |
| cache miss 원인 분석 | provider usage에 의존 | cache layout은 강하나 cross-provider diff 부족 | prefix lineage와 cache-break debugger |
| 압축 증거·불변식 | 구현자가 책임 | context engine 구현자가 책임 | typed invariants + loss audit |
| 데이터 민감도 계보 | 공통 label 없음 | profile/secret 정책은 있으나 context-wide taint 표준 아님 | field/chunk/tool-arg 단위 provenance·taint |
| 도메인별 업무 eval | 코딩 중심 | 범용 agent 중심 | 직군별 실제 workflow와 side-effect 평가 |

## 6. 우선순위가 높은 연구 틈

### P0. Harness Trace Spec과 replay corpus

Pi/Hermes의 모든 LLM 요청을 동일 구조로 기록한다. 최소 필드는 다음과 같다.

- `source`: user, system, skill, AGENTS.md/CLAUDE.md, memory, retrieval, tool result, plugin
- `provenance`: 원본 URI/hash/version/획득 시점
- `role_and_priority`: instruction hierarchy와 trust level
- `sensitivity`: 공개, 개인, 조직, 비밀, 규제 데이터
- `transform`: 선택, 제외, dedup, 요약, 압축, redaction, serialization
- `budget`: 후보 token, 선택 token, tool-schema token, output reserve
- `cache`: segment hash, breakpoint, TTL, hit/write/miss와 원인
- `effect`: 모델, latency, cost, tool call, side effect, task score, policy violation

OpenTelemetry transport와 기존 backend를 이용하되, GenAI 규격이 이동 중인 점을 고려해 내부 canonical schema와 OTel mapping을 분리한다. [OpenTelemetry GenAI repository](https://github.com/open-telemetry/semantic-conventions-genai)

### P0. Context ablation·counterfactual replay

동일한 실제/합성 업무 trajectory를 다음 변형으로 재생한다.

- 특정 context source 제거
- raw ↔ summary ↔ retrieval ↔ compressed representation 교체
- tool schema eager ↔ deferred 교체
- memory on/off 또는 검색 top-k 변경
- prompt layout/cache breakpoint 변경
- model/router policy 변경

최종 응답 유사도가 아니라 성공 조건, tool argument, 실제 state delta, 승인 준수, 비용, latency를 비교한다. 이 기능은 Langfuse/Phoenix의 일반 replay와 겹치지만 “context 조각 단위 실험 설계”가 차별점이다. [Phoenix capabilities](https://github.com/Arize-ai/phoenix), [Langfuse docs](https://langfuse.com/docs)

### P1. Typed Context Compiler

컨텍스트를 단순 문자열 목록이 아니라 typed object로 다룬다.

- `Instruction`: 우선순위와 적용 범위 보존, 임의 요약 금지
- `Fact`: 출처·시점·confidence·충돌 관계
- `Capability`: tool schema·권한·위험도·precondition
- `Observation`: 만료와 후속 action과의 연결
- `Decision`: 승인자·근거·되돌리기 가능성
- `Memory`: 주체·동의 범위·수정/삭제 가능성

Compiler가 token budget 안에서 배치·선택·요약·점진 공개를 결정하고 invariant checker가 금액·날짜·금지 조건·승인 상태 등 업무 핵심을 검증한다. ACON의 실패 기반 압축 최적화를 일반화하되 특정 고객 하네스의 schema와 eval을 결합하는 방향이다. [ACON](https://arxiv.org/abs/2510.00615)

### P1. Cache-aware·policy-aware optimizer

단기 token 수만 최소화하지 않는다. objective는 다음을 함께 사용한다.

`task success`, `critical fact recall`, `unsafe action rate`, `input/output/cache-write cost`, `p50/p95 latency`, `cache hit rate`, `context occupancy`, `tool discovery miss`, `privacy disclosure`.

압축이 cache를 깨거나, 모델 전환이 cache affinity를 잃거나, tool gating이 필요한 도구를 숨기는 상호작용을 한 실험에서 측정해야 한다. Anthropic 문서가 cache·editing·tool search의 상호작용을 명시한다는 점은 이 연구의 실무 필요성을 뒷받침한다. [Anthropic manage tool context](https://platform.claude.com/docs/en/agents-and-tools/tool-use/manage-tool-context), [Anthropic context editing](https://platform.claude.com/docs/en/build-with-claude/context-editing)

### P1. Privacy-preserving context observability

관측을 위해 prompt·tool result 원문을 제3자 SaaS에 복제하는 순간 새로운 데이터 유출면이 생긴다. 기본 모드는 로컬에서 tokenization/classification/hash/diff를 수행하고 중앙에는 집계값과 정책 결정을 전송해야 한다. 필요할 때만 권한 있는 사용자가 원문을 열며, field-level retention과 삭제를 지원한다. Tool argument 자체가 과다 공개 채널이 될 수 있으므로 trace는 호출명뿐 아니라 수신자별 argument sensitivity와 disclosure necessity를 평가해야 한다. [PrivateNLP 2026 tool schema disclosure paper](https://aclanthology.org/2026.privatenlp-main.1/)

### P2. Domain Harness Benchmark Packs

범용 agent benchmark만으로는 특정 고객용 하네스의 판매 가능성이나 신뢰성을 증명할 수 없다. 각 제품 후보마다 다음을 만든다.

- 30~50개 핵심 workflow와 실제 실패 비용
- novice가 제공하는 불완전·모호한 입력
- 시간에 따라 갱신·충돌하는 정보
- 읽기/초안/외부 전송/구매 등 side-effect 단계
- 최소 context oracle와 의도적 distractor
- 개인정보·권한·승인 경계
- human baseline과 “일반 ChatGPT/기본 harness” baseline

시장 수요가 미지수라는 전제를 인정하되, 기술 성과는 `업무 성공률/사용자 수정량/완료 시간/원가/위험 행동`으로 재현 가능하게 만든다.

## 7. 구축·구매·연동 판단

| 구성요소 | 권고 | 이유 |
|---|---|---|
| 원시 trace 수집/저장/UI | **연동 우선**: OTel + Langfuse 또는 Phoenix | 이미 성숙한 OSS. 중복 개발 가치 낮음 |
| 상용 eval 운영 UI | 초기에는 Braintrust/LangSmith도 비교 | 빠른 실험에 유리하나 vendor lock-in·원문 데이터 정책 검토 필요 |
| LLM gateway/fallback | LiteLLM/OpenRouter 연동 | provider routing은 성숙. 직접 재구현 불필요 |
| provider prompt caching | 원 API 기능 사용 | 하네스는 layout·breakpoint·hit 분석에 집중 |
| tool search | 공급자 native + Hermes 구현 비교 | 기능 자체보다 policy-aware gating 평가가 목표 |
| text compression | LLMLingua/ACON을 baseline으로 사용 | 논문 재현 후 도메인 invariant-aware compiler와 비교 |
| memory storage/retrieval | Letta/LangGraph/Graphiti를 baseline/adapter로 사용 | 저장소보다 provenance·충돌·삭제·업무 eval에 집중 |
| 범용 harness runtime/managed operations | Microsoft Agent Framework·AWS AgentCore를 경쟁 baseline으로 사용 | runtime 자체 재구현보다 중립 adapter와 내부 decision evidence에 집중 |
| canonical context trace, lineage, replay | **직접 구축** | 경쟁 제품의 가장 명확한 공백 |
| typed context compiler와 multi-objective optimizer | **핵심 자체 연구** | 조직의 장기 차별화 후보 |

## 8. 90일 조사·실험 제안

### 0~30일: 공통 계측과 baseline

1. Pi `transformContext/convertToLlm` 경계와 Hermes `select_context/pre_api_request/tool` 경계에 read-only trace adapter를 붙인다.
2. OpenTelemetry-compatible span과 로컬 canonical event를 동시에 기록한다.
3. 다음 baseline을 재현한다: raw full context, sliding window, summary, retrieval top-k, LLMLingua, provider compaction, eager/deferred tools.
4. 캐시 prefix hash와 segment diff를 기록하되 민감 원문은 기본적으로 로컬에 둔다.
5. Microsoft Agent Framework Harness를 세 번째 OSS adapter target으로 추가하고, AWS AgentCore Harness는 공개 API 수준의 managed black-box baseline으로 측정한다. [Microsoft Agent Harness](https://learn.microsoft.com/en-us/agent-framework/concepts/harness), [AWS AgentCore Harness](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness.html)

### 31~60일: replay와 업무 불변식

1. 최소 2개 도메인에서 각 30개 workflow를 만든다.
2. context ablation matrix를 자동 실행한다.
3. critical fact/instruction/tool permission invariant checker를 만든다.
4. task success 대비 token/cost/latency Pareto frontier를 생성한다.

### 61~90일: adaptive policy prototype

1. context type별 budget allocator를 구현한다.
2. cache hit와 tool search miss를 고려하는 selector를 구현한다.
3. static heuristic, 작은 classifier, LLM selector, ACON-style learned guideline을 같은 corpus에서 비교한다.
4. 우선 Pi와 Hermes 모두에서 개선이 재현되는지 검증하고, 이후 Microsoft Harness와 AWS AgentCore baseline까지 확장한다. 한쪽에서만 개선되면 harness-specific optimization으로 분류한다.

**중단 기준:** 범용 trace/optimizer가 Pi와 Hermes에서 공통 개선을 만들지 못하거나, 절약된 API 비용보다 selector/compressor 비용이 크거나, 도메인 성공률이 baseline보다 통계적으로 악화되면 범용 엔진 가설을 축소하고 도메인별 compiler로 전환한다.

## 9. 최종 경쟁 판단

- **레드오션:** LLM gateway, 단순 provider routing, token dashboard, 일반 trace viewer, prompt 저장소, exact-prefix caching, 범용 vector RAG.
- **대형사와 직접 경쟁하는 영역:** 범용 harness runtime, managed sandbox/memory/identity/observability, 일반 prompt·tool-description 추천과 A/B test. Microsoft Agent Framework와 AWS AgentCore가 이미 진입했다. [Microsoft Agent Harness](https://learn.microsoft.com/en-us/agent-framework/concepts/harness), [AWS AgentCore Harness](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness.html)
- **혼잡하지만 진입 가능:** agent memory, prompt optimization, context compression, tool discovery. 단일 기능 판매보다는 특정 업무의 검증·정책과 결합해야 한다.
- **유망한 공백:** cross-harness context lineage, cache-break root cause, typed context/invariant preservation, context ablation replay, policy-aware progressive disclosure, privacy-preserving telemetry, side-effect-aware cost/quality/security optimizer. 단, Orchard가 cross-harness runner와 future branching을 이미 다루므로 context 내부 decision 수준으로 범위를 좁혀야 한다. [Microsoft Orchard](https://github.com/microsoft/Orchard)
- **조직의 방어력:** 특정 고객 하네스에서 축적한 workflow corpus와 실패 데이터, context compiler policy, 도메인별 invariant/eval pack. UI보다 이 데이터·평가·컴파일 계층이 복제하기 어렵다.

## 10. 출처 URL 백업

아래는 본 조사에 실제 사용한 원문·공식 문서·공식 저장소다. 확인일은 모두 2026-08-23이다.

### 논문·학회

- LLMLingua: https://arxiv.org/abs/2310.05736
- LongLLMLingua: https://arxiv.org/abs/2310.06839
- Prompt Compression in the Wild: https://arxiv.org/abs/2604.02985
- ACON: https://arxiv.org/abs/2510.00615
- Context Engineering Survey: https://arxiv.org/abs/2507.13334
- Lost in the Middle: https://aclanthology.org/2024.tacl-1.9/
- MemGPT: https://arxiv.org/abs/2310.08560
- LongMemEval: https://proceedings.iclr.cc/paper_files/paper/2025/file/d813d324dbf0598bbdc9c8e79740ed01-Paper-Conference.pdf
- MemBench: https://aclanthology.org/2025.findings-acl.989/
- MemoryAgentBench: https://arxiv.org/abs/2507.05257
- LongMemEval-V2: https://arxiv.org/abs/2605.12493
- RouteLLM: https://arxiv.org/abs/2406.18665
- DSPy: https://arxiv.org/abs/2310.03714
- MIPROv2: https://arxiv.org/abs/2406.11695
- Tool Attention: https://arxiv.org/abs/2604.21816
- Tool schema privacy disclosure: https://aclanthology.org/2026.privatenlp-main.1/
- PagedAttention/vLLM: https://arxiv.org/abs/2309.06180
- SGLang/RadixAttention: https://openreview.net/forum?id=VqkAKQibpq
- LMCache: https://arxiv.org/abs/2510.09665

### 공식 클라우드·상용 문서

- OpenAI prompt caching: https://developers.openai.com/api/docs/guides/prompt-caching
- OpenAI compaction: https://developers.openai.com/api/docs/guides/compaction
- OpenAI Tool Search: https://developers.openai.com/api/docs/guides/tools-tool-search
- OpenAI Prompt Optimizer: https://developers.openai.com/api/docs/guides/prompt-optimizer
- Anthropic prompt caching: https://platform.claude.com/docs/en/build-with-claude/prompt-caching
- Anthropic compaction: https://platform.claude.com/docs/en/build-with-claude/compaction
- Anthropic context editing: https://platform.claude.com/docs/en/build-with-claude/context-editing
- Anthropic Tool Search: https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-search-tool
- Anthropic tool-context guide: https://platform.claude.com/docs/en/agents-and-tools/tool-use/manage-tool-context
- Anthropic memory tool: https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool
- Gemini context caching: https://ai.google.dev/gemini-api/docs/caching
- Gemini API optimization: https://ai.google.dev/gemini-api/docs/optimization
- Amazon Bedrock prompt caching: https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html
- AWS AgentCore Harness: https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness.html
- AWS AgentCore release notes: https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/release-notes.html
- Microsoft Agent Framework Harness: https://learn.microsoft.com/en-us/agent-framework/concepts/harness
- OpenRouter routing: https://openrouter.ai/docs/guides/routing/provider-selection
- LiteLLM Router: https://docs.litellm.ai/docs/routing
- LangSmith Observability: https://docs.langchain.com/langsmith/observability
- Braintrust: https://www.braintrust.dev/docs
- Braintrust evaluation: https://www.braintrust.dev/docs/evaluate
- Zep overview: https://help.getzep.com/overview
- Zep graph: https://help.getzep.com/v2/understanding-the-graph

### 표준·OSS 공식 저장소/문서

- OpenTelemetry GenAI semantic conventions: https://github.com/open-telemetry/semantic-conventions-genai
- OpenTelemetry moved notice: https://opentelemetry.io/docs/specs/semconv/gen-ai/
- LLMLingua: https://github.com/microsoft/LLMLingua
- ACON: https://github.com/microsoft/ACON
- Letta: https://github.com/letta-ai/letta
- Letta docs: https://docs.letta.com/v1-sdk/concepts/stateful-agents
- LangGraph memory: https://docs.langchain.com/oss/python/langgraph/add-memory
- LongMemEval: https://github.com/xiaowu0162/LongMemEval
- MemEval: https://github.com/ProsusAI/MemEval
- RouteLLM: https://github.com/lm-sys/RouteLLM
- DSPy MIPROv2 docs: https://github.com/stanfordnlp/dspy/blob/main/docs/docs/api/optimizers/MIPROv2.md
- Langfuse: https://github.com/langfuse/langfuse
- Langfuse docs: https://langfuse.com/docs
- Phoenix: https://github.com/Arize-ai/phoenix
- Phoenix docs: https://arize.com/docs/phoenix
- vLLM automatic prefix caching: https://github.com/vllm-project/vllm/blob/main/docs/features/automatic_prefix_caching.md
- vLLM cache design/security: https://github.com/vllm-project/vllm/blob/main/docs/design/prefix_caching.md
- LMCache: https://github.com/LMCache/LMCache
- LMCache docs: https://docs.lmcache.ai/
- MCP progressive disclosure proposal: https://github.com/orgs/modelcontextprotocol/discussions/772
- Microsoft Agent Framework changelog: https://github.com/microsoft/agent-framework/blob/main/python/CHANGELOG.md
- Microsoft Orchard: https://github.com/microsoft/Orchard
- Pi agent loop: https://github.com/earendil-works/pi/blob/a1f955e9f47fd3379b44f4aace65ab916c80519a/packages/agent/src/agent-loop.ts#L289-L306
- Pi design choices: https://github.com/earendil-works/pi/blob/a1f955e9f47fd3379b44f4aace65ab916c80519a/packages/coding-agent/README.md#L498-L503
- Hermes prompt tiers: https://github.com/NousResearch/hermes-agent/blob/530028c213ae9eed5d7f1a826451e0edf24a11d2/agent/system_prompt.py#L341-L355
- Hermes context engine: https://github.com/NousResearch/hermes-agent/blob/530028c213ae9eed5d7f1a826451e0edf24a11d2/agent/context_engine.py#L215-L299
- Hermes progressive tool disclosure: https://github.com/NousResearch/hermes-agent/blob/530028c213ae9eed5d7f1a826451e0edf24a11d2/model_tools.py#L619-L646
- Hermes prompt persistence: https://github.com/NousResearch/hermes-agent/blob/530028c213ae9eed5d7f1a826451e0edf24a11d2/agent/conversation_loop.py#L809-L956
