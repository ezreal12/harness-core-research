// 13개 후속 연구 후보 각각을 초보자용 한국어 HTML 아티팩트로 작성한다. 13개 서브에이전트 병렬 실행.
// 결과 위치: research/2026-08-24-flow-optimization-research/_candidates/candidate-XX.html (13장)
// 추가 산출: 같은 폴더의 index.html (인덱스 페이지)

export const meta = {
  name: 'flow-optimization-candidates-2026-08-25',
  description: '13개 후속 연구 후보 각각을 초보자용 한국어 HTML 아티팩트로 작성. 공유 CSS 사용, 인라인 SVG 메커니즘 도식 포함, 모든 후보 13개가 동시에 병렬로 만들어진다.',
  whenToUse: '리서치 라운드 후속으로 후보별 상세 문서가 필요할 때',
  phases: [{ title: 'Write' }, { title: 'Index' }]
}

const ROOT = '<REPO_ROOT>/research/2026-08-24-flow-optimization-research/_candidates'

const CANDIDATES = [
  { num: '01', slug: 'cross-harness-atlas-ir',
    title: 'Cross-Harness 통합 Atlas IR — lineage 노드 키 후보',
    gaps: ['(1) cross-harness atlas', '(2) lineage'],
    sources: [
      { axis: '04', slug: '001-otel-genai-attribute-registry', kind: 'spec' },
      { axis: '04', slug: '006-otel-genai-agent-spans', kind: 'spec' },
      { axis: '04', slug: '003-openinference-semantic-conventions', kind: 'oss' },
      { axis: '07', slug: '001-mcp-spec-2025-06-18', kind: 'spec' },
      { axis: '07', slug: '009-openinference-readme', kind: 'oss' },
      { axis: '01', slug: '001-pi-system-prompt-code', kind: 'oss' },
      { axis: '01', slug: '003-hermes-agents-md', kind: 'oss' },
      { axis: '01', slug: '009-openhands-events-arch', kind: 'oss' },
      { axis: '03', slug: '004-harnessfix-trace-ir', kind: 'paper' },
      { axis: '03', slug: '005-memoharness-dimensions', kind: 'paper' }
    ],
    mechanism: '여러 OSS 하네스의 "이벤트→모델 입력" 코드를 7개 공개 schema 후보(OTel gen_ai.*, OpenInference span type, AutoGen UserTask.context, LangGraph subgraph 두 모드, Hermes cache-invariant 규칙, HarnessFix HTIR, OpenHands Source vs LLM role) 가운데 하나로 매핑하는 변환 표. 빈 칸은 "내부 복원 불가"라 명시.',
    output: 'dataset (변환 표 + 실측 손실률 + 비어 있는 셀 목록) + paper',
    weeks: '3개월' },
  { num: '02', slug: 'why-omitted-line-by',
    title: '"왜 빠졌는가" 코드 라인 단위 노출 비교',
    gaps: ['(3) 포함/제외 사유 기록'],
    sources: [
      { axis: '01', slug: '001-pi-system-prompt-code', kind: 'oss' },
      { axis: '01', slug: '004-hermes-context-compression', kind: 'oss' },
      { axis: '01', slug: '006-deepagents-overview', kind: 'oss' },
      { axis: '01', slug: '007-deepagents-context-engineering', kind: 'oss' },
      { axis: '01', slug: '009-openhands-events-arch', kind: 'oss' },
      { axis: '02', slug: '003-openai-responses-compaction', kind: 'docs' },
      { axis: '12', slug: '002-anthropic-effective-context-engineering', kind: 'blog' },
      { axis: '04', slug: '006-otel-genai-agent-spans', kind: 'spec' }
    ],
    mechanism: '5개 OSS 하네스에서 "조각이 제외되는 결정 지점"을 코드 라인 단위로 인벤토리화. 정책 자체를 만들지 않고, 어디서 어떤 분기기로 빠지는지만 본다. OpenAI opaque 같은 사유 숨김 케이스는 별도 셀로 표시.',
    output: 'dataset (하네스 × 제외 결정 지점 매트릭스) + paper',
    weeks: '3개월' },
  { num: '03', slug: 'provider-opaque-exposed-matrix',
    title: '공급자별 Opaque/Exposed 경계 매트릭스',
    gaps: ['(3) 사유 기록의 한계', '(6) 블랙박스 관측'],
    sources: [
      { axis: '02', slug: '001-anthropic-advanced-tool-use', kind: 'docs' },
      { axis: '02', slug: '002-anthropic-context-engineering', kind: 'blog' },
      { axis: '02', slug: '003-openai-responses-compaction', kind: 'docs' },
      { axis: '02', slug: '004-google-memory-bank', kind: 'docs' },
      { axis: '02', slug: '006-bedrock-agentcore-harness', kind: 'docs' },
      { axis: '02', slug: '008-bedrock-claude-tool-use', kind: 'docs' },
      { axis: '02', slug: '010-anthropic-writing-effective-tools', kind: 'docs' }
    ],
    mechanism: '4개 공급자(Anthropic, OpenAI, Google, AWS)에 동일 입력 100-task를 보내고 응답 객체의 키 가시성·캐시 메타데이터·동일 후속 호출의 변경 필드를 차분 비교. 내부 구현 추측 금지, 응답 객체의 가시성만 측정.',
    output: 'dataset (공급자 × 노드 키 × 노출 여부) + paper',
    weeks: '6개월' },
  { num: '04', slug: 'counterfactual-unit-standard',
    title: '표준 Counterfactual 단위 정의 + 5개 도구 호환 표',
    gaps: ['(4) counterfactual replay'],
    sources: [
      { axis: '04', slug: '010-phoenix-tracing-replay-features', kind: 'oss' },
      { axis: '04', slug: '011-phoenix-tracing-span-concepts', kind: 'oss' },
      { axis: '04', slug: '008-langsmith-evaluation', kind: 'docs' },
      { axis: '04', slug: '012-langsmith-sdk-runs-api', kind: 'docs' },
      { axis: '08', slug: '006-langgraph-command-parent', kind: 'oss' },
      { axis: '03', slug: '009-deterministic-replay-agrepl', kind: 'paper' },
      { axis: '04', slug: '013-beyond-black-box-interpretability', kind: 'paper' },
      { axis: '13', slug: '001-kvflow-paper', kind: 'paper' },
      { axis: '03', slug: '003-chill-harness-counterfactual', kind: 'paper' }
    ],
    mechanism: 'Phoenix Span Replay, LangSmith rerun_run, LangGraph time travel, agrepl, KVFlow — 5개 도구의 counterfactual 단위(전체 실행 / 단일 span / 상태 / 와이어 사건 / 워크플로 그래프)를 한 표로 정렬하고 호환 변환 가능성을 본다.',
    output: 'paper (단위 제안 + 호환 변환 표) + reference dataset',
    weeks: '6개월' },
  { num: '05', slug: 'five-metric-runbook',
    title: '5-Metric 통합 평가 Runbook',
    gaps: ['(5) 다중 메트릭 + 노출'],
    sources: [
      { axis: '05', slug: '001-dont-break-the-cache', kind: 'paper' },
      { axis: '05', slug: '002-notation-matters', kind: 'paper' },
      { axis: '05', slug: '003-agentic-benchmark-inferencex', kind: 'oss' },
      { axis: '13', slug: '005-llmd-kvcache-wins', kind: 'blog' },
      { axis: '03', slug: '011-agentleak-internal-channel', kind: 'paper' }
    ],
    mechanism: '품질(Quality) × 토큰(Token) × 지연(Latency) × 캐시(Cache) × 노출(Exposure) — 5개 메트릭을 한 runbook에서 동시 측정하는 표준 프로토콜. 5개 자료(Don\'t Break the Cache, Notation Matters, AgentX, llm-d, AgentLeak)의 측정 절차를 통합.',
    output: 'benchmark suite + paper (runbook) + reference dataset',
    weeks: '3개월',
    mustDo: true },
  { num: '06', slug: 'blackbox-proxy-protocol',
    title: 'Black-box 관측 가능성 매트릭스 + MITM Proxy 프로토콜',
    gaps: ['(6) 블랙박스 관측'],
    sources: [
      { axis: '04', slug: '001-otel-genai-attribute-registry', kind: 'spec' },
      { axis: '04', slug: '006-otel-genai-agent-spans', kind: 'spec' },
      { axis: '04', slug: '003-openinference-semantic-conventions', kind: 'oss' },
      { axis: '04', slug: '004-openinference-spec-overview', kind: 'spec' },
      { axis: '04', slug: '007-openinference-vs-otel-genai', kind: 'blog' },
      { axis: '04', slug: '009-openllmetry-traceloop', kind: 'oss' },
      { axis: '04', slug: '002-helicone-sessions-hierarchy', kind: 'docs' },
      { axis: '07', slug: '010-aws-bedrock-agentcore-observability', kind: 'docs' },
      { axis: '03', slug: '009-deterministic-replay-agrepl', kind: 'paper' }
    ],
    mechanism: 'OTel GenAI agent span 5종과 OpenInference span type 5종 차이를 한 표로 정리하고, OpenLLMetry + Helicone 헤더로 폐쇄형 하네스 호출을 잡을 수 있는지 검증. "관측된 신호 vs 추론된 신호" 분리.',
    output: 'paper + reference implementation (proxy) + dataset',
    weeks: '3개월' },
  { num: '07', slug: 'subagent-lineage-ir',
    title: 'Subagent 위임 Lineage IR 표준화',
    gaps: ['(2) lineage'],
    sources: [
      { axis: '08', slug: '001-autogen-handoffs', kind: 'oss' },
      { axis: '08', slug: '002-autogen-swarm', kind: 'oss' },
      { axis: '08', slug: '003-openai-agents-sdk-handoff', kind: 'oss' },
      { axis: '08', slug: '005-langgraph-subgraphs', kind: 'oss' },
      { axis: '08', slug: '007-openhands-delegation', kind: 'oss' },
      { axis: '08', slug: '008-openhands-sdk-paper', kind: 'paper' },
      { axis: '08', slug: '009-strands-swarm', kind: 'oss' },
      { axis: '08', slug: '010-crewai-delegation', kind: 'oss' },
      { axis: '03', slug: '011-agentleak-internal-channel', kind: 'paper' }
    ],
    mechanism: '5개 프레임워크(AutoGen Core/Swarm, OpenAI Agents SDK, LangGraph Subgraphs, OpenHands SDK, Strands Swarm)가 모두 "위임 = 도구 한 개"로 수렴했지만 컨텍스트 전파 규칙이 모두 다르므로, 단일 IR(`tool_call.id × arguments × result × parent_trace_id`)로 매핑.',
    output: 'paper + dataset (5개 프레임워크 IR 변환 표 + 손실률 측정)',
    weeks: '6개월' },
  { num: '08', slug: 'kv-cache-as-lineage-layer',
    title: 'KV-cache 동작을 Lineage의 한 Layer로 흡수',
    gaps: ['(1) atlas의 일관성', '(5) 다중 메트릭 중 cache hit'],
    sources: [
      { axis: '13', slug: '002-vllm-prefix-caching-design', kind: 'docs' },
      { axis: '13', slug: '003-sglang-radixattention', kind: 'docs' },
      { axis: '13', slug: '004-mooncake-paper', kind: 'paper' },
      { axis: '13', slug: '005-llmd-kvcache-wins', kind: 'blog' },
      { axis: '13', slug: '007-llmd-readme-architecture', kind: 'oss' },
      { axis: '13', slug: '001-kvflow-paper', kind: 'paper' }
    ],
    mechanism: 'vLLM 블록 단위(4 or 14 토큰) 해시 + SGLang RadixAttention + Mooncake 분산 + llm-d 5-메트릭 — 이들의 cache block 단위를 atlas lineage의 한 layer로 흡수하는 매핑. 새 KV-cache 엔진 만들지 않음.',
    output: 'paper + reference dataset (cache block ↔ atlas node 매핑)',
    weeks: '6개월' },
  { num: '09', slug: 'pii-internal-channel-pipeline',
    title: 'PII 마스킹 + 내부 채널 노출 통합 측정 파이프라인',
    gaps: ['(5) 다중 메트릭 + 노출 (민감정보 노출 축 강화)'],
    sources: [
      { axis: '09', slug: '003-presidio', kind: 'oss' },
      { axis: '03', slug: '011-agentleak-internal-channel', kind: 'paper' },
      { axis: '09', slug: '010-owasp-llm01', kind: 'spec' },
      { axis: '09', slug: '002-agentdojo', kind: 'oss' },
      { axis: '09', slug: '001-jailbreakbench', kind: 'paper' },
      { axis: '09', slug: '012-redbench', kind: 'paper' }
    ],
    mechanism: 'Presidio의 4모듈(Analyzer/Anonymizer/Image Redactor/Structured) + AgentLeak의 7개 통신 경로 — trace의 각 span에 두 도구의 카테고리/경로 태그를 동시에 다는 통합 파이프라인. 100% 보장 아님(Presidio README 명시), 단일·멀티에이전트 측정 단위 차이 명시.',
    output: 'benchmark + reference implementation + paper',
    weeks: '3개월' },
  { num: '10', slug: 'compression-x-ruler-litm',
    title: '압축 알고리즘 × RULER/Lost-in-the-Middle 동시 측정',
    gaps: ['(5) 다중 메트릭 중 품질 축', '(3) 제외 후 보존율'],
    sources: [
      { axis: '12', slug: '011-ruler-nvidia', kind: 'paper' },
      { axis: '12', slug: '001-lost-in-the-middle', kind: 'paper' },
      { axis: '03', slug: '001-acon-context-compression', kind: 'paper' },
      { axis: '12', slug: '003-llmlingua-prompt-compression', kind: 'paper' },
      { axis: '12', slug: '004-llmlingua-2-data-distillation', kind: 'paper' },
      { axis: '12', slug: '005-longllmlingua-long-context', kind: 'paper' },
      { axis: '12', slug: '008-microsoft-llmlingua-repo', kind: 'oss' },
      { axis: '01', slug: '004-hermes-context-compression', kind: 'oss' },
      { axis: '12', slug: '010-context-rot-anthropic', kind: 'blog' }
    ],
    mechanism: 'RULER 17모델×13task 평가 프로토콜을 5개 압축기(LLMLingua, LLMLingua-2, LongLLMLingua, ACON, Hermes 4단계)에 동일 baseline으로 적용해 후·전 RULER 점수 차이를 측정. Lost in the Middle의 U자형 위치 편향이 압축 후에도 유지되는지가 보조 지표.',
    output: 'benchmark + paper',
    weeks: '6개월' },
  { num: '11', slug: 'otel-openinference-divergence',
    title: 'OTel agent span Revision 추적 + OpenInference Divergence',
    gaps: ['(6) 블랙박스 관측의 표준 진화 추적'],
    sources: [
      { axis: '04', slug: '001-otel-genai-attribute-registry', kind: 'spec' },
      { axis: '04', slug: '006-otel-genai-agent-spans', kind: 'spec' },
      { axis: '04', slug: '003-openinference-semantic-conventions', kind: 'oss' },
      { axis: '04', slug: '004-openinference-spec-overview', kind: 'spec' },
      { axis: '04', slug: '007-openinference-vs-otel-genai', kind: 'blog' },
      { axis: '07', slug: '007-opentelemetry-genai-attributes-registry', kind: 'spec' },
      { axis: '07', slug: '008-opentelemetry-genai-conventions-repo', kind: 'spec' },
      { axis: '04', slug: '005-otel-mcp-attributes', kind: 'spec' },
      { axis: '04', slug: '009-openllmetry-traceloop', kind: 'oss' }
    ],
    mechanism: 'OTel GenAI(5종 agent span)와 OpenInference(LLM/TOOL/AGENT/CHAIN/RETRIEVER) 격차를 한 표로 정렬하고, 최근 6개월 revision별 변경분을 추적. OTel 속성표 deprecated→새 저장소 이동, MCP sampling deprecated 예정 변동 신호 추적.',
    output: 'dataset (revision별 차이 diff) + paper',
    weeks: '3개월' },
  { num: '12', slug: 'memoharness-6dims-external-audit',
    title: 'MemoHarness 6 Editable Dimensions 외부 평가',
    gaps: ['(2) lineage IR 후보', '(3) 사유 기록의 1차 사례'],
    sources: [
      { axis: '03', slug: '005-memoharness-dimensions', kind: 'paper' },
      { axis: '06', slug: '002-memoharness-paper', kind: 'paper' },
      { axis: '06', slug: '005-memory-age-of-ai-agents', kind: 'paper' },
      { axis: '06', slug: '003-letta-platform', kind: 'oss' },
      { axis: '01', slug: '001-pi-system-prompt-code', kind: 'oss' },
      { axis: '01', slug: '003-hermes-agents-md', kind: 'oss' },
      { axis: '01', slug: '009-openhands-events-arch', kind: 'oss' },
      { axis: '01', slug: '011-autogen-agent-chat', kind: 'oss' },
      { axis: '01', slug: '012-crewai-processes', kind: 'oss' }
    ],
    mechanism: 'MemoHarness의 6 editable dimensions(experience bank, strategy library, workflow templates, action primitives, memory graph, feedback loop)를 다른 OSS 하네스(Pi, Hermes, OpenHands, AutoGen, CrewAI) 어디서 분해되는지 외부에서 평가. 메모리 정책 자체를 만들지 않음.',
    output: 'paper + dataset (6 dimensions × 5 OSS 하네스 분해 가능성 매트릭스)',
    weeks: '6개월+' },
  { num: '13', slug: 'closed-harness-replay-protocol',
    title: '폐쇄형 하네스 Black-box Replay Protocol',
    gaps: ['(6) 블랙박스 관측'],
    sources: [
      { axis: '04', slug: '002-helicone-sessions-hierarchy', kind: 'docs' },
      { axis: '04', slug: '009-openllmetry-traceloop', kind: 'oss' },
      { axis: '04', slug: '008-langsmith-evaluation', kind: 'docs' },
      { axis: '04', slug: '012-langsmith-sdk-runs-api', kind: 'docs' },
      { axis: '04', slug: '010-phoenix-tracing-replay-features', kind: 'oss' },
      { axis: '03', slug: '009-deterministic-replay-agrepl', kind: 'paper' },
      { axis: '03', slug: '006-stop-comparing-harness-disclosure', kind: 'paper' },
      { axis: '02', slug: '001-anthropic-advanced-tool-use', kind: 'docs' },
      { axis: '02', slug: '003-openai-responses-compaction', kind: 'docs' }
    ],
    mechanism: 'Helicone Session-Id/Path/Name 헤더 → OpenLLMetry OTel 호환 trace → Phoenix Span Replay — 이 3계층을 Claude Code·Codex 같은 폐쇄형 하네스 호출에 그대로 대입. "내부 구조 복원" 주장 금지, 외부 행동 비교로 범위 축소.',
    output: 'paper + reference implementation + dataset (30-task replay 비교)',
    weeks: '6개월' }
]

const EXPLAINER_BASE = `${ROOT}/..`

function candidatePrompt(c) {
  const sourcesBlock = c.sources.map(s => {
    return `- ../../${s.axis === '04' ? '04-observability-replay' : s.axis === '01' ? '01-oss-harness-internals' : s.axis === '02' ? '02-provider-runtime-context' : s.axis === '03' ? '03-flow-optimization-papers' : s.axis === '05' ? '05-evaluation-benchmarks' : s.axis === '06' ? '06-memory-systems' : s.axis === '07' ? '07-standardization-interop' : s.axis === '08' ? '08-subagent-delegation' : s.axis === '09' ? '09-privacy-injection' : s.axis === '12' ? '12-context-compression-algorithms' : s.axis === '13' ? '13-kv-cache-workflow' : ''}/src-${s.slug}.md  (${s.kind})`;
  }).join('\n');

  return `당신은 AI 에이전트 하네스(runtime) 분야를 전혀 모르는 초보 개발자에게, "후속 연구 후보 하나"를 쉽게 설명하는 한국어 HTML 페이지 작성자입니다.

작성할 파일: ${ROOT}/candidate-${c.num}.html

대상 후보:
- 번호: 후보 ${c.num}
- 제목: ${c.title}
- 매핑되는 6개 공백: ${c.gaps.join(', ')}
- 메커니즘 (한국어로 짧게): ${c.mechanism}
- 결과물 모양: ${c.output}
- 예상 소요: ${c.weeks}
${c.mustDo ? '- 이 후보는 우리 프로젝트가 절대 빠지면 안 되는 핵심 후보입니다. 강조하세요.' : ''}

이 후보가 인용하는 모든 출처 (디스크 위치):
${sourcesBlock}

각 출처의 한국어 설명은 같은 출처 폴더의 explainer-<slug>.ko.md 파일에 있습니다. 예: ../../04-observability-replay/explainer-001-otel-genai-attribute-registry.ko.md

작업 순서:
1. ${EXPLAINER_BASE}/EXPLAINER_RANKING.ko.md 와 LANDSCAPE_AND_SOURCES.md 의 "2026-08-24 추가분" 섹션을 Read로 빠르게 확인.
2. 위 출처 목록의 각 src 파일을 Read로 한 번씩 확인 (프론트매터 + 본문 발췌).
3. 같은 슬러그의 explainer-<slug>.ko.md 도 Read로 확인 (이미 한국어로 풀어져 있음).
4. 아래 형식으로 **${ROOT}/candidate-${c.num}.html** 파일을 Write로 작성하세요.

디자인 토큰: 같은 폴더의 **shared.css** 파일을 link 로 포함하세요. 절대 인라인으로 CSS 를 다시 쓰지 마세요.
  <link rel="stylesheet" href="shared.css">

디자인 원칙:
- 큰 hero 는 작게, 본문 위계에 무게. hero 안에는 후보 번호와 제목, 한 줄 deck 만.
- 공유 CSS 의의 모든 토큰을 그대로 쓰세요. 색·그림자·테두리를 새로 만들지 마세요.
- 인라인 SVG 1~2장 포함. 후보가 주장하는 메커니즘을 박스·화살표로. 각 도시는 <figure> 안에 넣고, <figcaption> 으로 한 줄 설명 + 다이어그램이 보여주는 한 가지 명제를 명시.
- 메커니즘이 단순한 후보는 도식 1장. 메커니즘이 복합한 후보(예: 후보 4 counterfactual 단위, 후보 6 blackbox proxy, 후보 7 subagent IR, 후보 13 closed harness) 는 2장 권장.
- 코드·옵션명·API 명은 monospace 그대로 (예: \`UserTask.context\`, \`List LLMMessage\`, \`gen_ai.*\`, \`compact_threshold\`, \`cache_salt\` 등).
- 출처 박스에는 슬러그만 (예: \`src-001-otel-genai-attribute-registry.md\`) 와 kind 만 (paper / oss / docs / blog / spec). URL 도 괜찮음.

작성 원칙:
- **번역하지 말고 설명하세요.** 출처 원문을 그대로 옮기지 말고 당신 자신의 말로 풀어 쓰세요. 직접 인용은 25단어 이내.
- **초보 개발자 눈높이.** "하네스", "lineage", "KV 캐시", "OTel" 같은 용어가 나오면 한 문장으로 풀어준 뒤 사용하세요. 일상 비유 환영.
- **"구체적으로 무엇을 만들 것인가"** 를 코드·벤치마크 이름·수치로 명시하세요. 추상적이지 않게.
- **"왜 우리 프로젝트 제약 안에서 가능한가"** 를 분명히. 정책 만들지 않음·기존 OSS 묶기·폐쇄형 추측 회피가 보이면 됩니다.
- **첫 1주일 시작 동작** 을 매우 구체적으로 (코드 위치·쿼리·동작 횟수).).
- **어려운 점** 은 솔직하게. "이 도구가 이미 비슷한 걸 했다" 류의 차별화 부담도 적어주세요.
- **다른 프로젝트가 가져다 쓸 수 있는 문장** 한 줄은 반드시 포함.

필수 섹션 (이 순서로):
1. hero — 후보 번호·제목·한 줄 deck
2. fact-grid — 예상 소요·매핑 공백·결과물 모양·기반 출처 수
3. 한 줄 요약 ("이 후보는 왜 필요한가")
4. "무엇을 만들 것인가" (메커니즘 초보자용 풀어쓰기) + 인라인 SVG 다이어그램 1
5. "왜 우리 제약 안에서 가능한가"
6. "기존 출처를 어떻게 묶어 쓰는가" — 각 출처의 역할 1문장 + 어떤 도구를 어떻게 합치는지 + (해당 시) 인라인 SVG 다이어그램 2
7. "첫 1주일 시작 동작" — 구체적 코드 위치, 작업 횟수
8. "어려운 점 / 알 수 없는 점" — 솔직한 한계
9. "다른 프로젝트가 가져다 쓸 수 있는 문장" — 한 줄 박스
10. "근거가 된 출처" — sources 박스 (위에서 받은 슬러그·kind)
11. footer — "이전 후보 / 다음 후보 / 인덱스로" 링크

브레드크럼과 prev/next 링크는 같은 폴더의 다른 candidate-XX.html 과 index.html 로 연결.

모든 텍스트는 자연스러운 한국어. 번역투 금지.

완료 시 마지막 줄:
DONE: candidate-${c.num}.html`.trim()
}

phase('Write')
log(`13개 후보 페이지를 13개 서브에이전트가 동시에 작성합니다.`)
const results = await parallel(
  CANDIDATES.map(c => () =>
    agent(candidatePrompt(c), { label: `candidate:${c.num}`, phase: 'Write' })
  )
)

phase('Index')

const indexPrompt = `당신은 13개 후보 페이지를 묶는 인덱스 HTML 작성자입니다.

위치: ${ROOT}/index.html
스타일: 같은 폴더의 **shared.css** 를 link 로 포함. 절대 인라인 CSS 금지.

읽을 자료:
- ${EXPLAINER_BASE}/EXPLAINER_RANKING.ko.md (요약)
- ${ROOT}/candidate-01.html 부터 candidate-13.html 까지 13개 파일을 모두 Read
- ${EXPLAINER_BASE}/projects/01-flow-optimization/README.md (옵션, 프로젝트 정체성 확인)

작성:
${ROOT}/index.html

페이지 구조:
1. hero (compact) — "후속 연구 후보 13개" 제목, "각 후보는 6개 연구 공백 중 어느 것을 메우는가 —, 어떻게 우리 제약을 지키는가" deck, "절대 빠지면 안 되는 3개" 표시.
2. 후보 카드 그리드 13개 (.index-grid, 3열 → 2열 → 1열 반응형). 각 카드:
   - 후보 번호 (예: 01)
   - 제목 (1줄)
   - 매핑 공백 pill (예: "(1) atlas")
   - 예상 소요 pill ("3개월" / "6개월" / "6개월+")
   - "절대 빠지면 안 됨" 인 경우 "Must" 라벨 (마젠타)
   - href="./candidate-XX.html"
3. 페이지 끝에: "5개 후보만 골라 보고 싶다면" 추천 3개(카드 안 추천 사유 한 줄). 5개 추천도 같이 표시해도 됨.
4. footer — 프로젝트 위치, "13개 후보는 EXPLAINER_RANKING.ko.md 의 단계 분류와 별개로 '후속 작업 우선순위'를 다시 정리한 것" 안내.

조건:
- 디자인 토큰은 shared.css 만 사용.
- 후보 카드는 위 예시처럼 .candidate-card 클래스로.
- 라이트/다크 토큰 자동 전환 — 직접 색 지정 금지.
- hero·푸터 모두 shared.css 의 컴포넌트 사용.

완료 시 마지막 줄:
DONE: index.html`

const indexResult = await agent(indexPrompt, { phase: 'Index' })

return {
  candidates_written: results.length,
  index: indexResult
}