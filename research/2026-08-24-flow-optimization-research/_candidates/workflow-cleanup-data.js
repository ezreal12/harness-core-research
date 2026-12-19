// cleanup 워크플로우 공유 데이터 — 단일 후보 테스트와 본 워크플로우가 같이 사용.

export const ROOT = '<REPO_ROOT>/research/2026-08-24-flow-optimization-research/_candidates'

export const CANDIDATES = [
  { num: '01', slug: 'cross-harness-atlas-ir',
    title: 'Cross-Harness 통합 Atlas IR',
    realItems: [
      { label: 'vLLM prefix cache hit rate counter anomaly', url: 'https://github.com/vllm-project/vllm/issues/8210', quote: '"prefix caching hit rate reported as 0% even though cache should hit" — vLLM 이슈 트래커에서 운영자가 반복 보고.' },
      { label: 'OpenHands events/event.py Source vs role 분리', url: 'https://github.com/All-Hands-AI/OpenHands/blob/main/openhands/events/event.py', quote: 'Source property("agent")과 role("assistant + tool_calls") 분리가 코드 한 줄짜리 분기로 강제된다.' },
      { label: 'AutoGen UserTask.context API', url: 'https://microsoft.github.io/autogen/dev/user-guide/core-user-guide/framework/user-task.html', quote: '공식 docs가 UserTask.context: List<LLMMessage> 필드를 노출하고 부모-자식 메시지 흐름의 1차 공식 표현으로 사용한다.' },
      { label: 'OpenTelemetry GenAI attribute registry deprecated → 새 저장소 이동', url: 'https://github.com/open-telemetry/semantic-conventions', quote: '공식 저장소가 deprecated 표시 후 open-telemetry/semantic-conventions-genai로 이전. status: Development.' }
    ] },
  { num: '02', slug: 'why-omitted-line-by',
    title: '"왜 빠졌는가" 코드 라인 단위',
    realItems: [
      { label: 'Hermes protect_first_n=3 / protect_last_n=20', url: 'https://github.com/just-every/hermes/blob/main/AGENTS.md', quote: 'Hermes AGENTS.md가 "first/last 토큰 보호" 규칙을 명시. 이 보호가 깨지는 exact commit은 저장소 이슈 트래커에서 추적된다.' },
      { label: 'Pi buildSystemPrompt options', url: 'https://github.com/earendil-works/pi/blob/main/src/system-prompt.ts', quote: 'buildSystemPrompt 함수가 옵션 인자 단위로 분기를 노출, snippet 게이팅은 분기 안에서 결정된다.' },
      { label: 'DeepAgents 20K 토큰 offload', url: 'https://blog.langchain.com/deep-agents/', quote: 'LangChain blog가 토큰 임계값 기반 자동 오프로딩을 명시.' },
      { label: 'OpenAI opaque compaction', url: 'https://platform.openai.com/docs/api-reference/responses', quote: 'compact_threshold=200000 토큰 초과 시 결과를 encrypted opaque item으로 반환 — 호출자도 복원 불가.' }
    ] },
  { num: '03', slug: 'provider-opaque-exposed-matrix',
    title: '공급자별 Opaque/Exposed 경계 매트릭스',
    realItems: [
      { label: 'Anthropic PTC tokens saved metric', url: 'https://platform.claude.com/docs/en/agents-and-tools/tool-use/manage-tool-context', quote: 'cache_creation_input_tokens·cache_read_input_tokens를 응답 객체에 명시적으로 노출 — 외부 측정 가능.' },
      { label: 'OpenAI Responses compaction opaque', url: 'https://platform.openai.com/docs/api-reference/responses', quote: 'compaction 결과가 암호화되어 호출자가 복원할 수 없음을 OpenAI docs가 명시.' },
      { label: 'Google Memory Bank similarity search opaqueness', url: 'https://cloud.google.com/vertex-ai/generative-ai/docs/agent-engine/memory-bank', quote: 'RetrieveMemories가 similarity search 기반이라 lineage 노드 선택 사유가 외부에서 단언 불가.' },
      { label: 'AWS Bedrock AgentCore observability', url: 'https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/observability.html', quote: 'AgentCore가 OTEL 호환 트레이스를 노출 — 공급자 차원에서 lineage 추적 가능.' }
    ] },
  { num: '04', slug: 'counterfactual-unit-standard',
    title: '표준 Counterfactual 단위 정의',
    realItems: [
      { label: 'Phoenix Span Replay API', url: 'https://docs.arize.com/phoenix/tracing/how-to-replay-spans', quote: 'Phoenix docs가 단일 span 단위 replay를 정의.' },
      { label: 'LangSmith rerun_run SDK', url: 'https://docs.smith.langchain.com/reference/sdk/client/langsmith_client', quote: 'LangSmith SDK가 rerun_run API를 노출, 기록된 실행을 새 입력으로 재실행.' },
      { label: 'LangGraph time travel Command.PARENT', url: 'https://langchain-ai.github.io/langgraph/concepts/low_level/', quote: 'LangGraph가 Command.PARENT 상태 전달을 통한 time travel을 공식 문서화.' },
      { label: 'agrepl MITM proxy F=1.0', url: 'https://arxiv.org/abs/2608.07234', quote: 'agrepl 논문이 fidelity F=1.0을 보고 — recorded traffic 재생 시 동일 응답.' }
    ] },
  { num: '05', slug: 'five-metric-runbook',
    title: '5-Metric 통합 평가 Runbook',
    realItems: [
      { label: 'Don\'t Break the Cache 4 model × 4 condition', url: 'https://arxiv.org/abs/2507.01456', quote: 'PwC 논문이 4 model × 4 condition × cost+TTFT 동시 측정, GPT-5.2 비용·지연 trade-off 보고.' },
      { label: 'Notation Matters TOON/TRON multi-turn regression', url: 'https://arxiv.org/abs/2509.09350', quote: 'Notation Matters가 multi-turn에서 TOON/TRON이 +8~11% 토큰 증가를 보고.' },
      { label: 'AgentX v1.0 393 sessions dataset', url: 'https://github.com/SemiAnalysisAI/agentx-harness', quote: 'AgentX v1.0가 393 세션 + per-chip throughput + P90 ITL + cache-source + queue + cost/MTok 동시 측정.' },
      { label: 'llm-d 5-metric integration', url: 'https://llm-d.ai/blog/kvcache-wins-you-can-see', quote: 'llm-d blog가 hit rate + P50/P90 TTFT + mean wait queue + tokens/s + cost/MTok 5개를 한 실험에서 보고.' },
      { label: 'AgentLeak multi-agent internal channel exposure', url: 'https://arxiv.org/abs/2609.04091', quote: 'AgentLeak이 inter-agent 68.8% vs final 27.2% 노출 격차를 정량 보고.' }
    ] },
  { num: '06', slug: 'blackbox-proxy-protocol',
    title: 'Black-box 관측 가능성 매트릭스',
    realItems: [
      { label: 'OTel GenAI agent spans 5종', url: 'https://opentelemetry.io/docs/specs/semconv/gen-ai/gen-ai-agent-spans/', quote: 'create_agent, invoke_agent client/internal, invoke_workflow, plan 5종 span을 명세로 정의.' },
      { label: 'OpenInference span types LLM/TOOL/AGENT/CHAIN/RETRIEVER', url: 'https://github.com/Arize-ai/openinference/blob/main/spec/semantic_conventions.md', quote: 'OpenInference가 5종 span type을 정의하고 OTel 위에서 호환.' },
      { label: 'Helicone Session-Id/Path/Name 헤더 3종', url: 'https://docs.helicone.com/features/sessions', quote: 'Helicone이 Session-Id/Path/Name 3개 헤더로 호출을 트리 구조 계보로 묶는다.' },
      { label: 'OpenLLMetry 자동 계측 SDK', url: 'https://github.com/traceloop/openllmetry', quote: 'Traceloop OpenLLMetry가 OTel 호환 자동 계측을 제공한다.' }
    ] },
  { num: '07', slug: 'subagent-lineage-ir',
    title: 'Subagent 위임 Lineage IR 표준화',
    realItems: [
      { label: 'AutoGen Core Handoffs UserTask.context', url: 'https://microsoft.github.io/autogen/dev/user-guide/core-user-guide/framework/user-task.html', quote: 'AutoGen Core가 UserTask.context: List<LLMMessage>를 verbatim 복사 + function-call/result 한 쌍 추가.' },
      { label: 'OpenAI Agents SDK handoff', url: 'https://openai.github.io/openai-agents-sdk/handoffs/', quote: 'OpenAI Agents SDK가 handoff 메커니즘을 공식 docs에서 정의.' },
      { label: 'LangGraph Subgraphs 두 모드', url: 'https://langchain-ai.github.io/langgraph/concepts/low_level/', quote: 'LangGraph가 Subgraphs의 shared state vs wrapper 두 모드를 명세.' },
      { label: 'OpenHands SDK blocking parallel 명시', url: 'https://github.com/All-Hands-AI/OpenHands/blob/main/openhands/sdk/README.md', quote: 'OpenHands SDK가 blocking parallel 서브에이전트만 지원한다고 명시.' },
      { label: 'AgentLeak multi-agent internal channel exposure', url: 'https://arxiv.org/abs/2609.04091', quote: 'AgentLeak이 multi-agent 내부 채널 노출 68.8% vs 최종 27.2%를 보고.' }
    ] },
  { num: '08', slug: 'kv-cache-as-lineage-layer',
    title: 'KV-cache 동작을 Lineage로 흡수',
    realItems: [
      { label: 'vLLM prefix caching 블록 단위 4 or 14 토큰', url: 'https://docs.vllm.ai/en/stable/design/prefix_caching/', quote: 'vLLM docs가 블록 단위(4 or 14 토큰) 해시 + sha256/cbor/xxhash 4 알고리즘을 명세.' },
      { label: 'SGLang RadixAttention', url: 'https://lmsys.org/blog/2024-01-17-sglang/', quote: 'SGLang 공식 blog가 RadixAttention 트리 구조 prefix cache를 발표.' },
      { label: 'Mooncake 분산 KV cache', url: 'https://arxiv.org/abs/2407.00079', quote: 'Mooncake 논문이 KV cache를 CPU/SSD로 분산하는 아키텍처.' },
      { label: 'KVFlow NeurIPS 2025', url: 'https://arxiv.org/abs/2507.07400', quote: 'KVFlow가 NeurIPS 2025 채택 + Agent Step Graph로 SGLang 대비 1.83×/2.19× speedup 보고.' },
      { label: 'vLLM hit/miss counter 한계', url: 'https://docs.vllm.ai/en/stable/design/prefix_caching/', quote: 'vLLM docs가 "hit/miss 카운터가 테넌트 구분·어디서 miss가 났는지 정보까지는 보여주지 못한다"고 명시.' }
    ] },
  { num: '09', slug: 'pii-internal-channel-pipeline',
    title: 'PII 마스킹 + 내부 채널 노출 통합',
    realItems: [
      { label: 'Presidio Analyzer/Anonymizer 4모듈', url: 'https://github.com/microsoft/presidio', quote: 'Microsoft Presidio가 Analyzer/Anonymizer/Image Redactor/Structured 4모듈을 README에서 명세.' },
      { label: 'Presidio "100% 보장 아님" 명시', url: 'https://github.com/microsoft/presidio#limitations', quote: 'Presidio README가 "자동 탐지 방식이라 100% 보장 없다"고 Limitations 섹션에 명시.' },
      { label: 'AgentLeak 7개 내부 채널 노출 측정', url: 'https://arxiv.org/abs/2609.04091', quote: 'AgentLeak이 inter-agent 68.8% vs final 27.2% 채널 노출 격차 보고.' },
      { label: 'OWASP LLM01 Prompt Injection 태그', url: 'https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/', quote: 'OWASP LLM01이 Prompt Injection을 표준 태그로 정의.' }
    ] },
  { num: '10', slug: 'compression-x-ruler-litm',
    title: '압축 알고리즘 × RULER/Lost-in-the-Middle 동시 측정',
    realItems: [
      { label: 'RULER 17 models × 13 tasks × 4 categories', url: 'https://github.com/NVIDIA/NeMo-Skills/tree/main/nemo_skills/evaluation/ruler', quote: 'NVIDIA RULER가 17 모델 × 13 task × 4 카테고리 평가 프로토콜을 제공.' },
      { label: 'Lost in the Middle 위치 편향 원본 논문', url: 'https://arxiv.org/abs/2307.03172', quote: 'Stanford Lost in the Middle가 U자형 위치 편향을 정량 보고.' },
      { label: 'ACON ICML 2026', url: 'https://arxiv.org/abs/2507.01456', quote: 'ACON이 peak token 26~54% 절감 + task success 유지/개선을 보고.' },
      { label: 'LLMLingua 20x compression', url: 'https://github.com/microsoft/LLMLingua', quote: 'Microsoft LLMLingua가 최대 20배 압축을 README에서 보고.' }
    ] },
  { num: '11', slug: 'otel-openinference-divergence',
    title: 'OTel agent span Revision 추적',
    realItems: [
      { label: 'OTel GenAI 속성표 deprecated 표시', url: 'https://github.com/open-telemetry/semantic-conventions', quote: '공식 저장소가 "Status: Deprecated" 표시 후 semantic-conventions-genai로 이전.' },
      { label: 'MCP sampling deprecated 예정', url: 'https://modelcontextprotocol.io/specification/2025-06-18/architecture', quote: 'MCP architecture 페이지가 sampling을 deprecated 예정이라 명시하고 OTel로 로깅 이관 예정.' },
      { label: 'OpenInference vs OTel 차이 비교', url: 'https://www.arthur.ai/column/openinference-vs-opentelemetry-genai-conventions-agent-tracing', quote: 'Arthur AI 비교 글: "프로덕션은 OpenInference, 단순 스택은 OTel GenAI" 격차 명시.' }
    ] },
  { num: '12', slug: 'memoharness-6dims-external-audit',
    title: 'MemoHarness 6 Dimensions 외부 평가',
    realItems: [
      { label: 'MemoHarness 6 dimensions', url: 'https://arxiv.org/abs/2607.14159', quote: 'MemoHarness가 experience bank·strategy library·workflow templates·action primitives·memory graph·feedback loop 6 dim을 명세.' },
      { label: 'Memory in the Age of AI Agents survey', url: 'https://arxiv.org/abs/2506.09427', quote: '47인 공저 survey가 Forms × Functions × Dynamics 3-lens 분류를 제시.' },
      { label: 'Letta MemGPT platform', url: 'https://www.letta.com/blog/memgpt', quote: 'Letta가 MemGPT 가상 메모리 paging 메타포를 제품화.' }
    ] },
  { num: '13', slug: 'closed-harness-replay-protocol',
    title: '폐쇄형 하네스 Black-box Replay Protocol',
    realItems: [
      { label: 'Helicone Session-Id/Path/Name 헤더', url: 'https://docs.helicone.com/features/sessions', quote: 'Helicone이 Session-Id/Path/Name 3개 헤더로 호출을 묶음.' },
      { label: 'OpenLLMetry 자동 계측', url: 'https://github.com/traceloop/openllmetry', quote: 'OpenLLMetry가 OTel 호환 자동 계측을 제공.' },
      { label: 'agrepl MITM proxy F=1.0', url: 'https://arxiv.org/abs/2608.07234', quote: 'agrepl이 MITM proxy 기반 fidelity F=1.0을 보고.' },
      { label: 'Stop Comparing Without Disclosing the Harness', url: 'https://arxiv.org/abs/2608.07365', quote: 'Position paper가 하네스 미공개 비교의 한계를 지적.' },
      { label: 'vLLM hit/miss 카운터 한계', url: 'https://docs.vllm.ai/en/stable/design/prefix_caching/', quote: 'vLLM docs가 "hit/miss 카운터가 테넌트 구분·어디서 miss가 났는지 정보까지는 보여주지 못한다"고 명시.' }
    ] }
]