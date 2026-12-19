// 11축 flow-optimization research workflow
// 실행: Workflow({ scriptPath: '...' })
// 산출 위치: ROOT_DIR 아래 src-*.md 백업 + 기존 LANDSCAPE_AND_SOURCES.md 하단 갱신

export const meta = {
  name: 'flow-optimization-research-2026-08-24',
  description: '11축 병렬 리서치 → 검증 → 종합. 모든 출처는 src-*.md로 백업, 원문 URL 포함, 부모 research 폴더에 저장.',
  whenToUse: 'flow-optimization 프로젝트의 1차 외부 자료 정리를 시작할 때',
  phases: [
    { title: 'Search' },
    { title: 'Verify' },
    { title: 'Synthesize' }
  ]
}

const ROOT_DIR = '<REPO_ROOT>/research/2026-08-24-flow-optimization-research'
const LANDSCAPE = '<REPO_ROOT>/projects/01-flow-optimization/LANDSCAPE_AND_SOURCES.md'

const AXES = [
  { id: '01', folder: '01-oss-harness-internals',
    name: 'OSS 하네스 내부 입력 조립',
    queries: [
      'Pi harness open source context assembly',
      'Hermes agent context composition source code',
      'OpenHands orchestrator subagent context flow',
      'Microsoft Orchard agent runtime input assembly',
      'LangChain DeepAgents harness internals'
    ],
    focus: 'Pi, Hermes, OpenHands, Orchard, LangChain DeepAgents, AutoGen, CrewAI가 어떻게 모델 입력을 만드는지. GitHub 코드와 공식 문서를 1차 출처로 사용.' },
  { id: '02', folder: '02-provider-runtime-context',
    name: '제공자 런타임 컨텍스트 관리',
    queries: [
      'Anthropic prompt caching context editing tool search 2026',
      'OpenAI programmatic tool calling reasoning effort compaction',
      'Google Vertex AI runtime context management agent',
      'Bedrock AgentCore context window optimization'
    ],
    focus: 'Anthropic(2026-08-23 이후 변경), OpenAI 최신, Google Vertex, Bedrock의 prompt caching, context editing, tool search, programmatic tool calling, reasoning effort 공식 문서.' },
  { id: '03', folder: '03-flow-optimization-papers',
    name: '흐름 최적화·lineage 논문',
    queries: [
      'context lineage replay agent research arxiv 2025 2026',
      'prompt flow provenance LLM agent what-if',
      'multi-harness comparison atlas agent prompt',
      'context inclusion exclusion rationale agent'
    ],
    focus: 'context lineage, replay, atlas, counterfactual, multi-metric eval 관련 2025-2027 arXiv/학회 논문.' },
  { id: '04', folder: '04-observability-replay',
    name: '관측·counterfactual replay 도구',
    queries: [
      'OpenTelemetry GenAI semantic conventions agent',
      'OpenInference Arize Phoenix agent tracing',
      'LangSmith Helicone agent trace replay',
      'counterfactual replay agent debug SDK'
    ],
    focus: '블랙박스 trace SDK, lineage SDK, counterfactual/replay 도구. OpenTelemetry GenAI, OpenInference, LangSmith, Helicone, Arize Phoenix 포함.' },
  { id: '05', folder: '05-evaluation-benchmarks',
    name: '하네스 평가 벤치마크',
    queries: [
      'agent benchmark multi-metric token cost cache latency 2026',
      'Harness-Bench follow-up evaluation',
      'SWE-bench agent context efficiency benchmark',
      'compression benchmark agent trajectory 2026'
    ],
    focus: '토큰·품질·캐시·민감정보 노출을 함께 측정하는 공개 벤치마크. Harness-Bench 후속/대안.' },
  { id: '06', folder: '06-memory-systems',
    name: '메모리·검색 시스템',
    queries: [
      'Letta MemGPT memory lifecycle agent 2026',
      'MemoHarness memory augmented agent',
      'agent retrieval augmented context memory hierarchy',
      'long-term memory agent compress recall'
    ],
    focus: 'Letta/MemGPT, MemoHarness, 메모리 프로젝트와의 책임 경계. 메모리 수명주기와 검색.' },
  { id: '07', folder: '07-standardization-interop',
    name: '표준화·상호운용 (MCP/OTel/A2A/OpenInference)',
    queries: [
      'Model Context Protocol MCP standard agent',
      'A2A Agent2Agent protocol Agentic AI Foundation 2026',
      'OpenTelemetry GenAI semantic conventions',
      'OpenInference OpenTelemetry Agent interoperability'
    ],
    focus: 'MCP, OpenTelemetry GenAI Semantic Conventions, A2A, OpenInference. AWS Open Source 통합, Google의 A2A 기증 등.' },
  { id: '08', folder: '08-subagent-delegation',
    name: 'subagent·위임 흐름',
    queries: [
      'subagent context handoff orchestration pattern',
      'Microsoft Agent Framework handoff orchestration',
      'LangGraph AutoGen multi-agent context delegation',
      'OpenHands subagent delegation context propagation'
    ],
    focus: '부모↔서브 컨텍스트 핸드오프 패턴. OpenHands 서브에이전트, AutoGen group chat, LangGraph state, Microsoft Handoff orchestration.' },
  { id: '09', folder: '09-privacy-injection',
    name: '민감정보·프롬프트 인젝션·노출 측정',
    queries: [
      'PromptInject JailbreakBench AdvBench red team dataset',
      'PII detection agent trace sensitive information exposure',
      'prompt injection benchmark 2026 dataset',
      'membership inference agent prompt leak'
    ],
    focus: 'PII detection on traces, PromptInject/JailbreakBench/AdvBench, red-teaming, 노출 측정 도구.' },
  { id: '12', folder: '12-context-compression-algorithms',
    name: '컨텍스트 압축 알고리즘 (알고리즘/평가/실패 3하위)',
    queries: [
      'SWCC sliding window context compression agent',
      'MESA memory efficient hierarchical compression',
      'CompressionBench-v2 evaluation suite',
      'Lost in the Middle 2.0 compressed context bias',
      'StreamingLLM tool use agent accuracy degradation',
      'adaptive token budget agent compression',
      'MDP sliding window summarization theoretical bound'
    ],
    focus: '알고리즘(SWCC, MESA, RSER, ATB), 평가(CompressionBench-v2, critical analysis 2025-2026), 실패(Lost in the Middle 2.0, StreamingLLM 도구 호출), MDP 이론.' },
  { id: '13', folder: '13-kv-cache-workflow',
    name: 'KV-cache 워크플로우 설계',
    queries: [
      'KVFlow prefix cache agent workflow',
      'vLLM prefix cache hit rate agent production',
      'how LLM agent loops break caching drain GPU',
      'prefix cache aware routing distributed LLM inference',
      'ACK GIE Alibaba cloud cache hit rate'
    ],
    focus: '에이전트 루프가 캐시 적중률을 떨어뜨리는 패턴과 회복. KVFlow, vLLM, Modular, ACK GIE, llm-d.' }
]

function searchPrompt(axis) {
  return `당신은 ${axis.id}번 축 "${axis.name}" 리서치 에이전트입니다.

목표 디렉토리: ${ROOT_DIR}/${axis.folder}/
랜드스케이프 기존 문서 경로: ${LANDSCAPE}

핵심 포커스: ${axis.focus}

검색 초기 쿼리 (실행하면서 수정·추가 가능):
${axis.queries.map((q, i) => `  ${i + 1}. ${JSON.stringify(q)}`).join('\n')}

작업 단계:
1. 위 쿼리로 WebSearch 3-5회, 다양한 각도에서.
2. ${LANDSCAPE}를 Read로 한 번 읽어 이미 등재된 출처와 중복되지 않게 선별.
3. 가치가 높은 출처 8-12개 선별 (학술논문 > 공식문서 > OSS코드 > 블로그 > 기타).
4. 각 출처마다 WebFetch로 원문 내용을 받되, 403/로그인 필요 시 access_notes에 사실만 적기. PDF는 WebFetch의 pages 매개변수로 1~10 범위 발췌.
5. ${ROOT_DIR}/${axis.folder}/src-XXX-<slug>.md 파일을 Write로 저장 (XXX는 3자리 0패딩, slug는 영문).

파일 프론트매터 형식:
---
id: src-XXX
fetched_at: <ISO 8601, 예: 2026-08-24T10:30:00Z>
url: <원문 URL>
canonical_url: <있으면, 없으면 비움>
source_type: paper | oss-code | documentation | blog | benchmark | forum | news
title: <제목>
authors: ["..."]   (없으면 [])
organization: <출처 단체>
published_or_released: <날짜 또는 "access only">
relevance_axes: ["${axis.id}"]
already_in_landscape: yes | no   (기존 LANDSCAPE_AND_SOURCES.md에 있으면 yes)
duplicate_of: src-YYY   (중복이면, 아니면 비움)
reliability: primary | secondary | community | unverified
access_notes: "<403이면 사실 기록, PDF pages=N, 부분 캡처 등>"
---

# 원문 발췌 / 본문

> 발췌 또는 본문 전체. 충실히 보존. 너무 길면 핵심 섹션 발췌+핵심 인용.

# 우리 프로젝트와의 연결

> 이 자료가 LANDSCAPE_AND_SOURCES.md 6개 연구 공백 중 어디에 매핑되는지 1-3줄.
> (1) atlas, (2) lineage, (3) 포함/제외 이유, (4) counterfactual replay, (5) 다중 메트릭+노출, (6) 블랙박스 관측

# 추후 검증 필요

> 직접 코드/논문 본문으로 재확인할 항목. 없으면 "없음".
---

6. 진행 기록: ${ROOT_DIR}/_internal/search-log.md 에 본 축 섹션을 Append로 추가:
   ## ${axis.id} ${axis.name}
   - 검색 쿼리: ...
   - 발견 URL: ...
   - 저장 파일: src-001-..., src-002-...
   - 제외 사유: ...

7. 조기 종료 조건: 8개 도달 또는 WebSearch 5회 연속 신규 hit 0개.
8. 추측 금지 — 충실히 발췌한 본문만으로 작성.

완료 시 마지막 줄:
SAVED: <N> files
LAST: src-XXX-<slug>.md
KEY: <3-5 keywords>`.trim()
}

phase('Search')
log(`Search phase: ${AXES.length}개 축을 병렬로 시작 (각 축 독립 Search 에이전트)`)
const searches = await parallel(
  AXES.map(axis => () =>
    agent(searchPrompt(axis), {
      label: `search:${axis.id}`,
      phase: 'Search'
    })
  )
)

phase('Verify')
log('Verify phase: 모든 src-*.md의 URL·중복·신뢰도 검증')

const verifyPrompt = `당신은 모든 axis 결과의 통합 검증 에이전트입니다.

입력:
- ${ROOT_DIR}/ 아래 모든 src-*.md 파일
- ${ROOT_DIR}/_internal/search-log.md
- ${LANDSCAPE}

산출물:
1. ${ROOT_DIR}/_internal/dedup-manifest.json
   구조 예시:
   {
     "files_total": 0,
     "by_axis": { "01": 0, "02": 0, ..., "13": 0 },
     "duplicates": [{ "a": "src-001", "b": "src-005", "reason": "동일 arXiv ID" }],
     "url_failures": [{ "file": "src-XXX", "url": "...", "reason": "..." }],
     "reliability_breakdown": { "primary": 0, "secondary": 0, "community": 0, "unverified": 0 },
     "already_in_landscape": { "yes": 0, "no": 0 },
     "coverage_gaps": ["...축 13은 6개 미만, 추가 권장..."]
   }

2. ${ROOT_DIR}/_internal/verification-summary.md (한국어, 1페이지 분량)

검증 방법:
- 각 src-*.md 파일을 Read로 열어 프론트매터 추출
- 각 URL을 WebFetch로 한 번 더 확인 (HTTP 200/4xx/5xx). 5xx면 access_notes에 사실 기록.
- 본문 동일·유사 출처를 duplicate_of로 연결
- reliability 재평가 (primary=공식/논문, secondary=블로그/커뮤니티 등)
- 누락 축·부실 축 식별 (축당 8개 미만이면 coverage_gaps에 기록)

완료 시 마지막 줄:
VERIFIED: <files_total>
DUPLICATES: <int>
GAPS: <축 목록>`

const verified = await agent(verifyPrompt, { phase: 'Verify' })

phase('Synthesize')
log('Synthesize phase: 통합 요약 + 기존 LANDSCAPE 문서 갱신')

const synthPrompt = `당신은 모든 리서치 결과를 통합·요약하고 기존 문서를 갱신하는 합성 에이전트입니다.

입력:
- ${ROOT_DIR} 전체 (모든 src-*.md, dedup-manifest.json, verification-summary.md, search-log.md)
- 기존 ${LANDSCAPE}

산출물:
1. ${ROOT_DIR}/_internal/synthesis.md (2-4페이지 한국어)
   - 축별 요약 (각 1-2문단, 핵심 발견 + 가장 가치 있는 자료 1-2개 인용)
   - 6개 연구 공백의 진행 상태 업데이트 (이전→이후)
   - 축간 교차 관찰 (예: ⑦ 표준화 ↔ ④ 관측의 연결, ⑫ 압축 ↔ ③ lineage의 연결)
   - 미해결 질문과 다음 리서치 사이클 후보

2. ${LANDSCAPE} 파일 Read → 파일 **하단에만** 다음 섹션 부착 (Edit/Write):
   ## 2026-08-24 추가분

   ### 새로 추가된 자료 (총 N개)

   #### {축 번호} {축 이름}
   - <title> ([source_type], <reliability>) — <url>
   - ...

   ### 기존 '성숙도 지도' 표·'연구 공백' 리스트 갱신
   <변경이 있으면 마크다운 표 형태로 직접 갱신, 변경 없으면 '갱신 없음'>

   ### 출처 색인

   새 자료 백업 위치: ${ROOT_DIR}/

   ※ 기존 내용(원본 표·기존 출처)은 절대 수정·삭제하지 말 것. **부착만**.

3. ${ROOT_DIR}/README.md (이 폴더 진입 시 목차·축별 인덱스·진행 상태)

완료 시 마지막 줄:
SYNTHESIZED: <3개 문서 작성됨>
APPEND: <LANDSCAPE '2026-08-24 추가분' 부착됨>`

const synthesized = await agent(synthPrompt, { phase: 'Synthesize' })

return {
  search_axes: AXES.length,
  verify: verified,
  synthesize: synthesized
}
