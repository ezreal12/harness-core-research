// 129개 src-*.md 각각에 초보자용 한국어 설명 문서(explainer-*.ko.md)를 형제 파일로 생성.
// 완료 후 전체를 종합한 중요도 랭킹 문서를 별도 생성.
// 실행: Workflow({ scriptPath: '...' })

export const meta = {
  name: 'flow-optimization-explainers-2026-08-24',
  description: '129개 리서치 출처 각각에 대해 초보자용 한국어 설명(무엇을 개발했는지, 개발/상용화 단계) 문서를 병렬 서브에이전트로 작성하고, 마지막에 중요도 랭킹 종합 문서를 만든다.',
  whenToUse: 'flow-optimization 리서치의 원문 백업을 초보 개발자가 읽을 수 있는 개별 설명 문서로 바꿀 때',
  phases: [
    { title: 'Explain' },
    { title: 'Rank' }
  ]
}

const ROOT_DIR = '<REPO_ROOT>/research/2026-08-24-flow-optimization-research'

const AXES = {
  '01-oss-harness-internals': [
    '001-pi-system-prompt-code', '002-pi-dev-official-site', '003-hermes-agents-md',
    '004-hermes-context-compression', '005-orchard-readme', '006-deepagents-overview',
    '007-deepagents-context-engineering', '008-deepagents-github-readme', '009-openhands-events-arch',
    '010-openhands-path-to-v1', '011-autogen-agent-chat', '012-crewai-processes'
  ],
  '02-provider-runtime-context': [
    '001-anthropic-advanced-tool-use', '002-anthropic-context-engineering', '003-openai-responses-compaction',
    '004-google-memory-bank', '005-openai-reasoning-effort', '006-bedrock-agentcore-harness',
    '007-claude-tool-reference', '008-bedrock-claude-tool-use', '009-openai-agents-sessions',
    '010-anthropic-writing-effective-tools', '011-openai-cookbook-reliable-agents'
  ],
  '03-flow-optimization-papers': [
    '001-acon-context-compression', '002-harness-bench-atlas', '003-chill-harness-counterfactual',
    '004-harnessfix-trace-ir', '005-memoharness-dimensions', '006-stop-comparing-harness-disclosure',
    '007-code-as-agent-harness', '008-autoharness-code-synthesis', '009-deterministic-replay-agrepl',
    '010-cost-of-dynamic-reasoning', '011-agentleak-internal-channel', '012-life-harness-runtime-adaptation'
  ],
  '04-observability-replay': [
    '001-otel-genai-attribute-registry', '002-helicone-sessions-hierarchy', '003-openinference-semantic-conventions',
    '004-openinference-spec-overview', '005-otel-mcp-attributes', '006-otel-genai-agent-spans',
    '007-openinference-vs-otel-genai', '008-langsmith-evaluation', '009-openllmetry-traceloop',
    '010-phoenix-tracing-replay-features', '011-phoenix-tracing-span-concepts', '012-langsmith-sdk-runs-api',
    '013-beyond-black-box-interpretability'
  ],
  '05-evaluation-benchmarks': [
    '001-dont-break-the-cache', '002-notation-matters', '003-agentic-benchmark-inferencex',
    '004-pawbench', '005-winder-ai-comparison', '006-langchain-harness-engineering',
    '007-contextsniper', '008-privacylens', '009-inspect-ai',
    '010-redis-where-benchmarks-fall-short', '011-eval-cost-bottleneck', '012-token-efficient-swe-bench-noted'
  ],
  '06-memory-systems': [
    '001-memgpt-paper', '002-memoharness-paper', '003-letta-platform',
    '004-state-of-agent-memory-2026', '005-memory-age-of-ai-agents', '006-agent-native-memory-ready',
    '007-awesome-ai-memory', '008-xmemory-beyond-rag', '009-memory-retrieval-strategies',
    '010-persistent-memory-comparison', '011-agentic-memory-patronus'
  ],
  '07-standardization-interop': [
    '001-mcp-spec-2025-06-18', '002-mcp-architecture-concepts', '003-mcp-anthropic-announcement-2024',
    '004-a2a-specification', '005-a2a-google-launch-announcement', '006-a2a-lf-acp-merger',
    '007-opentelemetry-genai-attributes-registry', '008-opentelemetry-genai-conventions-repo',
    '009-openinference-readme', '010-aws-bedrock-agentcore-observability'
  ],
  '08-subagent-delegation': [
    '001-autogen-handoffs', '002-autogen-swarm', '003-openai-agents-sdk-handoff',
    '004-openai-swarm', '005-langgraph-subgraphs', '006-langgraph-command-parent',
    '007-openhands-delegation', '008-openhands-sdk-paper', '009-strands-swarm',
    '010-crewai-delegation', '011-microsoft-agent-framework-harness', '012-autogen-shared-state-discussion'
  ],
  '09-privacy-injection': [
    '001-jailbreakbench', '002-agentdojo', '003-presidio',
    '004-lakera-pint', '005-proxyprompt', '006-struq',
    '007-tensor-trust', '008-advbench', '009-protectai-pii-tracing',
    '010-owasp-llm01', '011-promptguard-benchmark', '012-redbench'
  ],
  '12-context-compression-algorithms': [
    '001-lost-in-the-middle', '002-anthropic-effective-context-engineering', '003-llmlingua-prompt-compression',
    '004-llmlingua-2-data-distillation', '005-longllmlingua-long-context', '006-sliding-window-mdp',
    '007-longbench-v2', '008-microsoft-llmlingua-repo', '009-found-in-the-middle-calibration',
    '010-context-rot-anthropic', '011-ruler-nvidia', '012-nolima-adobe'
  ],
  '13-kv-cache-workflow': [
    '001-kvflow-paper', '002-vllm-prefix-caching-design', '003-sglang-radixattention',
    '004-mooncake-paper', '005-llmd-kvcache-wins', '006-devto-multitenant-vllm',
    '007-llmd-readme-architecture', '008-spheron-context-engineering', '009-ray-prefix-aware-routing',
    '010-cachegen-paper', '011-modular-five-eras', '012-llmd-routing-step1'
  ]
}

const items = []
for (const [folder, slugs] of Object.entries(AXES)) {
  for (const slug of slugs) {
    items.push({
      folder,
      slug,
      srcPath: `${ROOT_DIR}/${folder}/src-${slug}.md`,
      outPath: `${ROOT_DIR}/${folder}/explainer-${slug}.ko.md`
    })
  }
}

log(`총 ${items.length}개 출처에 대해 설명 문서를 병렬로 작성합니다.`)

function explainPrompt(item) {
  return `당신은 AI 에이전트 하네스(runtime) 분야를 전혀 모르는 초보 개발자에게, 리서치 출처 하나를 쉽게 설명하는 한국어 문서 작성자입니다.

읽을 파일: ${item.srcPath}

작업 순서:
1. 위 파일을 Read로 읽으세요. 프론트매터(url, source_type, organization, reliability, published_or_released 등)와 본문 발췌를 확인하세요.
2. 필요하면 WebFetch로 원문 url을 다시 열어 세부사항(누가 만들었는지, 언제 발표됐는지, 몇 스타를 받았는지, GA/베타/프리뷰인지, 논문이면 학회 채택 여부, 실제 프로덕션에서 쓰이는지)을 보강하세요. 실패하면 기존 발췌만으로 작성.
3. 아래 형식으로 **${item.outPath}** 파일을 Write로 작성하세요.

중요한 원칙:
- **번역하지 말고 설명하세요.** 원문을 그대로 옮기지 말고, 당신 자신의 말로 쉽게 풀어 쓰세요. 직접 인용은 꼭 필요할 때 25단어 이내로만.
- **초보 개발자 눈높이.** "하네스", "lineage", "캐시" 같은 용어가 나오면 한 문장으로 풀어준 뒤 쓰세요. 비유를 적극 활용하세요.
- **"무엇을 개발했는지"를 구체적으로.** 추상적인 말("컨텍스트를 최적화한다") 대신 "정확히 무엇을 만들었는지"(예: "vLLM이라는 오픈소스 추론 엔진에 들어가는 캐시 관리 알고리즘 하나", "OpenAI가 만든 API 파라미터 하나", "아직 코드는 없고 아이디어만 제안한 논문")를 명시하세요.
- **개발/상용화 단계를 반드시 판정하세요.** 아래 6단계 중 하나를 고르고 근거를 대세요:
  (a) 아이디어/논문 제안 단계 (코드 없음, 프리프린트만 존재)
  (b) 연구용 프로토타입 코드 공개 (GitHub에 코드는 있으나 실험적, 프로덕션 사용 근거 없음)
  (c) 오픈소스 프로젝트로 성장 중 (커뮤니티 기여, 이슈 트래커 활발, 아직 정식 1.0 아님)
  (d) 오픈소스 프로덕션급 (실제 서비스에 쓰인다는 근거 있음, 안정 릴리스)
  (e) 베타/프리뷰 상용 기능 (특정 회사가 자사 제품에 넣었지만 아직 GA 아님)
  (f) 정식 GA 상용 제품 또는 산업 표준으로 채택 (공식 문서, SLA, 여러 회사가 채택)
  판정이 애매하면 "판정 근거가 부족합니다"라고 솔직히 쓰세요. 추측을 사실처럼 쓰지 마세요.
- 원문 URL은 반드시 그대로 유지해서 링크로 남기세요.

파일 형식 (${item.outPath}):

---
title: "<쉬운 한국어 제목, 예: 'vLLM의 자동 접두사 캐싱'>"
source_slug: "${item.slug}"
axis: "${item.folder}"
stage: "<a~f 중 하나>"
stage_confidence: "<high|medium|low>"
---

# <제목>

**한 줄 요약**: <20단어 이내로, 이게 정확히 뭔지>

## 이게 뭔가요?

<3~5문장. 초보자도 알 수 있는 비유나 일상적 표현으로. "이건 마치 ~와 같습니다" 같은 문장 환영.>

## 누가, 언제 만들었나요?

<조직/저자, 발표 시점. 모르면 "확인 안 됨"이라고 명시.>

## 구체적으로 무엇을 만들었나요?

<5~8문장. 기술적 내용을 초보자가 따라올 수 있게 단계적으로. 숫자·벤치마크 결과가 있으면 포함하되 무슨 뜻인지 풀어서 설명.>

## 지금 어느 단계인가요?

**단계**: <(a)~(f) 중 하나와 이름>

<3~5문장으로 판정 근거. "코드가 공개돼 있다", "몇 개 회사가 쓴다는 근거가 있다/없다", "이건 아직 논문일 뿐 실제로 못 써본다" 등 솔직하게.>

**지금 당장 써볼 수 있나요?**: <예/아니오 + 방법 또는 이유>

## 왜 우리 프로젝트에 중요한가요?

<2~3문장. 원본 src 파일의 "우리 프로젝트와의 연결" 섹션을 참고해 초보자 언어로 다시 씀.>

## 더 알아보기

- 원문: <url>
- 신뢰도: <primary/secondary/community, 한국어로 "공식 자료"/"2차 자료(블로그 등)"/"커뮤니티 자료">
- 상세 원문 발췌: 같은 폴더의 \`src-${item.slug}.md\`

---

작성이 끝나면 마지막 줄에 반드시 아래 형식 그대로 한 줄을 출력하세요 (다른 설명 없이 이 줄만, JSON은 한 줄로 압축):

RANK_INPUT: {"axis":"${item.folder}","slug":"${item.slug}","title":"<제목>","stage":"<a~f>","stage_label":"<단계 한글 이름>","confidence":"<high|medium|low>","one_line":"<한줄요약, 40자 이내>","usable_now":<true|false>}`.trim()
}

phase('Explain')
const rankInputsRaw = await parallel(
  items.map(item => () =>
    agent(explainPrompt(item), {
      label: `explain:${item.folder}/${item.slug}`,
      phase: 'Explain'
    })
  )
)

// RANK_INPUT: {...} 라인을 각 에이전트 결과에서 추출
const rankEntries = []
const parseFailures = []
rankInputsRaw.forEach((text, idx) => {
  const item = items[idx]
  if (!text) {
    parseFailures.push({ item, reason: 'agent returned null' })
    return
  }
  const match = text.match(/RANK_INPUT:\s*(\{.*\})/)
  if (!match) {
    parseFailures.push({ item, reason: 'no RANK_INPUT line found' })
    return
  }
  try {
    const parsed = JSON.parse(match[1])
    rankEntries.push(parsed)
  } catch (e) {
    parseFailures.push({ item, reason: 'JSON parse error: ' + String(e) })
  }
})

log(`설명 문서 ${items.length}개 중 ${rankEntries.length}개 랭킹 입력 확보, 파싱 실패 ${parseFailures.length}개`)

phase('Rank')

const rankPrompt = `당신은 129개(정확히는 ${items.length}개) AI 에이전트 하네스 리서치 출처를 초보 개발자에게 종합 안내하는 문서를 쓰는 작성자입니다.

아래는 각 출처의 설명 에이전트가 보고한 요약 데이터입니다 (JSON 배열, 한 줄당 한 항목):

${JSON.stringify(rankEntries, null, 0)}

파싱 실패로 누락된 항목 (${parseFailures.length}개, 참고용):
${JSON.stringify(parseFailures.map(f => ({ axis: f.item.folder, slug: f.item.slug, reason: f.reason })), null, 0)}

각 항목의 상세 설명 문서는 같은 폴더의 \`explainer-<slug>.ko.md\`에 있습니다 (경로: ${ROOT_DIR}/<axis>/explainer-<slug>.ko.md). 필요하면 Read로 몇 개를 직접 열어 교차 확인하세요.

작업: **${ROOT_DIR}/EXPLAINER_RANKING.ko.md** 파일을 Write로 작성하세요. 초보 개발자가 "129개 중에 뭐부터 봐야 하지?"라는 질문에 답하는 문서입니다.

문서 구성:

1. **머리말** (3~4문장): 이 문서가 무엇인지, 어떻게 쓰라는 것인지.

2. **단계별 분류표**: (a)~(f) 6단계 각각에 몇 개가 속하는지 개수와 함께 markdown 표로. "지금 당장 써볼 수 있는 것"이 몇 개인지 강조.

3. **지금 바로 써볼 수 있는 것 (상용 GA / 프로덕션급 OSS)**: stage가 (d)(e)(f)인 항목들을 중요도 순으로 나열. 각 항목은 1~2문장 설명 + explainer 파일 상대경로 링크.

4. **오픈소스로 크고 있는 것**: stage (c). 같은 형식.

5. **아직 실험/프로토타입 단계인 것**: stage (b). 같은 형식.

6. **아직 아이디어·논문 단계인 것**: stage (a). 같은 형식.

7. **판정 근거가 불충분했던 항목**: confidence가 low인 것들, 또는 파싱 실패 항목. "이건 직접 원문을 봐야 합니다"라고 명시.

8. **축(axis)별 요약**: 11개 축 각각에 대해 1~2문장으로 "이 축에서 가장 성숙한 것"과 "이 축에서 가장 초기 단계인 것"을 대비.

9. **마무리**: 초보 개발자가 이 129개 중 딱 5개만 읽는다면 무엇을 읽어야 하는지 추천 리스트 (이유 포함).

모든 문서 링크는 상대경로로 (예: \`./01-oss-harness-internals/explainer-001-pi-system-prompt-code.ko.md\`).
전부 한국어로, 초보자가 읽고 바로 이해할 수 있게 쓰세요. 번역투 대신 자연스러운 한국어로.

완료 시 마지막 줄:
RANKED: <파일 작성됨>
COUNTS: a=<N> b=<N> c=<N> d=<N> e=<N> f=<N>`

const rankResult = await agent(rankPrompt, { phase: 'Rank' })

return {
  total_items: items.length,
  rank_entries_ok: rankEntries.length,
  parse_failures: parseFailures.length,
  rank_result: rankResult
}
