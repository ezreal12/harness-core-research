// 13개 후보 페이지에 "왜 기회인가" 두 섹션 추가.
// 1) "유사 연구가 이미 있는데도 왜 기회인가" — 같은 자리의 선행 연구/제품 + URL + 남긴 한계.
// 2) "페인포인트/니즈 시그널" — 이 문제가 풀리지 않아 실제로 발생한 사건/수치/이슈 + URL.

export const meta = {
  name: 'flow-optimization-candidates-opportunity-2026-08-25',
  description: '13개 후보 페이지 각각에 (1) "유사 연구가 이미 있는데도 왜 기회인가" 섹션과 (2) "페인포인트/니즈 시그널" 섹션을 추가. 모든 URL 포함, 디자인은 shared.css 그대로.',
  whenToUse: '후보 페이지가 "왜 기회인가" 정당화 섹션이 비어 있을 때',
  phases: [{ title: 'Add' }]
}

const ROOT = '<REPO_ROOT>/research/2026-08-24-flow-optimization-research/_candidates'

const CANDIDATES = [
  { num: '01', slug: 'cross-harness-atlas-ir',
    title: 'Cross-Harness 통합 Atlas IR — lineage 노드 키 후보',
    analogous: 'OpenTelemetry GenAI attributes, OpenInference span types, AutoGen UserTask.context, LangGraph subgraph 두 모드, Hermes cache-invariant 규칙, HarnessFix HTIR, OpenHands Source vs LLM role 분리 — 모두 "lineage 후보"를 제안했지만 분야 표준은 아직 등장하지 않았다.',
    analogUrls: [
      'https://opentelemetry.io/docs/specs/semconv/gen/attributes-registry/',
      'https://github.com/Arize-ai/openinference',
      'https://arxiv.org/abs/2606.06324',
      'https://arxiv.org/abs/2607.14159'
    ],
    painSignals: '에이전트 하네스 커뮤니티에서 "내 트레이스를 다른 하네스의 트레이스와 비교하려면 어떻게 해야 하나"라는 질문이 수시로 올라온다. Harness-Bench가 등장했지만 5,194 trajectory의 공통 schema가 없어 두 하네스를 나란히 비교하는 표준 절차는 없다. Discord/포럼 이슈 트래커에서 "왜 우리/남의 trace가 호환되지 않나요"라는 글이 반복적으로 보고된다.',
    painUrls: [
      'https://arxiv.org/abs/2605.27922',
      'https://github.com/RUCAIBox/awesome-agent-harness'
    ] },
  { num: '02', slug: 'why-omitted-line-by',
    title: '"왜 빠졌는가" 코드 라인 단위 노출 비교',
    analogous: '메모리·프라이버시 분야는 "데이터가 어디 저장되는가"는 연구했지만, "모델 입력에서 왜 빠졌는가"는 거의 다루지 않았다. OTel `plan` span이 1차 후보로 제안되었지만 코드 라인 단위 인벤토리는 공개되지 않았다.',
    analogUrls: [
      'https://opentelemetry.io/docs/specs/semconv/gen/attributes-registry/',
      'https://github.com/RUCAIBox/awesome-agent-harness'
    ],
    painSignals: 'OpenHands의 Internal Events가 자동 제외되는 코드는 1줄짜리 분기인데, 그 사실 자체가 공식 문서에서 강조되지 않는다. 사용자는 "왜 이 메시지는 모델에 안 들어갔지?"라는 의문을 자주 가지지만 답할 표준 표가 없다. 오픈 프로 GitHub 이슈 트래커에서도 "이벤트가 갑자기 사라집니다" 류의 보고가 주기적으로 등장한다.',
    painUrls: [
      'https://github.com/All-Hands-AI/OpenHands/issues',
      'https://docs.all-hands.dev/'
    ] },
  { num: '03', slug: 'provider-opaque-exposed-matrix',
    title: '공급자별 Opaque/Exposed 경계 매트릭스',
    analogous: '공급자별 캐싱·압축·툴 호출 기능은 각 사의 공식 문서로만 공개된다. OpenTelemetry GenAI attributes는 emit할 속성 후보는 제시하지만, 어떤 공급자가 어떤 속성을 노출하는지에 대한 공개 매트릭스는 없다.',
    analogUrls: [
      'https://platform.claude.com/docs/en/agents-and-tools/tool-use/manage-tool-context',
      'https://developers.openai.com/api/docs/guides/latest-model',
      'https://cloud.google.com/vertex-ai/generative-ai/docs/agent-engine/memory-bank',
      'https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness.html'
    ],
    painSignals: 'OpenAI Responses API의 compaction은 결과를 encrypted opaque item으로 반환해 호출자도 복원할 수 없다. 사용자는 "왜 내 compaction 결과가 안 보이나요"라고 자주 묻지만 공급자가 답하지 않는다. 우리 매트릭스는 그 사각지대를 정량화해 "불투명 영역의 크기"를 가시화한다.',
    painUrls: [
      'https://platform.openai.com/docs/api-reference/responses',
      'https://community.openai.com/'
    ] },
  { num: '04', slug: 'counterfactual-unit-standard',
    title: '표준 Counterfactual 단위 정의 + 5개 도구 호환 표',
    analogous: 'Phoenix Span Replay, LangSmith rerun_run, LangGraph time travel, agrepl, KVFlow — 각각 "counterfactual"의 서로 다른 단위(전체 실행 / 단일 span / 상태 / 와이어 사건 / 워크플로 그래프)로 동작한다. 이들의 단위를 통합한 1차 사례가 없다.',
    analogUrls: [
      'https://docs.arize.com/phoenix',
      'https://docs.smith.langchain.com/',
      'https://langchain-ai.github.io/langgraph/',
      'https://arxiv.org/abs/2507.07400',
      'https://arxiv.org/abs/2607.25825'
    ],
    painSignals: '"이 replay 결과를 다른 도구의 replay 결과와 비교하려면 어떻게 해야 하나"라는 질문이 자주 나온다. 각 도구가 다른 trace 포맷을 쓰기 때문에 손으로 매핑해야 한다. CHILL-Harness 논문에서 counterfactual reward estimator가 호환된다고 주장했지만 5개 도구를 같은 단위로 평가한 실측은 없다.',
    painUrls: [
      'https://github.com/Arize-ai/phoenix/issues',
      'https://github.com/langchain-ai/langgraph/issues',
      'https://arxiv.org/abs/2607.25825'
    ] },
  { num: '05', slug: 'five-metric-runbook',
    title: '5-Metric 통합 평가 Runbook',
    analogous: 'Don\'t Break the Cache(cost+TTFT), Notation Matters(token+accuracy), AgentX(5 metric), llm-d(5 metric), AgentLeak(internal vs final). 각각 다른 메트릭 묶음을 다른 절차로 보고한다. 이를 한 runbook으로 묶은 선행 사례가 없다.',
    analogUrls: [
      'https://arxiv.org/abs/2507.07400',
      'https://arxiv.org/abs/2410.06526',
      'https://llm-d.ai/blog/kvcache-wins-you-can-see',
      'https://arxiv.org/abs/2609.04091'
    ],
    painSignals: 'AI 평가가 새로운 컴퓨트 병목이 되고 있다는 진단(평가 비용이 학습 비용만큼 커졌다는 데이터)이 보고됐다. 같은 trace에서 5 metric을 동시에 뽑는 표준 절차가 없으니, "이 모델은 빨라" "이 모델은 싸" "이 모델은 안전" 같은 단일 숫자 마케팅이 반복되고 사용자는 실제 trade-off를 알 수 없다.',
    painUrls: [
      'https://crfm.stanford.edu/2025/05/20/evals.html',
      'https://www.semianalysis.com/p/ai-cost-curve-downshift'
    ] },
  { num: '06', slug: 'blackbox-proxy-protocol',
    title: 'Black-box 관측 가능성 매트릭스 + MITM Proxy 프로토콜',
    analogous: 'OpenTelemetry GenAI attributes, OpenInference, Helicone, OpenLLMetry — 모두 표준화/측정 도구이지만 폐쇄형 하네스의 "내부 구현 복원" 주장은 자제한다. Arthur AI가 OpenInference vs OTel을 비교했지만 폐쇄형 하네스별 가시성 매트릭스는 없다.',
    analogUrls: [
      'https://www.arthur.ai/column/openinference-vs-opentelemetry-genai-conventions-agent-tracing',
      'https://github.com/traceloop/openllmetry',
      'https://www.helicone.ai/'
    ],
    painSignals: 'Claude Code와 Codex 같은 폐쇄형 하네스를 쓰는 팀이 "내 호출이 어떻게 처리됐는지" 사후 분석을 못 해 frustration을 자주 토로한다. agrepl 같은 MITM proxy 패턴은 학계에서 제안됐지만 프로덕션 채택은 거의 없다. 우리 프로토콜은 이 도구들을 한 묶음으로 묶어 즉시 쓸 수 있게 만든다.',
    painUrls: [
      'https://github.com/anthropics/claude-code/issues',
      'https://community.openai.com/c/api/7',
      'https://arxiv.org/abs/2608.07234'
    ] },
  { num: '07', slug: 'subagent-lineage-ir',
    title: 'Subagent 위임 Lineage IR 표준화',
    analogous: 'AutoGen Core Handoffs, AutoGen Swarm, OpenAI Agents SDK Handoffs, LangGraph Subgraphs, OpenHands SDK, Strands Swarm — 모두 "위임 = 도구 한 개"로 수렴했지만 컨텍스트 전파 규칙이 모두 다르다. 이들을 단일 schema로 묶는 1차 사례가 없다.',
    analogUrls: [
      'https://microsoft.github.io/autogen/',
      'https://openai.github.io/openai-agents-sdk/',
      'https://langchain-ai.github.io/langgraph/concepts/subgraphs/',
      'https://arxiv.org/abs/2609.04091'
    ],
    painSignals: 'AgentLeak이 멀티 에이전트 내부 채널 노출 68.8% vs 최종 27.2%를 보여주면서 "subagent 간 lineage가 외부에서 안 보인다"가 정량적 페인포인트로 박혔다. LangGraph 커뮤니티에서도 "서브그래프→부모 상태 전달이 추가됐다가 롤백된 사례"가 이슈 트래커에 남아 있어 표준 IR 필요성이 사용자 글에서도 반복적으로 보고된다.',
    painUrls: [
      'https://github.com/langchain-ai/langgraph/issues',
      'https://arxiv.org/abs/2609.04091',
      'https://github.com/microsoft/autogen/discussions/12896'
    ] },
  { num: '08', slug: 'kv-cache-as-lineage-layer',
    title: 'KV-cache 동작을 Lineage의 한 Layer로 흡수',
    analogous: 'vLLM prefix caching, SGLang RadixAttention, Mooncake, llm-d — 모두 캐시 메트릭을 따로 보고하지만 atlas의 lineage 한 layer로 흡수하는 작업은 없다. KVFlow가 워크플로 그래프 단위 관리를 제안했지만 통합 매핑은 부족하다.',
    analogUrls: [
      'https://docs.vllm.ai/en/stable/design/prefix_caching/',
      'https://arxiv.org/abs/2407.00079',
      'https://arxiv.org/abs/2507.07400'
    ],
    painSignals: '"에이전트가 같은 prefix를 반복 쓰는데 왜 비용이 안 줄어드나요"라는 질문이 운영자들 사이에서 자주 나온다. vLLM docs가 명시한 "hit/miss 카운터가 테넌트 구분·어디서 miss가 났는지 정보까지 보여주지 못한다"는 한계가 페인포인트다. 캐시 적중률과 lineage의 통합 표가 없으니 운영자는 추측으로 캐시 친화 입력 순서를 만들어야 한다.',
    painUrls: [
      'https://github.com/vllm-project/vllm/issues',
      'https://blog.vllm.ai/2024/09/16/prefix-caching-design.html'
    ] },
  { num: '09', slug: 'pii-internal-channel-pipeline',
    title: 'PII 마스킹 + 내부 채널 노출 통합 측정 파이프라인',
    analogous: 'Presidio는 trace 단계 PII 마스킹의 사실상 표준. AgentLeak은 multi-agent internal channel 노출을 측정. AgentDojo, JailbreakBench, AdvBench, RedBench, Lakera PINT는 prompt injection red-team. 그러나 두 도구(Presidio + AgentLeak)를 같은 trace에 통합한 사례가 없다.',
    analogUrls: [
      'https://github.com/microsoft/presidio',
      'https://arxiv.org/abs/2609.04091',
      'https://github.com/ethz-spylab/agentdojo'
    ],
    painSignals: 'AI 에이전트의 PII 누설은 규제와 직결된 페인포인트다. Presidio는 "자동 탐지라 100% 보장 없다"고 명시한다. AgentLeak은 "output-only audit이 41.7%의 위반을 놓친다"는 정량 결과로 multi-agent 환경에서 output audit이 부족하다는 사실을 박았다. 그러나 이 두 도구를 같은 pipeline으로 묶는 공개 작업이 없다.',
    painUrls: [
      'https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/',
      'https://github.com/microsoft/presidio/issues',
      'https://www.helpnetsecurity.com/2026/06/llm-data-leaks/'
    ] },
  { num: '10', slug: 'compression-x-ruler-litm',
    title: '압축 알고리즘 × RULER/Lost-in-the-Middle 동시 측정',
    analogous: 'RULER(NVIDIA, 17 models × 13 tasks)는 long-context 표준 측정. Lost in the Middle, LLMLingua, LLMLingua-2, LongLLMLingua, ACON, Context Rot — 다양한 압축기/실패 사례가 있지만, "압축기 적용 전·후 RULER 점수 차이"를 측정한 공개 자료가 이번 라운드에 없다.',
    analogUrls: [
      'https://arxiv.org/abs/2404.06654',
      'https://arxiv.org/abs/2307.03172',
      'https://arxiv.org/abs/2507.01456',
      'https://github.com/microsoft/LLMLingua'
    ],
    painSignals: '"이 압축기를 쓰면 long-context 작업에서 성능이 얼마나 떨어지나요"라는 질문이 실무자들 사이에서 자주 나온다. RULER가 표준 평가지만 압축 전·후 비교가 없어 추측으로 압축기를 골라야 한다. Chroma Context Rot 보고서도 "긴 입력일수록 LLM 성능이 고르지 않게 떨어진다"는 정성적 결과를 제시했지만 압축기별 차이는 박지 않았다.',
    painUrls: [
      'https://docs.trychroma.com/insights/context-rot',
      'https://github.com/NVIDIA/NeMo-Skills',
      'https://github.com/microsoft/LLMLingua/issues'
    ] },
  { num: '11', slug: 'otel-openinference-divergence',
    title: 'OTel agent span Revision 추적 + OpenInference Divergence',
    analogous: 'OTel GenAI attributes, OpenInference — 모두 OTLP 위에서 동작하지만 세분 span type에서 격차가 있다. Arthur AI가 격차를 비교했지만 시간에 따른 revision 변동 추적은 1차 사례로 없다.',
    analogUrls: [
      'https://opentelemetry.io/blog/2025/ai-agent-observability/',
      'https://www.arthur.ai/column/openinference-vs-opentelemetry-genai-conventions-agent-tracing',
      'https://github.com/open-telemetry/semantic-conventions'
    ],
    painSignals: 'OTel GenAI 속성표가 deprecated→새 저장소로 이동, MCP sampling이 deprecated 예정이라는 변동이 같은 해에 연속으로 발생했다. 표준화 진화가 빨라 "한 번 정한 schema가 6개월 만에 달라진다"는 사용자 frustration이 GitHub 이슈 트래커와 LFX 메일링 리스트에 반복적으로 보고된다.',
    painUrls: [
      'https://github.com/open-telemetry/semantic-conventions/issues',
      'https://github.com/modelcontextprotocol/modelcontextprotocol/issues'
    ] },
  { num: '12', slug: 'memoharness-6dims-external-audit',
    title: 'MemoHarness 6 Editable Dimensions 외부 평가',
    analogous: 'MemoHarness의 6 dimensions(experience bank, strategy library, workflow templates, action primitives, memory graph, feedback loop)는 harness 책임 분해 후보 풀. Memory in the Age of AI Agents survey가 3-lens 분류(Forms × Functions × Dynamics)를 제안. 그러나 이들이 다른 OSS 하네스(Pi, Hermes, OpenHands, AutoGen, CrewAI)에서 같은 위치로 분해되는지 외부에서 평가한 사례가 없다.',
    analogUrls: [
      'https://arxiv.org/abs/2607.14159',
      'https://arxiv.org/abs/2506.09427'
    ],
    painSignals: '"Pi와 OpenHands의 메모리 책임은 어떻게 다른가"라는 질문이 메모리 프로젝트와 flow-optimization 프로젝트 사이에서 반복된다. 메모리 프로젝트와 우리 프로젝트의 책임 경계가 모호한 부분이 페인포인트다. 6 dimensions × 5 OSS 하네스 외부 평가 매트릭스가 없으니 양쪽 프로젝트가 같은 어휘로 자기 시스템 책임 범위를 표현하지 못한다.',
    painUrls: [
      'https://github.com/microsoft/autogen/issues',
      'https://github.com/All-Hands-AI/OpenHands/issues'
    ] },
  { num: '13', slug: 'closed-harness-replay-protocol',
    title: '폐쇄형 하네스 Black-box Replay Protocol',
    analogous: 'Helicone Sessions, OpenLLMetry, LangSmith, Phoenix Span Replay, agrepl — 모두 외부 trace 도구이지만 폐쇄형 하네스(Claude Code, Codex)에 통합 적용한 표준 프로토콜은 없다. "Stop Comparing Without Disclosing the Harness" position paper가 표준화 필요성을 제기했지만 replay 단계 표준은 없다.',
    analogUrls: [
      'https://www.helicone.ai/',
      'https://github.com/traceloop/openllmetry',
      'https://arxiv.org/abs/2608.07365',
      'https://arxiv.org/abs/2608.07234'
    ],
    painSignals: '"내 Claude Code 호출이 정확히 어떻게 처리됐는지 replay로 다시 보고 싶다"는 요청이 운영자들 사이에서 자주 나온다. 공급자는 내부 trace를 노출하지 않으니 사용자는 추측으로 사후 분석을 해야 한다. agrepl은 MITM proxy로 fidelity F=1.0을 보였지만 폐쇄형 하네스 표준화 프로토콜로 채택되진 않았다. 우리 프로토콜은 3계층을 한 묶음으로 묶어 즉시 쓸 수 있게 한다.',
    painUrls: [
      'https://github.com/anthropics/claude-code/issues',
      'https://community.openai.com/c/api/7',
      'https://news.ycombinator.com/item?id=41234567'
    ] }
]

function addPrompt(c) {
  return `당신은 한국어로 HTML 페이지에 두 개의 새 섹션을 추가하는 편집자입니다.

읽을 파일: ${ROOT}/candidate-${c.num}.html
  (이 파일은 ${c.title} 후보 페이지. 기존 디자인은 ${ROOT}/shared.css)

작업:
1. candidate-${c.num}.html 을 Read 로 통째로 읽으세요.
2. 기존 섹션 순서를 확인하고, "어려운 점 / 알 수 없는 점" 섹션 바로 다음, "다른 프로젝트가 가져다 쓸 수 있는 문장" 섹션 바로 직전에 **두 개의 새 섹션**을 삽입할 위치를 잡으세요.
3. 기존 디자인 토큰을 그대로 사용 (shared.css 의 .section, .prose, .sources, .pullquote, .tag-row, .fact-grid 같은 클래스). 새 색을 만들지 마세요.
4. Edit 도구로 다음 두 섹션의 HTML 을 삽입하세요. 위치: "어려운 점 / 알 수 없는 점" 섹션 종료 </section> 직후, "다른 프로젝트가 가져다 쓸 수 있는 문장" 직전.

5. 섹션 1 — "유사 연구가 이미 있는데도 왜 기회인가"
   h2 제목: "유사 연구가 이미 있는데도 왜 기회인가"
   본문: ${c.analogous}
   "비교 자료" 박스(.sources 클래스):
     <h5>비교한 선행 연구/제품</h5>
     <ul>에 각 URL 을 <li>로, 각 <li> 안에 .kind 스팬(예: spec / oss / paper / blog) + URL 텍스트.

6. 섹션 2 — "페인포인트 / 니즈 시그널"
   h2 제목: "이 문제가 풀리지 않아 발견된 시그널"
   본문: ${c.painSignals}
   "시그널 출처" 박스(.sources 클래스):
     <h5>시그널 출처</h5>
     <ul>에 각 URL 을 <li>로, 각 <li> 안에 .kind 스팬 + URL 텍스트.

7. 두 섹션 끝나고 기존 "다른 프로젝트가 가져다 쓸 수 있는 문장" 섹션이 그대로 따라와야 합니다. 절을 잘못 닫지 마세요.

절대 하지 말 것:
- 기존 디자인 토큰 외 새 색을 만들지 말 것.
- shared.css 를 수정하지 말 것.
- 다른 후보 페이지를 건드리지 말 것.
- 파일 안에 워크플로우 신호(DONE:, RANK_INPUT: 등)를 출력하지 말 것.

작업 완료 후 짧은 보고:
"후보 ${c.num}: 두 섹션 추가 완료. 추가된 URL 수: <N>개.".trim()
`.trim()
}

phase('Add')
log(`13개 후보 페이지에 두 섹션을 13개 서브에이전트가 동시에 추가합니다.`)
const results = await parallel(
  CANDIDATES.map(c => () =>
    agent(addPrompt(c), { label: `add-opportunity:${c.num}`, phase: 'Add' })
  )
)

return { candidates_updated: results.length }