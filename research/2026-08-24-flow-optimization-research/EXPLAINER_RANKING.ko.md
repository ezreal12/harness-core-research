# 129개 출처, 뭐부터 봐야 할까

이 문서는 "AI 에이전트 하네스" 리서치 프로젝트에서 수집한 129개 출처를 초보 개발자 관점에서 정리한 안내판입니다. 각 출처는 성숙도 단계(a~f)로 분류되어 있는데, 이 단계는 논문 아이디어 수준인지, 실험 코드인지, 아니면 지금 당장 프로덕션에 붙일 수 있는 정식 제품인지를 나타냅니다. 시간이 없다면 3번 섹션(지금 바로 써볼 수 있는 것)과 9번 섹션(딱 5개만 읽는다면)부터 읽으세요. 각 항목 옆에는 상세 설명 문서(explainer) 링크가 달려 있으니, 관심 가는 것만 클릭해서 깊이 들어가면 됩니다.

## 1. 단계별 분류표

| 단계 | 의미 | 개수 |
|---|---|---|
| f | 정식 GA 상용 제품 / 산업 표준 채택 | 16 |
| e | 베타·프리뷰 상용 기능 | 8 |
| d | 오픈소스 프로덕션급 | 28 |
| c | 오픈소스 프로젝트로 성장 중 | 38 |
| b | 연구용 프로토타입 코드 공개 | 22 |
| a | 아이디어·논문 제안 단계 | 17 |
| **합계** | | **129** |

**지금 당장 써볼 수 있는 것(d+e+f)은 총 52개**로, 전체의 약 40%입니다. 나머지 60%는 오픈소스로 자라는 중이거나(c: 38개), 연구 프로토타입이거나(b: 22개), 아직 논문 속 아이디어(a: 17개)입니다. 즉 "재미있어 보이지만 아직 못 쓴다"가 절반을 넘는다는 뜻이니, 프로덕션에 뭔가 붙이고 싶다면 3번 섹션부터, 트렌드를 미리 읽고 싶다면 5~6번 섹션을 보세요.

## 2. 지금 바로 써볼 수 있는 것 (상용 GA / 프로덕션급 OSS)

### f단계 — 정식 GA / 산업 표준 (16개)

- **AWS가 만든 '완제품 에이전트 실행 환경', Bedrock AgentCore Harness** — AWS의 관리형 에이전트 하네스, 전 리전 GA 출시 완료. [보기](./02-provider-runtime-context/explainer-006-bedrock-agentcore-harness.ko.md)
- **Claude API의 '도구 설명서 늦게 펼치기' 기능** — defer_loading이 캐시 안 깨고 도구 설명서를 늦게 로드하는 공식 API 규칙. [보기](./02-provider-runtime-context/explainer-007-claude-tool-reference.ko.md)
- **OpenAI의 '얼마나 깊게 생각할지' 조절 스위치** — OpenAI API에서 모델의 사고 깊이를 7단계로 조절하는 공식 파라미터. [보기](./02-provider-runtime-context/explainer-005-openai-reasoning-effort.ko.md)
- **OpenAI Responses API의 Compaction 기능** — OpenAI API의 긴 대화 자동 압축 기능(암호화 요약). [보기](./02-provider-runtime-context/explainer-003-openai-responses-compaction.ko.md)
- **에이전트를 위한 도구 설계 가이드 (Anthropic)** — Anthropic 공식 에이전트 도구 설계 실전 가이드. [보기](./02-provider-runtime-context/explainer-010-anthropic-writing-effective-tools.ko.md)
- **Helicone Sessions: LLM 호출들을 하나의 계보로 묶는 헤더 3종** — 헤더 3개로 LLM 호출을 트리 구조 계보로 묶는 관측 기능. [보기](./04-observability-replay/explainer-002-helicone-sessions-hierarchy.ko.md)
- **LangSmith 평가 시스템 (실험·데이터셋·온라인 평가)** — AI 답변 품질을 자동 채점·비교하는 LangChain의 상용 평가 SaaS. [보기](./04-observability-replay/explainer-008-langsmith-evaluation.ko.md)
- **LangSmith SDK의 실행 기록 조회 API** — LangChain의 상용 관측 서비스에서 실행 기록을 검색·재조회하는 SDK. [보기](./04-observability-replay/explainer-012-langsmith-sdk-runs-api.ko.md)
- **MCP(Model Context Protocol) 표준 명세** — AI가 외부 도구·데이터에 연결하는 공통 통신 규칙 명세. [보기](./07-standardization-interop/explainer-001-mcp-spec-2025-06-18.ko.md)
- **MCP: AI 앱과 외부 도구를 잇는 표준 연결 규격** — AI 앱과 외부 도구를 잇는 오픈 표준 통신 규격. [보기](./07-standardization-interop/explainer-002-mcp-architecture-concepts.ko.md)
- **A2A: 서로 다른 회사가 만든 AI 에이전트끼리 대화하는 공용 규칙** — 구글 시작, 리눅스재단이 관리하는 에이전트간 통신 표준 규격. [보기](./07-standardization-interop/explainer-004-a2a-specification.ko.md)
- **A2A: 에이전트끼리 대화하게 해주는 구글의 통신 규격** — 에이전트 간 통신 표준, 2026년 리눅스재단 v1.0로 150+ 조직 채택. [보기](./07-standardization-interop/explainer-005-a2a-google-launch-announcement.ko.md)
- **AI 에이전트 통신 표준의 통합: ACP가 A2A에 흡수되다** — IBM의 ACP가 구글 주도 A2A에 흡수돼 리눅스재단 단일표준화. [보기](./07-standardization-interop/explainer-006-a2a-lf-acp-merger.ko.md)
- **AWS AgentCore의 에이전트 관측성 기능** — AWS AgentCore가 OTEL 호환 관측 데이터를 제공하는 GA 서비스. [보기](./07-standardization-interop/explainer-010-aws-bedrock-agentcore-observability.ko.md)
- **OWASP LLM 보안 취약점 Top 10** — LLM 앱 대표 보안취약점 10가지를 정리한 업계표준 문서. [보기](./09-privacy-injection/explainer-010-owasp-llm01.ko.md)
- **RULER: 긴 문맥 LLM의 '진짜 실력' 측정기** — 장문맥 LLM의 실제 성능을 재는 NVIDIA의 표준 벤치마크. [보기](./12-context-compression-algorithms/explainer-011-ruler-nvidia.ko.md)

### e단계 — 베타·프리뷰 상용 기능 (8개)

- **Claude의 '도구 다이어트' 3종 세트** — Claude API 도구 컨텍스트 절감 베타 기능 3종. [보기](./02-provider-runtime-context/explainer-001-anthropic-advanced-tool-use.ko.md)
- **AI 에이전트를 위한 컨텍스트 관리 가이드** — 에이전트 컨텍스트 관리 가이드, 핵심 기능은 API 베타 제공. [보기](./02-provider-runtime-context/explainer-002-anthropic-context-engineering.ko.md)
- **구글의 AI 에이전트용 장기 기억 저장소** — 구글 클라우드의 AI 에이전트 장기 메모리 관리형 서비스(프리뷰). [보기](./02-provider-runtime-context/explainer-004-google-memory-bank.ko.md)
- **AWS Bedrock의 Claude 도구 사용 컨텍스트 관리 베타 기능들** — AWS Bedrock의 Claude 도구 자동 컨텍스트 정리 베타 기능 모음. [보기](./02-provider-runtime-context/explainer-008-bedrock-claude-tool-use.ko.md)
- **OpenAI의 압축(Compaction)과 기억(Memory) 역할 분담** — OpenAI SDK의 압축·기억 기능 분담을 보여주는 공식 실습 예제. (판정 근거: confidence low, 7번 섹션 참고) [보기](./02-provider-runtime-context/explainer-011-openai-cookbook-reliable-agents.ko.md)
- **에이전트 스스로 기억을 관리하는 방법 (Patronus AI 가이드)** — 에이전트 메모리 관리법 정리 + LangGraph 예시 + Percival 관측 도구 소개. (판정 근거: confidence low, 7번 섹션 참고) [보기](./06-memory-systems/explainer-011-agentic-memory-patronus.ko.md)
- **PromptGuard의 프롬프트 인젝션 탐지 자체 벤치마크** — 벤더가 자사 인젝션 탐지기를 8개 데이터셋으로 자체 평가한 블로그. (판정 근거: confidence low, 7번 섹션 참고) [보기](./09-privacy-injection/explainer-011-promptguard-benchmark.ko.md)
- **Anthropic의 '컨텍스트 엔지니어링' 실무 가이드** — Anthropic 실전 가이드, 일부 기능은 베타·일부는 이미 출시됨. [보기](./12-context-compression-algorithms/explainer-002-anthropic-effective-context-engineering.ko.md)

### d단계 — 오픈소스 프로덕션급 (28개)

- **Pi: 내 맘대로 조립하는 AI 코딩 에이전트 툴킷** — 조립형 오픈소스 AI 코딩 에이전트 하네스, 별 9.6만개. [보기](./01-oss-harness-internals/explainer-002-pi-dev-official-site.ko.md)
- **OpenHands의 이벤트 기록 시스템** — AI 코딩 에이전트의 행동을 이벤트로 기록·LLM 메시지로 변환하는 설계. [보기](./01-oss-harness-internals/explainer-009-openhands-events-arch.ko.md)
- **OpenHands가 코드 구조를 갈아엎은 이유: v0에서 v1으로** — AI 코딩 에이전트가 메시지 배선 구조를 통째로 다시 짠 이야기. [보기](./01-oss-harness-internals/explainer-010-openhands-path-to-v1.ko.md)
- **AutoGen의 '대화로 컨텍스트 조립하기' 방식** — MS의 멀티에이전트 대화 프레임워크, 현재 유지보수 모드. [보기](./01-oss-harness-internals/explainer-011-autogen-agent-chat.ko.md)
- **CrewAI의 작업 실행 순서 관리 기능 (Process)** — CrewAI 팀 작업 순서와 컨텍스트 전달 방식(Sequential/Hierarchical). [보기](./01-oss-harness-internals/explainer-012-crewai-processes.ko.md)
- **AI 에이전트 로그를 위한 공통 이름표 규격, OpenInference** — LLM/도구 호출 로그 필드명을 통일하는 오픈소스 규격. [보기](./04-observability-replay/explainer-003-openinference-semantic-conventions.ko.md)
- **OpenInference: AI 에이전트 동작을 기록하는 공용 트레이스 규격** — LLM/에이전트 동작을 OTel 형식으로 기록하는 공용 규격. [보기](./04-observability-replay/explainer-004-openinference-spec-overview.ko.md)
- **Arize Phoenix의 Span Replay — LLM 호출 재실행 디버깅** — LLM 호출 기록을 추적하고 재실행하는 오픈소스 관측 플랫폼. [보기](./04-observability-replay/explainer-010-phoenix-tracing-replay-features.ko.md)
- **Arize Phoenix의 LLM 트레이싱 개념 (Span·Trace·Project)** — LLM 앱 실행 기록을 Span/Trace로 시각화하는 OSS 관측 도구. [보기](./04-observability-replay/explainer-011-phoenix-tracing-span-concepts.ko.md)
- **AI 에이전트 하네스 9종 비교 리포트** — 9개 코딩 에이전트 하네스를 실무 경험으로 비교한 컨설팅사 블로그. [보기](./05-evaluation-benchmarks/explainer-005-winder-ai-comparison.ko.md)
- **Mem0의 AI 에이전트 메모리 2026 벤치마크 리포트** — Mem0가 자사 메모리 벤치마크 성적을 발표한 벤더 블로그. [보기](./06-memory-systems/explainer-004-state-of-agent-memory-2026.ko.md)
- **AI 에이전트를 위한 기억 꺼내오기 전략 5가지** — Mem0가 정리한 에이전트 메모리 검색 5전략+실패패턴. [보기](./06-memory-systems/explainer-009-memory-retrieval-strategies.ko.md)
- **MCP(모델 컨텍스트 프로토콜) 발표** — AI-외부도구 연결을 표준화한 Anthropic의 오픈소스 프로토콜. [보기](./07-standardization-interop/explainer-003-mcp-anthropic-announcement-2024.ko.md)
- **AutoGen의 '업무 인계(Handoff)' 패턴** — 대화기록 통째로 넘겨 다른 에이전트에 위임하는 오픈소스 패턴. [보기](./08-subagent-delegation/explainer-001-autogen-handoffs.ko.md)
- **AutoGen의 Swarm — 에이전트끼리 서로 일을 넘겨주는 기능** — AI 에이전트들이 대화 기록 공유하며 서로 작업을 넘기는 오픈소스 기능. [보기](./08-subagent-delegation/explainer-002-autogen-swarm.ko.md)
- **OpenAI 에이전트 SDK의 '업무 넘기기' 기능(Handoffs)** — 에이전트 간 대화를 넘기고 이력을 필터링하는 OpenAI 오픈소스 SDK 기능. [보기](./08-subagent-delegation/explainer-003-openai-agents-sdk-handoff.ko.md)
- **LangGraph의 서브그래프: 부모-자식 에이전트 상태 연결 규칙** — 부모-자식 그래프 간 상태 공유 규칙을 정한 LangGraph 공식 기능. [보기](./08-subagent-delegation/explainer-005-langgraph-subgraphs.ko.md)
- **CrewAI의 에이전트 위임 스위치** — 에이전트 간 작업 위임을 켜는 CrewAI의 플래그 하나. [보기](./08-subagent-delegation/explainer-010-crewai-delegation.ko.md)
- **마이크로소프트의 개인정보 자동 탐지·삭제 도구, Presidio** — 텍스트·이미지에서 개인정보를 자동 탐지·마스킹하는 MS 오픈소스 툴킷. [보기](./09-privacy-injection/explainer-003-presidio.ko.md)
- **프롬프트 인젝션 탐지기 성적표, PINT 벤치마크** — 프롬프트 인젝션 탐지 필터를 시험하는 공개 벤치마크(현재 archived). [보기](./09-privacy-injection/explainer-004-lakera-pint.ko.md)
- **프롬프트를 2~5배 압축해주는 AI 압축기, LLMLingua-2** — 긴 프롬프트를 2~5배 압축하는 마이크로소프트의 오픈소스 AI 모델. [보기](./12-context-compression-algorithms/explainer-004-llmlingua-2-data-distillation.ko.md)
- **LongLLMLingua: 긴 문서를 압축해서 AI에게 던져주는 기술** — 질문 관련 부분만 남기고 재배치해 압축하는 MS 오픈소스 라이브러리. [보기](./12-context-compression-algorithms/explainer-005-longllmlingua-long-context.ko.md)
- **마이크로소프트의 프롬프트 압축기 LLMLingua** — 프롬프트를 최대 20배 줄이는 MS 오픈소스 압축 도구. [보기](./12-context-compression-algorithms/explainer-008-microsoft-llmlingua-repo.ko.md)
- **vLLM의 자동 접두사 캐싱** — vLLM 내장 접두사 캐시 재사용 알고리즘 공식 문서. [보기](./13-kv-cache-workflow/explainer-002-vllm-prefix-caching-design.ko.md)
- **겹치는 프롬프트를 자동으로 재활용해주는 SGLang의 RadixAttention** — 프롬프트 앞부분 겹침을 자동 재사용하는 SGLang 캐시 알고리즘. [보기](./13-kv-cache-workflow/explainer-003-sglang-radixattention.ko.md)
- **Mooncake: 캐시를 저장소에 나눠 담아 LLM 서빙을 빠르게 하는 아키텍처** — KV 캐시를 CPU/SSD로 분산시켜 처리량을 높인 Kimi 서빙 아키텍처. [보기](./13-kv-cache-workflow/explainer-004-mooncake-paper.ko.md)
- **vLLM 접두사 캐싱, 여러 테넌트가 몰릴 때 실제로 얼마나 도움될까** — vLLM 접두사 캐싱을 실서비스에 켜본 운영 후기. [보기](./13-kv-cache-workflow/explainer-006-devto-multitenant-vllm.ko.md)
- **AI 에이전트를 위한 KV 캐시 운영 가이드** — vLLM·SGLang 캐시 기능으로 GPU 비용 절감하는 운영 가이드. [보기](./13-kv-cache-workflow/explainer-008-spheron-context-engineering.ko.md)

## 3. 오픈소스로 크고 있는 것 (c단계, 38개)

아직 1.0 딱지가 붙지 않았거나 사양이 확정되지 않은, 그러나 실제로 돌아가는 코드가 있는 프로젝트들입니다.

- **Pi 코딩 에이전트의 '시스템 프롬프트 조립기'** — 코딩 에이전트가 LLM 지시문을 순서대로 조립하는 함수. [보기](./01-oss-harness-internals/explainer-001-pi-system-prompt-code.ko.md)
- **Hermes-Agent의 프롬프트 캐시 보존 규칙** — 캐시 깨짐 막으려 스킬은 시스템 아닌 사용자 메시지로 주입. [보기](./01-oss-harness-internals/explainer-003-hermes-agents-md.ko.md)
- **Hermes 에이전트의 대화 압축·캐싱 시스템** — 긴 대화를 4단계로 자동 요약·압축하는 Hermes 내장 기능. [보기](./01-oss-harness-internals/explainer-004-hermes-context-compression.ko.md)
- **LangChain의 'Deep Agents' 에이전트 하네스** — 파일시스템·서브에이전트 내장한 LangChain 오픈소스 에이전트 하네스. [보기](./01-oss-harness-internals/explainer-006-deepagents-overview.ko.md)
- **LangChain Deep Agents의 컨텍스트 관리 시스템** — 토큰 임계값 기반 자동 오프로딩·서브에이전트 격리·요약 시스템. [보기](./01-oss-harness-internals/explainer-007-deepagents-context-engineering.ko.md)
- **LangChain의 완제품형 에이전트 뼈대, Deep Agents** — 파일시스템·서브에이전트 내장된 LangChain의 에이전트 조립 패키지. [보기](./01-oss-harness-internals/explainer-008-deepagents-github-readme.ko.md)
- **OpenAI 에이전트 SDK의 대화 기억 장치, Session** — OpenAI SDK의 대화 기록 자동 저장·압축 기능, 0.x 버전 활발히 개발 중. [보기](./02-provider-runtime-context/explainer-009-openai-agents-sessions.ko.md)
- **LLM 호출 기록을 위한 표준 이름표 사전** — OTel의 GenAI 호출 로그 속성 이름 표준 사전. [보기](./04-observability-replay/explainer-001-otel-genai-attribute-registry.ko.md)
- **MCP 통신을 관측하기 위한 이름표 규칙 (OTel MCP 속성)** — MCP 호출을 OTel 로그에 표준 이름표로 기록하는 규칙집. [보기](./04-observability-replay/explainer-005-otel-mcp-attributes.ko.md)
- **AI 에이전트를 위한 관측 로그 표준안 (OTel GenAI Agent Spans)** — 에이전트 로그 기록 양식을 정하는 OTel 공식 개발중 규격. [보기](./04-observability-replay/explainer-006-otel-genai-agent-spans.ko.md)
- **AI 에이전트 로그를 남기는 두 가지 규격, OpenInference와 OTel GenAI** — 에이전트 트레이싱 표준 두 개(OpenInference vs OTel GenAI) 비교. [보기](./04-observability-replay/explainer-007-openinference-vs-otel-genai.ko.md)
- **OpenLLMetry — AI 앱을 위한 표준 관측 SDK** — OTel 표준으로 LLM 앱 호출을 자동 트레이싱하는 오픈소스 SDK. [보기](./04-observability-replay/explainer-009-openllmetry-traceloop.ko.md)
- **AI 에이전트 서빙 속도를 재는 새 저울, AgentX** — 에이전트 트래픽 처리 속도·캐시효율·비용을 재는 오픈 벤치마크. [보기](./05-evaluation-benchmarks/explainer-003-agentic-benchmark-inferencex.ko.md)
- **PawBench: 모델과 하네스를 같이 채점하는 벤치마크** — 모델+하네스 조합 성능을 27가지 격자로 채점하는 오픈소스 벤치마크. [보기](./05-evaluation-benchmarks/explainer-004-pawbench.ko.md)
- **AI 코딩 에이전트를 위한 '하네스 튜닝' 실험기** — 프롬프트·미들웨어 튜닝으로 에이전트 벤치마크 52.8%→66.5% 개선. [보기](./05-evaluation-benchmarks/explainer-006-langchain-harness-engineering.ko.md)
- **Inspect AI: AI 모델 채점용 오픈소스 도구** — 영국 AI안전연구소가 만든 AI 답변 자동채점 오픈소스 도구. [보기](./05-evaluation-benchmarks/explainer-009-inspect-ai.ko.md)
- **MemGPT: LLM을 위한 '가상 메모리' 논문** — LLM 컨텍스트를 OS 가상메모리처럼 계층 관리하는 논문. [보기](./06-memory-systems/explainer-001-memgpt-paper.ko.md)
- **Letta — 스스로 기억을 관리하는 AI 에이전트 플랫폼** — MemGPT를 상용 오픈소스 제품으로 키운 기억 관리 에이전트 플랫폼. [보기](./06-memory-systems/explainer-003-letta-platform.ko.md)
- **AI 메모리 시스템 큐레이션 목록** — AI 메모리 기술 분류·시스템 정리 GitHub 목록. [보기](./06-memory-systems/explainer-007-awesome-ai-memory.ko.md)
- **AI 에이전트 메모리 프레임워크 7종 비교 (Cognee 블로그)** — 7개 오픈소스 AI 메모리 프레임워크를 비교한 벤더 블로그. (판정 근거: confidence low) [보기](./06-memory-systems/explainer-010-persistent-memory-comparison.ko.md)
- **OpenTelemetry의 'AI 로그 항목 이름표' 표준** — AI 로그에 공통 이름표를 붙이는 OTel 속성 표준, 아직 Development 단계. [보기](./07-standardization-interop/explainer-007-opentelemetry-genai-attributes-registry.ko.md)
- **OpenTelemetry의 'AI 로그 공통 규격' 저장소** — AI 로그 필드명을 통일하는 표준 규칙집, 아직 실험 단계. [보기](./07-standardization-interop/explainer-008-opentelemetry-genai-conventions-repo.ko.md)
- **OpenInference: AI 앱을 위한 트레이싱 용어 사전** — LLM/에이전트 트레이스 이름표를 통일하는 OTel 확장 스펙. [보기](./07-standardization-interop/explainer-009-openinference-readme.ko.md)
- **LangGraph 서브그래프 상태 전달 버그** — 서브그래프→부모 상태 전달 기능이 추가됐다가 롤백된 사례. [보기](./08-subagent-delegation/explainer-006-langgraph-command-parent.ko.md)
- **OpenHands SDK의 '작업 위임' 도구** — 메인 에이전트가 도구 하나로 서브에이전트에 작업 병렬 위임. [보기](./08-subagent-delegation/explainer-007-openhands-delegation.ko.md)
- **OpenHands SDK의 서브에이전트 위임 도구** — 메인 에이전트가 도구 하나로 하위 에이전트에 작업을 위임하는 오픈소스 구현. [보기](./08-subagent-delegation/explainer-008-openhands-sdk-paper.ko.md)
- **Strands의 스웜(Swarm) 멀티 에이전트 패턴** — AWS 에이전트 SDK의 자율 협업(핸드오프) 패턴. [보기](./08-subagent-delegation/explainer-009-strands-swarm.ko.md)
- **마이크로소프트 Agent Framework의 '하네스'와 백그라운드 에이전트** — MS 에이전트 프레임워크의 하위 에이전트 위임 기능, 아직 실험적. [보기](./08-subagent-delegation/explainer-011-microsoft-agent-framework-harness.ko.md)
- **AI 탈옥 공격을 측정하는 표준 시험지, JailbreakBench** — 탈옥 공격·방어를 같은 조건에서 비교하는 공개 벤치마크. [보기](./09-privacy-injection/explainer-001-jailbreakbench.ko.md)
- **AgentDojo: AI 에이전트 해킹 시험장** — AI 에이전트의 프롬프트 인젝션 취약성을 채점하는 벤치마크. [보기](./09-privacy-injection/explainer-002-agentdojo.ko.md)
- **AdvBench: AI를 '탈옥'시키는 공격 문구 자동 생성 도구** — AI 탈옥 공격 문구 자동 생성 및 유해 질문 벤치마크. [보기](./09-privacy-injection/explainer-008-advbench.ko.md)
- **LLMLingua: 프롬프트를 압축해서 AI를 더 빠르고 싸게 만드는 방법** — 프롬프트 토큰을 최대 20배 압축하는 MS 오픈소스 알고리즘. [보기](./12-context-compression-algorithms/explainer-003-llmlingua-prompt-compression.ko.md)
- **LongBench v2: 긴 문서 이해력 시험지** — AI의 초장문 이해력을 재는 503문항 객관식 벤치마크. [보기](./12-context-compression-algorithms/explainer-007-longbench-v2.ko.md)
- **여러 GPU 서버에 흩어진 캐시를 정확히 찾아주는 스케줄러 (llm-d)** — vLLM 분산 캐시 위치를 추적해 요청을 정확히 라우팅하는 CNCF 샌드박스 프로젝트. [보기](./13-kv-cache-workflow/explainer-005-llmd-kvcache-wins.ko.md)
- **llm-d: 여러 GPU 서버에 걸친 분산 추론 오케스트레이터** — 쿠버네티스용 vLLM 분산 캐시/라우팅 오케스트레이션 오픈소스 스택. [보기](./13-kv-cache-workflow/explainer-007-llmd-readme-architecture.ko.md)
- **Ray Serve의 접두사 인식 라우터** — 캐시 있는 서버로 요청 보내는 Ray Serve 라우터, 아직 alpha. [보기](./13-kv-cache-workflow/explainer-009-ray-prefix-aware-routing.ko.md)
- **KV 캐시 기술의 다섯 시대** — KV 캐시 기술 진화를 5시대로 정리한 Modular 블로그. [보기](./13-kv-cache-workflow/explainer-011-modular-five-eras.ko.md)
- **llm-d의 '캐시를 아는' 요청 라우팅** — GPU 서버간 KV캐시 재사용을 고려해 요청을 분배하는 라우팅 기능. [보기](./13-kv-cache-workflow/explainer-012-llmd-routing-step1.ko.md)

## 4. 아직 실험/프로토타입 단계인 것 (b단계, 22개)

논문과 함께 코드가 공개됐지만, 프로덕션에 바로 붙이기엔 아직 이른 것들입니다. 아이디어를 훔쳐서 자기 프로젝트에 응용하기 좋은 단계입니다.

- **마이크로소프트 오차드(Orchard) — AI 에이전트 훈련용 공용 놀이터** — AI 에이전트 훈련용 쿠버네티스 샌드박스 오픈소스. [보기](./01-oss-harness-internals/explainer-005-orchard-readme.ko.md)
- **ACON: AI 에이전트의 기억을 요약해주는 압축기** — 에이전트 컨텍스트를 자연어로 압축하는 MS 연구 코드. [보기](./03-flow-optimization-papers/explainer-001-acon-context-compression.ko.md)
- **하네스별 AI 에이전트 성능 비교 벤치마크** — 모델+하네스 조합 성능을 실측한 최초 진단 벤치마크. [보기](./03-flow-optimization-papers/explainer-002-harness-bench-atlas.ko.md)
- **하네스를 6개 손잡이로 쪼갠 실험, MemoHarness** — 하네스 6차원+경험은행으로 자동 설정 조정하는 연구 프로젝트. [보기](./03-flow-optimization-papers/explainer-005-memoharness-dimensions.ko.md)
- **AgentLeak: 멀티 에이전트의 숨은 정보 유출 측정 벤치마크** — 멀티 에이전트 내부 통신의 정보유출을 재는 벤치마크+코드. [보기](./03-flow-optimization-papers/explainer-011-agentleak-internal-channel.ko.md)
- **Life-Harness: 모델은 그대로 두고 '하네스'만 진화시키기** — 실패 패턴을 재사용 규칙으로 바꿔 하네스만 진화시키는 연구 코드. [보기](./03-flow-optimization-papers/explainer-012-life-harness-runtime-adaptation.ko.md)
- **표기법이 정말 중요한가? TOON/TRON vs JSON 벤치마크 연구** — 에이전트 도구호출에서 TOON/TRON 압축포맷의 토큰-정확도 트레이드오프 실측. [보기](./05-evaluation-benchmarks/explainer-002-notation-matters.ko.md)
- **코딩 에이전트용 토큰 절약 중간 계층, ContextSniper** — Claude Code 등 에이전트-저장소 사이에서 토큰 절약하는 연구 프로토타입. [보기](./05-evaluation-benchmarks/explainer-007-contextsniper.ko.md)
- **PrivacyLens: AI 에이전트의 '입 조심' 테스트** — AI 에이전트의 개인정보 누설 여부를 재는 벤치마크. [보기](./05-evaluation-benchmarks/explainer-008-privacylens.ko.md)
- **경험을 기억해서 스스로 설정을 바꾸는 AI 에이전트, MemoHarness** — 과거 실행 경험으로 하네스 설정을 자동 조정하는 연구 논문+실험코드. [보기](./06-memory-systems/explainer-002-memoharness-paper.ko.md)
- **에이전트 메모리 시스템, 아직 정답은 없다는 연구** — 12개 메모리 시스템 비교, 만능 정답은 없다는 벤치마크 논문. [보기](./06-memory-systems/explainer-006-agent-native-memory-ready.ko.md)
- **OpenAI Swarm: 에이전트끼리 '넘기기'를 실험한 교육용 코드** — 에이전트 핸드오프를 실험한 OpenAI의 교육용 파이썬 코드. [보기](./08-subagent-delegation/explainer-004-openai-swarm.ko.md)
- **AutoGen에는 '공유 상태' 기능이 없다는 커뮤니티 토론** — AutoGen 공유상태 부재를 메운 커뮤니티 패턴 3종 토론. [보기](./08-subagent-delegation/explainer-012-autogen-shared-state-discussion.ko.md)
- **가짜 시스템 프롬프트로 진짜를 지키는 기술, ProxyPrompt** — 가짜 시스템 프롬프트로 진짜 지시문 탈취를 막는 방어 논문. [보기](./09-privacy-injection/explainer-005-proxyprompt.ko.md)
- **StruQ: 명령어와 데이터를 물리적으로 분리하는 방어 기법** — 모델을 재학습해 명령어와 데이터를 구조적으로 분리하는 프롬프트 주입 방어 연구. [보기](./09-privacy-injection/explainer-006-struq.ko.md)
- **Tensor Trust: 게임으로 모은 프롬프트 인젝션 공격 12만 건** — 게임으로 모은 인간 제작 프롬프트 인젝션 공격/방어 데이터셋. [보기](./09-privacy-injection/explainer-007-tensor-trust.ko.md)
- **RedBench: LLM 안전성 테스트를 위한 통합 문제집** — 37개 레드팀 데이터셋을 통합한 2.9만 문항 벤치마크. [보기](./09-privacy-injection/explainer-012-redbench.ko.md)
- **중간에 낀 정보는 AI가 놓친다: Lost in the Middle 연구** — 긴 문서 중간 정보를 AI가 잘 놓친다는 걸 증명한 논문+벤치마크 코드. [보기](./12-context-compression-algorithms/explainer-001-lost-in-the-middle.ko.md)
- **컨텍스트 로트 (Context Rot) 연구 보고서** — 긴 입력일수록 LLM 성능이 고르지 않게 떨어짐을 증명한 Chroma 보고서. [보기](./12-context-compression-algorithms/explainer-010-context-rot-anthropic.ko.md)
- **긴 문맥 AI의 '눈치' 시험, NoLiMa** — 단어 매칭 없이 의미 추론으로 긴 문맥을 검색하는지 측정하는 벤치마크. [보기](./12-context-compression-algorithms/explainer-012-nolima-adobe.ko.md)
- **멀티 에이전트용 KV 캐시 관리 알고리즘, KVFlow** — 에이전트 워크플로우 순서를 그래프로 읽어 KV캐시를 관리하는 NeurIPS 논문. [보기](./13-kv-cache-workflow/explainer-001-kvflow-paper.ko.md)
- **CacheGen: KV 캐시를 압축해서 빠르게 전송하는 기법** — KV 캐시를 3~4배 압축해 전송하는 SIGCOMM'24 알고리즘+실험 코드. [보기](./13-kv-cache-workflow/explainer-010-cachegen-paper.ko.md)

## 5. 아직 아이디어·논문 단계인 것 (a단계, 17개)

코드가 없거나 미공개인, 순수하게 아이디어와 실험 결과만 있는 논문들입니다. `usable_now`가 대부분 false로 표시되어 있으니, 지금 뭔가를 만들 재료라기보다는 "앞으로 이런 문제의식이 중요해질 것"이라는 신호로 읽는 게 맞습니다.

- **인과추론으로 헛걸음을 줄이는 CHILL-Harness** — 불필요한 에이전트 단계를 인과추론으로 걸러내는 하네스 논문. [보기](./03-flow-optimization-papers/explainer-003-chill-harness-counterfactual.ko.md)
- **실패 기록으로 AI 하네스를 스스로 고치는 HarnessFix** — 실패 로그로 AI 하네스 결함을 진단·수리하는 논문 제안. [보기](./03-flow-optimization-papers/explainer-004-harnessfix-trace-ir.ko.md)
- **AI 에이전트 비교할 때 '하네스'도 같이 공개하라는 논문** — 하네스 차이가 모델보다 성능에 더 영향 크다는 주장. [보기](./03-flow-optimization-papers/explainer-006-stop-comparing-harness-disclosure.ko.md)
- **코드를 에이전트 하네스로 보는 관점 정리 논문** — 42인 공저 서베이 논문, 코드 자체를 에이전트 실행 기반으로 보는 분류체계 제시. [보기](./03-flow-optimization-papers/explainer-007-code-as-agent-harness.ko.md)
- **AutoHarness: 반칙하는 AI를 스스로 고치는 하네스 자동 생성기** — LLM이 반칙 막는 코드를 스스로 짜게 한 논문. [보기](./03-flow-optimization-papers/explainer-008-autoharness-code-synthesis.ko.md)
- **AI 에이전트를 위한 '녹화-재생' 도구, agrepl** — 에이전트-API 통신을 녹화해 격리 환경서 재생하는 논문 제안 도구. (판정 근거: confidence low) [보기](./03-flow-optimization-papers/explainer-009-deterministic-replay-agrepl.ko.md)
- **AI 에이전트는 전기를 얼마나 먹을까 - 인프라 관점 실측 논문** — AI 에이전트 자원·전력·지연 비용을 실측한 첫 인프라 논문. [보기](./03-flow-optimization-papers/explainer-010-cost-of-dynamic-reasoning.ko.md)
- **AI 에이전트의 '도구 사용 결정'을 뇌 스캔하듯 들여다보는 연구** — 에이전트 도구 사용 결정을 SAE로 사전 감지하는 프리프린트 논문. [보기](./04-observability-replay/explainer-013-beyond-black-box-interpretability.ko.md)
- **AI 캐싱 전략, 뭐가 제일 이득일까 – PwC의 실측 비교 연구** — PwC가 4가지 캐싱 전략을 500회 실험으로 비교한 arXiv 논문. [보기](./05-evaluation-benchmarks/explainer-001-dont-break-the-cache.ko.md)
- **AI 에이전트 벤치마크의 사각지대** — 벤치마크가 놓치는 지연·비용 격차를 정리한 가이드글. (판정 근거: confidence low) [보기](./05-evaluation-benchmarks/explainer-010-redis-where-benchmarks-fall-short.ko.md)
- **AI 평가(eval)가 새로운 '컴퓨트 병목'이 되고 있다는 진단** — AI 시험(평가) 비용이 학습 비용만큼 커졌다는 데이터 진단. [보기](./05-evaluation-benchmarks/explainer-011-eval-cost-bottleneck.ko.md)
- **코딩 에이전트의 '턴 제한' 전략 연구** — 에이전트 턴 수 제한으로 비용 최대 68% 절감, ICSE'26 논문. [보기](./05-evaluation-benchmarks/explainer-012-token-efficient-swe-bench-noted.ko.md)
- **AI 에이전트 메모리 지형도 서베이 논문** — 47인 공저, AI 에이전트 메모리 분류체계를 제안한 서베이 논문. [보기](./06-memory-systems/explainer-005-memory-age-of-ai-agents.ko.md)
- **xMemory: AI 에이전트 기억을 '먼저 쪼개고 나중에 묶는' 방법** — 기억을 먼저 쪼개고 나중에 묶는 에이전트 메모리 검색 논문. [보기](./06-memory-systems/explainer-008-xmemory-beyond-rag.ko.md)
- **LLM 트레이싱에 숨어있는 개인정보 유출 위험** — LLM 로그에 개인정보가 새는 위험과 기존 마스킹법을 정리한 블로그 글. (판정 근거: confidence low) [보기](./09-privacy-injection/explainer-009-protectai-pii-tracing.ko.md)
- **변하는 환경에서도 학습하는 '슬라이딩 윈도우' 알고리즘 논문** — 비정상 MDP에서 슬라이딩 윈도우 전략의 리그렛을 증명한 2018 이론 논문. [보기](./12-context-compression-algorithms/explainer-006-sliding-window-mdp.ko.md)
- **AI가 긴 글 중간 내용을 놓치는 이유를 수학으로 보정하기** — 긴 문맥 중간 소실 편향을 수식으로 보정하는 논문, 코드 미공개. [보기](./12-context-compression-algorithms/explainer-009-found-in-the-middle-calibration.ko.md)

## 6. 판정 근거가 불충분했던 항목

아래 7개 항목은 요약 에이전트가 `confidence: low`로 표시했습니다. 즉 원문 자체가 불명확하거나(벤더 블로그가 근거를 충분히 안 밝힌 경우 등), 요약 에이전트가 이차 자료만 보고 판단했을 가능성이 있습니다. 이 문서의 분류표만 믿지 말고, 실제로 인용하거나 의사결정에 쓰려면 반드시 원문을 직접 확인하세요.

- **OpenAI의 압축(Compaction)과 기억(Memory) 역할 분담** (e단계) — [보기](./02-provider-runtime-context/explainer-011-openai-cookbook-reliable-agents.ko.md)
- **AI 에이전트를 위한 '녹화-재생' 도구, agrepl** (a단계) — [보기](./03-flow-optimization-papers/explainer-009-deterministic-replay-agrepl.ko.md)
- **AI 에이전트 벤치마크의 사각지대** (a단계) — [보기](./05-evaluation-benchmarks/explainer-010-redis-where-benchmarks-fall-short.ko.md)
- **AI 에이전트 메모리 프레임워크 7종 비교 (Cognee 블로그)** (c단계) — [보기](./06-memory-systems/explainer-010-persistent-memory-comparison.ko.md)
- **에이전트 스스로 기억을 관리하는 방법 (Patronus AI 가이드)** (e단계) — [보기](./06-memory-systems/explainer-011-agentic-memory-patronus.ko.md)
- **LLM 트레이싱에 숨어있는 개인정보 유출 위험** (a단계) — [보기](./09-privacy-injection/explainer-009-protectai-pii-tracing.ko.md)
- **PromptGuard의 프롬프트 인젝션 탐지 자체 벤치마크** (e단계) — [보기](./09-privacy-injection/explainer-011-promptguard-benchmark.ko.md)

파싱 실패로 완전히 누락된 항목은 0개였습니다. 즉 129개 전부 위 목록 어딘가에 포함되어 있습니다.

## 7. 축(axis)별 요약

- **01. OSS 하네스 내부 구조** — 가장 성숙한 것은 OpenHands·AutoGen·CrewAI 같은 d단계 오픈소스 하네스(실제 이벤트 시스템, 실행 순서 로직이 코드로 존재). 가장 초기 단계는 마이크로소프트 Orchard(b단계) — 아직 연구용 쿠버네티스 샌드박스 수준입니다.
- **02. 프로바이더 런타임 컨텍스트 기능** — 가장 성숙한 것은 AWS Bedrock AgentCore Harness, OpenAI reasoning effort 같은 f단계 GA 기능. 가장 초기 단계는 OpenAI Agents SDK의 Session(c단계) — 아직 0.x 버전으로 활발히 바뀌는 중입니다.
- **03. 플로우 최적화 논문** — 이 축은 전체적으로 미성숙해서, 가장 성숙해도 b단계(ACON, MemoHarness 같은 연구 코드)에 그칩니다. 가장 초기 단계는 코드조차 없는 순수 논문 제안들(HarnessFix, AutoHarness 등 a단계 7개)입니다.
- **04. 관측성·재생** — 가장 성숙한 것은 Helicone Sessions, LangSmith 같은 f단계 상용 SaaS. 가장 초기 단계는 SAE로 에이전트의 도구 사용 결정을 해석하려는 프리프린트 논문(a단계, beyond-black-box-interpretability)입니다.
- **05. 평가·벤치마크** — 가장 성숙한 것은 실무 컨설팅사가 9개 하네스를 비교한 Winder.ai 리포트(d단계). 가장 초기 단계는 PwC의 캐싱 전략 비교 논문(a단계) — 아직 재현 코드가 없습니다.
- **06. 메모리 시스템** — 가장 성숙한 것은 Mem0의 벤치마크 리포트, 메모리 검색 전략 가이드(d단계). 가장 초기 단계는 47인 공저의 메모리 서베이 논문(a단계) — 분류체계만 제안한 상태입니다.
- **07. 표준화·상호운용** — 이 축이 전체 129개 중 가장 성숙합니다. MCP와 A2A 둘 다 f단계(산업 표준)에 도달했습니다. 그래도 가장 초기 단계는 OTel의 GenAI 속성 표준(c단계) — 아직 "Development" 딱지가 붙어 있습니다.
- **08. 서브에이전트 위임** — 가장 성숙한 것은 AutoGen Handoffs, OpenAI Agents SDK Handoffs, LangGraph 서브그래프(d단계) — 이미 여러 프레임워크가 표준 패턴으로 채택했습니다. 가장 초기 단계는 OpenAI Swarm(b단계) — 공식적으로 "교육용, 프로덕션 비권장"이라 명시된 코드입니다.
- **09. 프라이버시·프롬프트 인젝션** — 가장 성숙한 것은 OWASP LLM Top 10(f단계, 업계표준 문서). 가장 초기 단계는 LLM 트레이싱의 개인정보 유출 위험을 다룬 블로그 글(a단계, confidence도 낮음)입니다.
- **12. 컨텍스트 압축 알고리즘** — 가장 성숙한 것은 NVIDIA RULER(f단계, 산업표준 벤치마크). 가장 초기 단계는 2018년 이론 논문(슬라이딩 윈도우 MDP)과 "Found in the Middle" 보정 논문(둘 다 a단계) — 코드 없이 수식만 있습니다.
- **13. KV 캐시 워크플로우** — 가장 성숙한 것은 vLLM 접두사 캐싱, SGLang RadixAttention, Mooncake(모두 d단계, 실제 프로덕션에서 쓰이는 서빙 엔진 핵심 기능). 가장 초기 단계는 KVFlow, CacheGen 같은 학회 논문(b단계) — 아이디어는 좋지만 아직 주류 엔진에 흡수되지 않았습니다.

## 8. 마무리 — 딱 5개만 읽는다면

129개를 다 읽을 시간은 없을 테니, 초보 개발자가 "에이전트 하네스가 뭔지" 감을 잡는 데 가장 효율적인 5개를 추천합니다.

1. **AI 에이전트 하네스 9종 비교 리포트** ([보기](./05-evaluation-benchmarks/explainer-005-winder-ai-comparison.ko.md)) — 가장 먼저 읽어야 할 문서. "하네스"라는 게 실제로 어떤 종류의 도구들을 가리키는지, 실무자가 무엇을 기준으로 비교하는지 한눈에 잡힙니다.
2. **MCP: AI 앱과 외부 도구를 잇는 표준 연결 규격** ([보기](./07-standardization-interop/explainer-002-mcp-architecture-concepts.ko.md)) — 지금 에이전트 생태계 전체가 이 표준 위에서 돌아갑니다. 이걸 모르고는 나머지 문서 절반이 이해가 안 됩니다.
3. **에이전트를 위한 도구 설계 가이드 (Anthropic)** ([보기](./02-provider-runtime-context/explainer-010-anthropic-writing-effective-tools.ko.md)) — 표준을 읽었으면 다음은 "그래서 실제로 어떻게 도구를 잘 만드나"입니다. 이론이 아니라 바로 써먹을 수 있는 실전 가이드입니다.
4. **컨텍스트 로트 (Context Rot) 연구 보고서** ([보기](./12-context-compression-algorithms/explainer-010-context-rot-anthropic.ko.md)) — 왜 이 프로젝트 전체가 "컨텍스트 관리"에 집착하는지 설명해주는 근거 문서입니다. 긴 입력을 넣는다고 AI가 다 잘 쓰는 게 아니라는 걸 데이터로 보여줍니다.
5. **Pi: 내 맘대로 조립하는 AI 코딩 에이전트 툴킷** ([보기](./01-oss-harness-internals/explainer-002-pi-dev-official-site.ko.md)) — 마지막으로, 앞의 개념들이 실제 코드에서 어떻게 조립되는지 별 9.6만개짜리 오픈소스 프로젝트로 직접 확인해보세요. 읽기용 문서가 아니라 뜯어볼 수 있는 실물입니다.

이 5개를 읽고 나면 3번 섹션(d/e/f단계 52개)에서 관심 있는 축을 골라 더 깊이 들어가는 걸 추천합니다.
