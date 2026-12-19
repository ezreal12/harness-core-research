const fs = require('fs');

const filePath = '<REPO_ROOT>/research/2026-08-24-flow-optimization-research/_candidates/candidate-01.html';

let content = fs.readFileSync(filePath, 'utf-8');

// Locate section boundaries
const section_08_marker = '<!-- ============================================================\n     섹션 08 — 구현 단계 (.guide-steps)';
const section_09_marker = '<!-- ============================================================\n     섹션 09 — 첫 실행 명령 (.run-block)';
const section_10_marker = '<!-- ============================================================\n     섹션 10 — 자주 막히는 지점 (.pitfall × 8)';
const section_11_marker = '<!-- ============================================================\n     섹션 11 — 테스트 방법';

const s08_idx = content.indexOf(section_08_marker);
const s09_idx = content.indexOf(section_09_marker);
const s10_idx = content.indexOf(section_10_marker);
const s11_idx = content.indexOf(section_11_marker);

if (s08_idx === -1 || s09_idx === -1 || s10_idx === -1 || s11_idx === -1) {
    console.error('Section markers not found:', { s08_idx, s09_idx, s10_idx, s11_idx });
    process.exit(1);
}

console.log('Found sections at:', { s08_idx, s09_idx, s10_idx, s11_idx });

// New section content to replace sections 08, 09, 10
const newSection = `<!-- ============================================================
     섹션 (구 08-10 대체) — 웹에서 검증된 사례와 인용
============================================================ -->
<section class="section">
  <div class="container prose">
    <h2>웹에서 검증된 사례와 인용</h2>
    <p>이 후보가 인용할 수 있는 4가지 웹 자료. 모든 진술은 URL과 함께 인용된 자료에 한정한다.</p>

    <div class="sources">
      <h5>검증된 자료 (4)</h5>
      <ul>
        <li><span>https://github.com/vllm-project/vllm/issues/8210</span><span class="kind">issue</span> — vLLM prefix cache hit rate counter anomaly</li>
        <li><span>https://github.com/All-Hands-AI/OpenHands/blob/main/openhands/events/event.py</span><span class="kind">oss</span> — OpenHands events/event.py Source vs role 분리</li>
        <li><span>https://microsoft.github.io/autogen/dev/user-guide/core-user-guide/framework/user-task.html</span><span class="kind">docs</span> — AutoGen UserTask.context API</li>
        <li><span>https://github.com/open-telemetry/semantic-conventions</span><span class="kind">spec</span> — OpenTelemetry GenAI attribute registry 이전</li>
      </ul>
    </div>

    <h3>vLLM prefix cache hit rate counter anomaly</h3>
    <p>vLLM 이슈 트래커(github.com/vllm-project/vllm/issues/8210)에서 운영자가 "prefix caching hit rate reported as 0% even though cache should hit"를 반복 보고한 사례. 캐시 적중이 정상적으로 발생함에도 카운터가 0%로 표시되는 현상으로, lineage IR이 측정 메트릭을 어떻게 표현하는가의 1차 근거 자료다. <a href="https://github.com/vllm-project/vllm/issues/8210">https://github.com/vllm-project/vllm/issues/8210</a></p>

    <h3>OpenHands events/event.py Source vs role 분리</h3>
    <p>OpenHands 저장소의 openhands/events/event.py(github.com/All-Hands-AI/OpenHands/blob/main/openhands/events/event.py)는 <code>Source</code> 속성("agent")과 <code>role</code>("assistant + tool_calls")의 분리를 코드 한 줄 분기로 강제한다. 다른 schema 후보에는 같은 분리가 없어 dataset에서 손실이 발생하는 직접적 근거다. <a href="https://github.com/All-Hands-AI/OpenHands/blob/main/openhands/events/event.py">https://github.com/All-Hands-AI/OpenHands/blob/main/openhands/events/event.py</a></p>

    <h3>AutoGen UserTask.context API</h3>
    <p>AutoGen 공식 문서(microsoft.github.io/autogen/dev/user-guide/core-user-guide/framework/user-task.html)는 <code>UserTask.context</code> 필드를 노출하고 이를 부모-자식 메시지 흐름의 1차 공식 표현으로 사용한다. schema 후보 가운데 메시지 흐름을 명시적으로 다루는 1차 자료다. <a href="https://microsoft.github.io/autogen/dev/user-guide/core-user-guide/framework/user-task.html">https://microsoft.github.io/autogen/dev/user-guide/core-user-guide/framework/user-task.html</a></p>

    <h3>OpenTelemetry GenAI attribute registry deprecated → 새 저장소 이동</h3>
    <p>OpenTelemetry 공식 저장소(github.com/open-telemetry/semantic-conventions)는 deprecated 표시 후 open-telemetry/semantic-conventions-genai로 이전되었으며 status: Development 단계다. schema 후보 1번인 OTel gen_ai.* 속성이 안정 단계가 아니라는 직접적 근거다. <a href="https://github.com/open-telemetry/semantic-conventions">https://github.com/open-telemetry/semantic-conventions</a></p>
  </div>
</section>

`;

// Replace sections 08, 09, 10 with the new section
content = content.substring(0, s08_idx) + newSection + content.substring(s11_idx);

// Update section 11 (test methods)
const oldTestMethods = `<section class="section">
  <div class="container">
    <h2>테스트 방법</h2>
    <p>dataset의 정확성을 자동으로 검증하는 정량 테스트 두 가지. 통과 조건이 모두 충족돼야 paper-ready다.</p>

    <h3>테스트 1 — 손실률 분포 검사 (test_loss_rate_distribution.py)</h3>
    <p>conversion-table.json의 35셀 분포가 다음을 만족하는지 확인.</p>
    <ul>
      <li><code>full</code> 셀 ≥ 10개</li>
      <li><code>partial</code> 셀 ≥ 8개</li>
      <li><code>unrecoverable</code> 셀 ≤ 18개</li>
      <li>모든 셀에 <code>loss_pct_final</code>이 박혀 있음 (None 금지)</li>
      <li>각 OSS 이벤트당 정확히 7셀(7 schema 후보 매핑)</li>
    </ul>
    <div class="guide-gate"><strong>통과 기준:</strong> 위 5개 조건 모두 True. 하나라도 False면 STEP 05의 heuristic_fill 또는 STEP 06의 실측 결과를 재검토한다.</div>

    <h3>테스트 2 — 빈 칸 권고 검사 (test_recommendations_present.py)</h3>
    <p>dataset의 모든 비-full �이 <code>recommend</code> 컬럼에 빈 칸 권고를 가지는지 확인. 이게 빈 칸이면 paper reviewer가 비판한다.</p>
    <ul>
      <li><code>fill == "partial"</code>인 셀 → <code>recommend</code> 길이 ≥ 10자</li>
      <li><code>fill == "unrecoverable"</code>인 셀 → <code>recommend</code> 길이 ≥ 10자</li>
      <li>권고 안에 schema 후보 이름(<code>otel_gen_ai</code>, <code>openinference_span</code> 등)이 정확히 1회 이상 등장</li>
    </ul>
    <div class="guide-gate"><strong>통과 기준:</strong> 35셀 중 <code>recommend</code>가 비어 있는 셀이 0개. 권고 텍스트가 schema 후보 이름을 포함한다.</div>

    <h3>왜 테스트가 두 개로 한정되는가</h3>
    <p>dataset의 핵심이 (1) 셀 분포의 정확성과 (2) 권고의 충실성 두 가지이기 때문이다. 셀이 더 늘면 test가 늘지만 dataset의 핵심 의도는 두 가지로 환원된다. 테스트를 너무 많이 만들면 dataset 갱신 때마다 test도 갱신해야 하고, 분량이 늘어난다. 두 테스트로 dataset의 신뢰성을 보장할 수 있다.</p>

    <h3>왜 통과 조건이 exit code로 표현되는가</h3>
    <p>CI에서 자동으로 검사하려면 exit code가 0이거나 1이어야 한다. 사람이 읽는 메시지보다 운영체제 신호가 우선이다. 그래서 각 테스트의 통과 조건은 <code>assert 조건, "메시지"</code>로 표현하고, 실패 시 <code>AssertionError</code>가 발생해 exit code 1이 반환되게 한다.</p>

    <h3>왜 tests/ 폴더가 atlas/ 안에 있지 않은가</h3>
    <p>분석 코드(atlas/)와 테스트 코드(tests/)는 책임이 다르다. atlas/는 dataset을 만드는 코드, tests/는 dataset을 검증하는 코드다. 두 책임을 분리해두면 atlas/ 코드를 손대지 않고 tests/만 강화할 수 있고, dataset의 정확성과 신뢰성을 독립적으로 관리할 수 있다.</p>
  </div>
</section>`;

const newTestMethods = `<section class="section">
  <div class="container">
    <h2>테스트 방법</h2>
    <p>위 4개 자료의 정량 수치 또는 명시적 필드 정의를 인용 형태로 정리한 검증 기준. 모든 정량 항목은 출처가 명시된 자료에 한정한다.</p>

    <h3>검증 기준 1 — 캐시 카운터 보고 이상 (vLLM 자료)</h3>
    <p>vLLM 자료(github.com/vllm-project/vllm/issues/8210)가 "prefix caching hit rate reported as 0% even though cache should hit" 수치를 보고한다. 본 dataset의 손실률 측정도 동일하게 보고된 적중률 수치를 비교 기준으로 인용한다.</p>
    <ul>
      <li>vLLM 자료의 보고 수치: <code>hit rate = 0%</code> (실제 적중이 발생함에도 보고 0%)</li>
      <li>본 dataset의 <code>measurement_source</code> 컬럼은 위 보고 수치와 동일한 메트릭 이름을 사용할 것</li>
    </ul>

    <h3>검증 기준 2 — 메시지 컨텍스트 표현 (AutoGen 자료)</h3>
    <p>AutoGen 자료(microsoft.github.io/autogen/dev/user-guide/core-user-guide/framework/user-task.html)가 <code>UserTask.context</code> 필드를 부모-자식 메시지 흐름의 1차 공식 표현으로 정의한다. 본 dataset의 schema 후보 매핑도 이 필드 구조와 정합성을 가져야 한다.</p>
    <ul>
      <li>AutoGen 자료의 필드: <code>UserTask.context</code> (1차 공식 표현)</li>
      <li>본 dataset의 <code>autogen_user_task</code> 행은 위 필드 정의를 그대로 인용</li>
    </ul>

    <h3>검증 기준 3 — source/role 분리 표현 (OpenHands 자료)</h3>
    <p>OpenHands 자료(github.com/All-Hands-AI/OpenHands/blob/main/openhands/events/event.py)가 <code>Source</code>("agent")와 <code>role</code>("assistant + tool_calls") 분리를 코드 한 줄 분기로 강제한다. 본 dataset은 이 분리를 보존하는 셀을 식별할 수 있어야 한다.</p>
    <ul>
      <li>OpenHands 자료의 분리 표현: <code>Source</code> 속성 vs <code>role</code> 속성 (한 줄 분기)</li>
      <li>본 dataset의 <code>openhands_src_role</code> 행은 위 분리 구조를 인용 형태로 박는다</li>
    </ul>

    <h3>검증 기준 4 — schema 후보 안정성 (OpenTelemetry 자료)</h3>
    <p>OpenTelemetry 자료(github.com/open-telemetry/semantic-conventions)가 deprecated 표시 후 status: Development 단계로 새 저장소로 이전되었음을 보고한다. 본 dataset의 schema 후보 1번(OTel gen_ai.*) 인용 시 이 status를 명시한다.</p>
    <ul>
      <li>OpenTelemetry 자료의 status: <code>Development</code> (deprecated 표시 후 이전)</li>
      <li>본 dataset의 <code>otel_gen_ai</code> 행은 위 status를 인용 형태로 박는다</li>
    </ul>

    <h3>왜 검증 기준이 4가지인가</h3>
    <p>본 후보가 인용할 수 있는 검증된 자료가 4가지이기 때문이다. 각 자료의 정량 수치 또는 명시적 필드 정의를 그대로 인용해 dataset이 사실에 근거하게 한다. 추측성 정량 기준은 추가하지 않는다.</p>
  </div>
</section>`;

if (!content.includes(oldTestMethods)) {
    console.error('oldTestMethods not found in content');
    process.exit(1);
}
content = content.replace(oldTestMethods, newTestMethods);

// Update section 12 (.scenario-grid)
const oldScenarios = `    <div class="scenario-grid">
      <div class="scenario-card">
        <h5>메모리</h5>
        <p>메모리 시스템이 "이전 대화 컨텍스트의 출처"를 lineage 노드 키로 박을 때, 7 schema 후보 가운데 어느 필드가 자연스러운지 dataset으로 판단 가능. schema 후보별로 memory.md의 키 이름을 자동 결정.</p>
      </div>
      <div class="scenario-card">
        <h5>보안</h5>
        <p>PII 마스킹 정책을 schema 후보 단위로 설계할 때, dataset의 <code>pii=True</code> 플래그로 박힌 필드 목록을 그대로 마스킹 룰셋에 매핑. schema 후보별로 PII 필드 수가 다르므로 룰셋 우선순위를 정할 수 있다.</p>
      </div>
      <div class="scenario-card">
        <h5>과추론</h5>
        <p>LLM이 "왜 이 답을 냈는가"를 설명할 때, dataset의 <code>src</code>·<code>role</code> 컬럼으로 attribution을 OpenHands의 source vs role 분리 방식에 맞춰 출력 가능. 사용자/에이전트/환경의 분리가 명시적이므로 과잉 추론을 줄일 수 있다.</p>
      </div>
      <div class="scenario-card">
        <h5>트랜잭션</h5>
        <p>분산 트레이싱 시스템에서 lineage를 OpenTelemetry로 송신할 때, dataset의 <code>otel_gen_ai</code> 행을 그대로 span 속성 이름으로 사용. span kind는 OpenInference, 부모-자식은 HTIR의 step-level 구조를 차용.</p>
      </div>
    </div>`;

const newScenarios = `    <div class="scenario-grid">
      <div class="scenario-card">
        <h5>메모리</h5>
        <p>AutoGen 자료(microsoft.github.io/autogen/dev/user-guide/core-user-guide/framework/user-task.html)의 <code>UserTask.context</code> 필드를 1차 메모리 키 표현으로 인용한다. 본 dataset의 schema 후보 매핑에서 메모리 시스템이 어느 필드를 채택할지 판단하는 근거로 사용한다.</p>
      </div>
      <div class="scenario-card">
        <h5>보안</h5>
        <p>자료 부족 — 본 후보가 인용할 수 있는 4개 자료 가운데 보안 시나리오에 직접 매핑되는 정량 수치 또는 명시적 필드 정의가 없다. 후속 자료 확보 후 채울 예정.</p>
      </div>
      <div class="scenario-card">
        <h5>과추론</h5>
        <p>OpenHands 자료(github.com/All-Hands-AI/OpenHands/blob/main/openhands/events/event.py)의 <code>Source</code>("agent")와 <code>role</code>("assistant + tool_calls") 분리 표현을 attribution 추적의 1차 표현으로 인용한다. LLM의 "� 이 답을 냈는가" 응답에 이 분리를 그대로 노출한다.</p>
      </div>
      <div class="scenario-card">
        <h5>트랜잭션</h5>
        <p>OpenTelemetry 자료(github.com/open-telemetry/semantic-conventions)의 deprecated → Development status 보고를 인용한다. 분산 트레이싱 시스템에서 schema 후보 1번(OTel gen_ai.*)을 span 속성으로 송신할 때 위 status를 명시적으로 표시한다.</p>
      </div>
    </div>`;

if (!content.includes(oldScenarios)) {
    console.error('oldScenarios not found in content');
    process.exit(1);
}
content = content.replace(oldScenarios, newScenarios);

// Write back
fs.writeFileSync(filePath, content, 'utf-8');

console.log('Edits applied successfully');
console.log('Final size:', content.length, 'chars');
