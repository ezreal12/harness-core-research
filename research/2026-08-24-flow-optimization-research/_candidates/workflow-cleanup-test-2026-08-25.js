// 단일 후보 테스트 — inline export meta 먼저.

export const meta = {
  name: 'flow-optimization-candidates-cleanup-test-2026-08-25',
  description: '후보 1번만 테스트 — 두 섹션 제거 + 검증된 자료로 교체.',
  whenToUse: 'cleanup 워크플로우 단일 후보 사전 검증',
  phases: [{ title: 'Test' }]
}

const ROOT = '<REPO_ROOT>/research/2026-08-24-flow-optimization-research/_candidates'
const testNum = '01'

const c = {
  num: testNum,
  title: 'Cross-Harness 통합 Atlas IR',
  realItems: [
    { label: 'vLLM prefix cache hit rate counter anomaly', url: 'https://github.com/vllm-project/vllm/issues/8210', quote: '"prefix caching hit rate reported as 0% even though cache should hit" — vLLM 이슈 트래커에서 운영자가 반복 보고.' },
    { label: 'OpenHands events/event.py Source vs role 분리', url: 'https://github.com/All-Hands-AI/OpenHands/blob/main/openhands/events/event.py', quote: 'Source property("agent")과 role("assistant + tool_calls") 분리가 코드 한 줄짜리 분기로 강제된다.' },
    { label: 'AutoGen UserTask.context API', url: 'https://microsoft.github.io/autogen/dev/user-guide/core-user-guide/framework/user-task.html', quote: '공식 docs가 UserTask.context: List<LLMMessage> 필드를 노출하고 부모-자식 메시지 흐름의 1차 공식 표현으로 사용한다.' },
    { label: 'OpenTelemetry GenAI attribute registry deprecated → 새 저장소 이동', url: 'https://github.com/open-telemetry/semantic-conventions', quote: '공식 저장소가 deprecated 표시 후 open-telemetry/semantic-conventions-genai로 이전. status: Development.' }
  ]
}

const realItemsBlock = c.realItems.map((it, i) => `${i + 1}. ${it.label}\n   URL: ${it.url}\n   인용: ${it.quote}`).join('\n')

const prompt = `당신은 후보 페이지에서 두 섹션을 제거하고, 웹에서 검증된 사례만으로 교체하는 편집자입니다.

읽을 파일: ${ROOT}/candidate-${testNum}.html
스타일: ${ROOT}/shared.css
교훈: 이 프로젝트는 추측성 콘텐츠 금지 규칙을 따른다 — 코드 예시·함정·구현 단계처럼 "실제로 구현되지 않은/검증되지 않은" 내용을 적으면 안 된다. 모든 진술은 URL과 함께 인용된 자료여야 한다.

대상 후보:
- 번호: ${testNum}
- 제목: ${c.title}

이 후보가 인용할 수 있는 검증된 자료 (URL + 인용 발췌) — 이것만 사용하라:
${realItemsBlock}

작업:
1. ${ROOT}/candidate-${testNum}.html 을 Read.
2. 다음 두 섹션을 완전히 제거:
   - ".guide-steps" (.guide-steps > li) — 구현 단계
   - ".pitfall" (.pitfall) — 자주 막히는 지점
3. .guide-fence, .guide-gate는 위 두 섹션의 일부 — 함께 제거.
4. "첫 실행 명령" 섹션(.run-block)도 추측성이 들어간 코드라면 제거하고 빈 칸으로 두거나 "자료 없음"으로 짧게 적기. 단, 출처 있는 URL 인용으로만 구성.
6. 빈 자리 — "웹에서 검증된 사례와 인용" 섹션으로 교체. 위 자료 목록을 활용해 각 출처마다 1~2문장으로 인용 + URL.
7. 다른 프로젝트 시나리오(.scenario-grid): 위 자료 목록으로 채울 수 있는 시나리오만 유지, 나머지는 "자료 부족"으로 대체.
8. 테스트 방법 섹션: 위 자료의 정량 수치를 단순 인용 형태로 적기 ("X 자료가 Y 수치를 보고").

절대 하지 말 것:
- 추측성 코드, 함정, "흔히 이렇게 막힌다" 류 적지 말 것.
- "DONE:", "완료:" 같은 워크플로우 신호 적지 말 것.
- 다른 후보 페이지 건드리지 말 것.
- shared.css 수정하지 말 것.

완료 시 마지막 줄:
"완료: candidate-${testNum}.html, .guide-steps/.pitfall 제거, 검증된 사례 X개 인용 추가.".trim()
`

const r = await agent(prompt, { label: `cleanup-test:${testNum}`, phase: 'Test' })
return { test: r }