// 13개 후보 페이지를 14섹션 구현 가이드로 재작성.
// 모든 후보가 같은 구조, 같은 가이드 컴포넌트(.env-prep, .guide-tree, .guide-steps,
// .guide-fence, .guide-gate, .pitfall, .run-block, .scenario-grid, .ver-pin, .why-inline)를 갖는다.
// shared.css 는 이미 확장됐다.

export const meta = {
  name: 'flow-optimization-candidates-rewrite-2026-08-25',
  description: '13개 후보 페이지를 14섹션 구현 가이드로 재작성. 모든 결정의 "왜" 5계층에 답하고, 환경 0명령 복붙 가능성 + 막힘 해결책 + 테스트 방법을 포함.',
  whenToUse: '후보 페이지가 "초보 개발자가 바로 개발 시작할 수 있는 수준"이 아닐 때',
  phases: [{ title: 'Rewrite' }, { title: 'Index' }]
}

const ROOT = '<REPO_ROOT>/research/2026-08-24-flow-optimization-research/_candidates'

// 각 후보의 핵심 정보. 이전 라운드에서 만든 페이지의 헤더·fact-grid·도식·유사 연구 박스는
// 그대로 두고, 본문 섹션을 14섹션으로 재구성한다.
// Must 후보 3개(01·02·05)는 1000~1200줄, 나머지 10개는 700~900줄.

const META = {
  '01': { title: 'Cross-Harness 통합 Atlas IR — lineage 노드 키 후보',
    gaps: '(1) cross-harness atlas · (2) lineage',
    weeks: '3개월', mustDo: true,
    stack: 'Python 3.11+, pandas, jsonschema, PyYAML, Git submodule, pytest',
    files: ['_candidates/atlas_ir/', 'vendor/{openinference,opentelemetry-semantic-conventions,autogen,langgraph,openhands,hermes}/', 'data/event_taxonomy.json', 'output/atlas_v0_1.csv'],
    whyNot: '왜 AutoGen UserTask.context를 1차 schema로 안 쓰고 OTel gen_ai.*를 1차로 쓰나? — OTel이 표준화 흐름의 중심축이라 7개 schema 후보를 가로축으로 놓았을 때 가장 안정적인 첫 칸이 된다. AutoGen 표현력은 좋지만 표준화 커뮤니티가 적어 2·3차 후보로 박는다.' },
  '02': { title: '"왜 빠졌는가" 코드 라인 단위 노출 비교',
    gaps: '(3) 포함/제외 사유 기록',
    weeks: '3개월', mustDo: true,
    stack: 'Python 3.11+, tree-sitter (Python/TS/Markdown), Git submodule, pytest',
    files: ['_candidates/why_omitted/', 'vendor/{pi,hermes,deepagents,openhands,autogen}/', 'data/omission_events.jsonl', 'output/omission_matrix.csv'],
    whyNot: '왜 regex로 grep하지 않고 tree-sitter를 쓰나? — Pi/Hermes/DeepAgents의 제외 결정은 단순 if문 1줄이 아니라 분기 안에 숨어 있다(예: Hermes의 4단계 분할). regex는 분기 추적에 약하고, tree-sitter는 AST 단위로 분기 조건을 짚어준다.' },
  '03': { title: '공급자별 Opaque/Exposed 경계 매트릭스',
    gaps: '(3) 사유 기록의 한계 · (6) 블랙박스 관측',
    weeks: '6개월',
    stack: 'Python 3.11+, httpx, anthropic/openai/google-cloud-aiplatform/boto3 SDK, pydantic, pytest',
    files: ['_candidates/provider_matrix/', 'data/providers.yaml', 'output/opaque_exposed.csv'],
    whyNot: '왜 OpenTelemetry gen_ai attribute로 emit하지 않고 응답 객체 키 가시성으로 측정하나? — emit은 우리가 통제할 수 있는 영역(우리 wrapper로 emit)이고, 응답 객체 키 가시성은 공급자 정책에 의해 결정되는 외부 사실이다. 정책 경계는 외부 사실로 측정해야 정직하다.' },
  '04': { title: '표준 Counterfactual 단위 정의 + 5개 도구 호환 표',
    gaps: '(4) counterfactual replay',
    weeks: '6개월',
    stack: 'Python 3.11+, phoenix SDK, langsmith SDK, langgraph SDK, agrepl 또는 자체 MITM proxy, pytest',
    files: ['_candidates/cf_unit/', 'vendor/{phoenix,langsmith,langgraph,agrepl,kvflow}/', 'data/cf_tasks.yaml', 'output/cf_compat.csv'],
    whyNot: '왜 새 replay 엔진을 안 만들고 기존 5개를 매핑하나? — Phoenix Span Replay, LangSmith rerun_run, LangGraph time travel이 이미 prod에서 쓰이고 있어 우리 엔진으로 갈아타게 할 인센티브가 약하다. 호환 표 + 변환 어댑터가 가장 빠른 길이다.' },
  '05': { title: '5-Metric 통합 평가 Runbook',
    gaps: '(5) 다중 메트릭 + 노출',
    weeks: '3개월', mustDo: true,
    stack: 'Python 3.11+, pandas, pydantic, subprocess, JSON schema, BFCL/Notation Matters/AgentX/llm-d/AgentLeak 어댑터',
    files: ['_candidates/runner/', 'vendor/{agentx-harness,notation-matters,AgentLeak,llm-d}/', 'data/{tasks,tasks_quality}.yaml', 'output/{result,trace}.json'],
    whyNot: '왜 result.json 한 줄 포맷인가 (CSV나 Parquet이 아니라)? — 같은 trace에서 5개 출처의 측정 함수가 부르는 시그니처를 "{(trace_id, metric_name) -> float}" 로 통일하고 결과를 한 줄 JSON으로 모으면 사람이 grep 가능하고 도구가 stream으로 읽을 수 있다.' },
  '06': { title: 'Black-box 관측 가능성 매트릭스 + MITM Proxy 프로토콜',
    gaps: '(6) 블랙박스 관측',
    weeks: '3개월',
    stack: 'Python 3.11+, opentelemetry-api, opentelemetry-sdk, OpenLLMetry, helicone 헤더, FastAPI/aiohttp proxy',
    files: ['_candidates/blackbox_proxy/', 'proxy/{server,interceptor}.py', 'data/closed_tasks.yaml', 'output/{proxy_trace,visibility}.json'],
    whyNot: '왜 OTel exporter 1개가 아니라 MITM proxy까지 만드나? — OTel exporter는 우리 코드 안에 들어가는 호출만 캡처한다. Claude Code/Codex 같은 폐쇄형 하네스는 우리 exporter가 없으니 캡처 불가. 와이어에서 가로채는 MITM proxy가 외부 관측의 마지막 카드다.' },
  '07': { title: 'Subagent 위임 Lineage IR 표준화',
    gaps: '(2) lineage',
    weeks: '6개월',
    stack: 'Python 3.11+, autogen-agentchat SDK, openai-agents SDK, langgraph SDK, pydantic, jsonschema',
    files: ['_candidates/subagent_ir/', 'vendor/{autogen,openai-agents,langgraph,openhands,strands}/', 'data/{delegation_matrix,loss_ir}.csv', 'output/subagent_ir_v0_1.json'],
    whyNot: '왜 IR 키 후보를 1개만 들고 가지 않고 5개 후보를 들고 가나? — 5개 프레임워크가 같은 "위임"을 다르게 표현해서, 우리 IR을 1개로 고정하면 그 중 하나와 안 맞는다. 후보별로 IR 변환을 모으고 "최소공통분모"를 2차에 박는 2-pass 방식이 안전.' },
  '08': { title: 'KV-cache 동작을 Lineage의 한 Layer로 흡수',
    gaps: '(1) atlas 일관성 · (5) cache 메트릭',
    weeks: '6개월',
    stack: 'Python 3.11+, vLLM 0.11+, SGLang 0.4+, Mooncake trace SDK (있으면), llm-d client',
    files: ['_candidates/kvcache_layer/', 'vendor/{vllm,sglang,llm-d}/', 'data/cache_blocks.json', 'output/{kvcache_atlas,hit_loss}.csv'],
    whyNot: '왜 vLLM 0.11 이상을 고집하나? — 0.10 이전은 default hash가 xxhash이고 0.11에서 sha256으로 바뀌었다. 라인지를 "해시 키"에 묶을 때 알고리즘이 흔들리면 lineage가 흔들린다.' },
  '09': { title: 'PII 마스킹 + 내부 채널 노출 통합 측정 파이프라인',
    gaps: '(5) 노출 축',
    weeks: '3개월',
    stack: 'Python 3.11+, presidio-analyzer, presidio-anonymizer, AgentLeak scorer, OWASP LLM01 태그 vocab, pytest',
    files: ['_candidates/pii_pipeline/', 'data/{pii_taxonomy,internal_channels}.yaml', 'pipeline/{mask,score,export}.py', 'output/pipeline_report.json'],
    whyNot: '왜 새 PII 엔진을 안 만들고 Presidio를 쓰나? — Presidio의 25+ 엔티티 타입이 사실상 표준이고, 커뮤니티에서 운영 노하우가 가장 많다. 새 엔진을 만들면 "왜 표준을 안 쓰냐"는 질문부터 답해야 한다.' },
  '10': { title: '압축 알고리즘 × RULER/Lost-in-the-Middle 동시 측정',
    gaps: '(5) 품질 축 · (3) 보존율',
    weeks: '6개월',
    stack: 'Python 3.11+, llmlingua, transformers, RULER evaluator, NoLiMa evaluator, vllm 0.11+ (서빙)',
    files: ['_candidates/compression_bench/', 'vendor/{LLMLingua,RULER,NoLiMa}/', 'data/{tasks_compression,litm_v2}.yaml', 'output/{compression_x_ruler,litm_position}.csv'],
    whyNot: '왜 새 압축기를 안 만들고 5개 OSS 압축기만 묶나? — 이미 LLMLingua·LLMLingua-2·LongLLMLingua·ACON·Hermes 4단계가 OSS로 공개돼 있어, 새 압축기를 만드는 시간에 묶는 게 낫다.' },
  '11': { title: 'OTel agent span Revision 추적 + OpenInference Divergence',
    gaps: '(6) 표준 진화',
    weeks: '3개월',
    stack: 'Python 3.11+, git (저장소 commit hash 추적), GitHub Actions cron, JSON schema, jsonschema',
    files: ['_candidates/otel_divergence/', 'data/{otel_revisions,openinference_revisions}.jsonl', 'scripts/fetch_revisions.py', 'output/divergence_timeseries.json'],
    whyNot: '왜 매달 cron이 아니라 GitHub Actions on schedule? — OTel과 OpenInference 저장소 모두 GitHub라 Actions가 webhook 가능. cron 자체는 가능하지만 별도 호스팅이 필요해 Actions cron이 무료·간단.' },
  '12': { title: 'MemoHarness 6 Editable Dimensions 외부 평가',
    gaps: '(2) lineage 후보 · (3) 사유 기록',
    weeks: '6개월+',
    stack: 'Python 3.11+, Git submodule (5 OSS), 수기 code audit, jsonschema, pandas',
    files: ['_candidates/memohem_audit/', 'vendor/{memoharness,pi,hermes,openhands,autogen,crewai}/', 'data/6dims.json', 'output/audit_matrix.csv'],
    whyNot: '왜 audit 도구를 안 쓰고 수기 code audit인가? — 6 dimensions의 의미가 코드 주석이 아니라 분기 안에 흩어져 있어, AST 분석만으로는 "이 dimension에 해당한다"고 박기 어렵다. 수기 + AST 보조가 현실적.' },
  '13': { title: '폐쇄형 하네스 Black-box Replay Protocol',
    gaps: '(6) 블랙박스 관측',
    weeks: '6개월',
    stack: 'Python 3.11+, helicone 헤더 SDK, OpenLLMetry, phoenix trace, FastAPI MITM proxy, jsonline replay',
    files: ['_candidates/closed_replay/', 'proxy/{recorder,replayer}.py', 'data/closed_30_tasks.yaml', 'output/{closed_visibility,replay_diff}.json'],
    whyNot: '왜 한 프로토콜이 아니라 3계층(헤더 + MITM + replay)을 쓰나? — 헤더만으로는 호출은 묶이지만 메시지 본문은 안 잡힘. MITM만으로는 호출은 잡히지만 호출 간 lineage가 안 잡힘. Replay는 잡은 호출을 결정론적으로 다시 실행. 셋이 합쳐져야 완전한 관측.' }
}

function rewritePrompt(num) {
  const m = META[num]
  return `당신은 AI 에이전트 하네스 분야를 **전혀 모르는 초보 개발자**에게 한 후보의 **구현 가이드**를 쓰는 한국어 편집자입니다.

읽을 파일: ${ROOT}/candidate-${num}.html  (이미 한 번 작성된 페이지. 기존 hero·fact-grid·도식·박스 일부를 유지하되 본문 섹션을 14섹션으로 재구성한다.)
스타일: ${ROOT}/shared.css (이미 가이드 컴포넌트 .env-prep, .guide-tree, .guide-steps, .guide-fence, .guide-gate, .pitfall, .run-block, .scenario-grid, .ver-pin, .why-inline 가 추가됐다)

대상 후보:
- 번호: ${num}
- 제목: ${m.title}
- 매핑 공백: ${m.gaps}
- 예상 소요: ${m.weeks}
${m.mustDo ? '- 절대 빠지면 안 되는 후보 — 더 두껍게 (목표 1000~1200줄).' : '- 일반 후보 (목표 700~900줄).'}

기술 스택 (이미 확정):
${m.stack}

핵심 파일 (이미 확정):
${m.files.join('\n')}

"왜 이 결정인가" 1줄 메모 (그대로 활용):
${m.whyNot}

기반 출처: 같은 폴더의 explainer-<slug>.ko.md와 src-<slug>.md를 Read 로 확인. EXPLAINER_RANKING.ko.md와 LANDSCAPE_AND_SOURCES.md의 2026-08-24 추가분도 필요시 확인.

기존 페이지 보존: 기존 hero, fact-grid, 한 줄 요약, 첫 도식(SVG), 마지막 "다른 프로젝트가 가져다 쓸 수 있는 문장", "근거가 된 출처" 박스는 유지하되, 본문 가운데 8섹션을 14섹션 구조로 다시 짜라.

작업 순서:
1. ${ROOT}/candidate-${num}.html 을 Read.
2. ${ROOT}/shared.css 의 새 클래스들을 확인 (.env-prep, .guide-tree, .guide-steps, .guide-fence, .guide-gate, .pitfall, .run-block, .scenario-grid, .ver-pin, .why-inline).
3. 기존 "유사 연구가 이미 있는데도 왜 기회인가" + "이 문제가 풀리지 않아 발견된 시그널" 섹션은 그대로 유지 (이미 잘 만들어졌다).
4. 본문 가운데 8섹션을 다음 14섹션 구조로 재구성:
   (1) Hero — 기존 유지
   (2) 한 줄 요약 + fact-grid — 기존 유지
   (3) 왜 이 후보가 필요한가 — 기존 "기회 정당화" 두 섹션을 흡수
   (4) 무엇을 만들 것인가 — 기존 도식 1 + 메커니즘 설명 유지
   (5) 어떻게 만들 것인가 — **새 섹션**: 기술 스택 + 디렉토리 + 도식 (큰 결정 트리)
   (6) 환경 준비 (.env-prep) — **새 섹션**: OS·Python 버전·git submodule·pip install 명령
   (7) 디렉토리 레이아웃 (.guide-tree) — **새 섹션**: 트리 그림 + 각 파일 한 줄 설명
   (8) 구현 단계 (.guide-steps) — **새 섹션**: 파일별로 STEP01부터 STEP10 이상. 각 step에 (.guide-fence) 코드 + (.guide-gate) 통과 조건.
   (9) 첫 실행 명령 (.run-block) — **새 섹션**: 명령 + 예상 출력
   (10) 자주 막히는 지점 (.pitfall × 7~10) — **새 섹션**: 함정, 증상, 해결
   (11) 테스트 방법 — **새 섹션**: 정량 테스트 1~2개 + 통과 기준
   (12) 다른 프로젝트 시나리오 (.scenario-grid × 4) — **새 섹션**: 메모리·보안·과추론·트랜잭션 각각 1줄
   (13) 기존 출처와 한계 — 기존 두 섹션 유지
   (14) 근거가 된 출처 — 기존 박스 유지

5. **반드시 답해야 하는 "왜" 5계층** — 본문 곳곳에 .why-inline 박스로 답한다:
   - 왜 이 후보가 필요한가 (3번 섹션)
   - 왜 이 출처들을 묶는가 (4·5번 섹션)
   - 왜 이 디렉토리 구조인가 (7번 섹션)
   - 왜 이 순서로 개발하는가 (8번 섹션)
   - 왜 이 도구/버전인가 (6·8번 섹션)

6. **반드시 포함할 "가이드 코드"**:
   - STEP01: 디렉토리 만들기 + git submodule 받기 (실제 명령)
   - STEP02: 첫 스크립트 (hello.py 같은 최소 코드, 10에서 30줄)
   - STEP03: 핵심 로직 (이 후보가 실제로 무엇을 만드는지에 대한 골격 코드, 30에서 80줄)
   - STEP04: trace 출력 또는 매트릭스 출력
   - 각 step 끝에 (.guide-gate) 통과 조건 1개

7. **반드시 포함할 "자주 막히는 지점"** (.pitfall × 7개 이상):
   - 의존성 충돌 (예: numpy 버전)
   - API 키 미설정 (예: OPENAI_API_KEY)
   - trace 누락 (예: OTel exporter 안 켜짐)
   - hash 미스매치 (예: cache_salt 안 붙음)
   - 비동기 race condition (예: multi-agent 동시 trace)
   - 인코딩 (예: 한글 프롬프트 인코딩 깨짐)
   - subprocess hang (예: 외부 도구가 stdin을 닫지 않음)
   - 권한 (예: vendor/ 디렉토리가 read-only)

8. **반드시 답할 초보자 질문** (각 STEP마다 .why-inline 박스):
   - "왜 이렇게 시작하나?"
   - "왜 이 순서인가? 순서 바꾸면 안 되나?"
   - "왜 이 도구인가? 다른 도구는 안 되나?"
   - "왜 이 버전을 고집하나?"
   - "왜 하필 이 파일에 이 함수가 있나?"

9. 분량: Must 후보 3개 (01·02·05)는 1000~1200줄, 나머지 10개는 700~900줄. 14섹션 모두 빠짐없이 채운다.

10. 디자인 원칙:
    - 기존 디자인 토큰만 사용 (shared.css).
    - 새 색·그림자 만들지 말 것.
    - 코드 펜스는 .guide-fence (pre 스타일 그대로).
    - "DONE:" 같은 워크플로우 신호 절대 출력 금지.
    - 기존 도식 1 (인라인 SVG) 유지, 새로 도식 2 (디렉토리 트리) 추가해도 됨.

완료 시 마지막 줄:
"완료: candidate-${num}.html, N줄, 14섹션 모두 채움.".trim()
`.trim()
}

phase('Rewrite')
log(`13개 후보 페이지를 14섹션 구현 가이드로 13개 서브에이전트가 동시에 다시 씁니다.`)
const results = await parallel(
  Object.keys(META).map(num => () =>
    agent(rewritePrompt(num), { label: `rewrite:${num}`, phase: 'Rewrite' })
  )
)

phase('Index')
log('인덱스 페이지 갱신 — 각 카드에 "구현 가능성 1줄" 추가.')

const indexPrompt = `당신은 인덱스 페이지를 갱신하는 편집자입니다.

위치: ${ROOT}/index.html

읽을 자료:
- ${ROOT}/index.html (현재 인덱스)
- ${ROOT}/shared.css (확장된 디자인 토큰)
- ${ROOT}/candidate-01.html 부터 candidate-13.html 까지 13개 (이 라운드에서 14섹션으로 재작성된 상태)

작업:
${ROOT}/index.html

추가·수정:
1. 각 candidate-card 안에 .doable 1줄 추가. 카드 하단 .tags 다음에 위치.
   형식: <p class="doable">구현 시작: N일 / N개 파일 / ...</p>
   예: 후보 01 — "구현 시작: 5일 / 8개 파일 / Git submodule"
   예: 후보 05 — "구현 시작: 3일 / 6개 파일 / Git submodule + JSON schema"
   예: 후보 10 — "구현 시작: 5일 / 7개 파일 / LLMlingua + RULER + NoLiMa"
   각 후보의 META 정보를 참고해 정확한 숫자를 적는다.

2. 인덱스 상단에 작은 안내 배너 1개 추가: "모든 후보는 이제 '초보 개발자가 바로 손대 는 14섹션 구현 가이드'입니다. 환경 0명령 복붙 → 디렉토리 → 파일별 구현 → 테스트 → 함정까지 다룹니다."

3. 절대 기존 candidate-card의 다른 구조(h3, tags, .must)는 건드리지 말 것.

4. shared.css 의 .doable 클래스가 정의돼 있음 (오렌지 accent-2 색).

5. 디자인 일관성 유지.

완료 시 마지막 줄:
"완료: index.html, .doable 1줄 × 13장 추가.".trim()
`

const indexResult = await agent(indexPrompt, { phase: 'Index' })

return { candidates_rewritten: results.length, index: indexResult }