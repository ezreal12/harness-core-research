# First task suite — Pi & Hermes adapters on FlowProbe manifest v1

> 작성일: 2026-08-26. 직전: [`../DISCUSSION_AND_DECISIONS.md`](../DISCUSSION_AND_DECISIONS.md), [`../LANDSCAPE_AND_SOURCES.md`](../LANDSCAPE_AND_SOURCES.md), [`../OPEN_RESEARCH_OPTIONS.md`](../OPEN_RESEARCH_OPTIONS.md). 차기: `01-schema-designer.md`, `02-adapter-pi.md`, `03-adapter-hermes.md`.

## §1 Why both real workflow and synthetic benchmark

사용자 결정(OPEN_RESEARCH_OPTIONS §착수 전에 결정할 항목)을 따른다. 두 종류는 평가 목적이 다르며 한쪽으로 환원되지 않는다.

- **실제 workflow** — 두 하네스가 같은 작업을 마주했을 때의 manifest 차이가 *자연 발생*하는지 확인한다. Pi/Hermes가 어떤 도구·시스템 프롬프트·컨텍스트 조립을 *실제로* 하는지가 측정값을 만든다. SWE-bench·도메인 작업은 cache·tool schema·AGENTS.md 영향이 합쳐져 비교적 짧은 작업으로도 다축 차이가 드러난다.
- **합성 benchmark** — 모델 응답과 도구 결과를 *고정한 시드*로 통제해, manifest 차이가 *하네스의 동작* 때문인지 *모델 변동* 때문인지를 분리한다. byte-stable replay, segment hash 결정성, 14-event 누락 여부는 합성에서만 격리해 판정할 수 있다.

둘을 같이 둬야 하는 이유: 한쪽만 있으면 "manifest가 달라보인다"는 사실만 알 수 있고 "왜 다른가"와 "어느 쪽이 더 표준화되었는가"를 가를 수 없다. README의 "한 번에 변수 하나만 변경" 원칙도 두 종류를 분리해서 만족한다.

## §2 Real workflow candidates

### RW-1. Single-file bug fix with one unit test (local repo)

- **title / one-liner**: `python` 또는 `javascript` 미니 레포에서 단일 함수 버그 한 개를 고치는 작업. 수정 후 기존 테스트 + 추가 검증 테스트가 통과해야 완료.
- **source / origin**: 커스텀. SWE-bench Verified의 *문제 정의 형식*만 차용하고 레포는 suite에 패키징된 ~200 LOC 미니 레포 사용 (외부 clone 불필요).
- **왜 Pi/Hermes 차이가 흥미로운가**: 두 하네스 모두 `read`→`edit`→`bash(test)` 흐름을 지원하지만, *tool schema 위치·시스템 프롬프트 양·컨텍스트 압축 시점*이 다르다. 같은 버그를 고치는 동안 발생하는 model_requested 횟수, tool_started/tool_completed 순서, state_changed 이벤트가 다르며, cache breakpoint 안정성에서 Hermes(stable prefix 의도)가 유리한 구간이 나타나는지가 첫 검증 포인트.
- **expected events (14-event 중)**: `run_started` `context_discovered` (AGENTS.md/CLAUDE.md) `context_transformed` `model_requested` (반복) `model_completed` (반복) `tool_planned` `tool_started` (read/edit/bash) `tool_completed` `action_committed` (파일 쓰기) `run_finished`. `memory_read/write`, `action_recovered`는 이 작업에서는 발생하지 않아야 정상.
- **expected manifest fields** (LANDSCAPE §3.1 schema 기준): `source`(user/system/skill/AGENTS.md/tool_result 모두 등장), `provenance`(각 파일 경로·hash), `role_and_priority`(instruction 위계), `transform`(raw 유지, dedup 없음 예상), `budget`(included/excluded/cacheable tokens), `cache`(segment hash와 hit/miss), `effect`(model call 횟수, latency, 추정 cost, task success boolean).
- **재현성 제약**: 인터넷 불필요. Python ≥3.10 또는 Node ≥18 로컬. 외부 API 키 불필요(로컬 mock 모델 또는 replay 시 동일 canned response). 레포는 suite 디렉토리에 고정.
- **difficulty**: easy.

### RW-2. AGENTS.md-aware multi-step refactor

- **title / one-liner**: AGENTS.md에 명시된 코딩 규칙("이 디렉토리 테스트는 `pytest -q tests/`로 실행", "lint는 ruff")을 따라 두 파일을 동시에 리팩터.
- **source / origin**: 커스텀. 프로젝트 디렉토리에 `AGENTS.md`와 `AGENTS.override.md`가 모두 존재해 조상 우선순위가 발동하도록 설계.
- **왜 흥미로운가**: Hermes의 `prompt_builder.py`는 AGENTS/CLAUDE를 *우선순위·크기 예산·위협 패턴*으로 조립한다고 baseline이 명시함([`../../research/pi-hermes-baseline.md`](../../../research/pi-hermes-baseline.md)). Pi의 `resource-loader.ts`는 조상 경로에서 발견한 파일을 시스템 프롬프트에 넣음. AGENTS.md precedence·priority·budget 적용 결과가 manifest `role_and_priority` 필드에 그대로 적혀야 하고, 같은 입력에서 두 하네스의 `context_discovered` 페이로드가 달라야 한다.
- **expected events**: RW-1 + `memory_read`(session 캐시된 instruction 참조 시). 14-event 거의 전부 등장.
- **expected manifest fields**: `source`(skill/AGENTS.md/AGENTS.override.md/CLAUDE.md 분리), `provenance`(파일 경로·line range·hash), `role_and_priority`(priority 숫자 또는 enum), `budget`(각 source별 token), `cache`(AGENTS.md segment hash 안정성).
- **재현성 제약**: 인터넷 불필요, 로컬 디렉토리만 필요. 외부 API 키 불필요.
- **difficulty**: medium.

### RW-3. Cache-stability multi-turn session

- **title / one-liner**: 같은 작업 세션에서 10턴의 짧은 질의·응답을 번갈아 수행하며, 매 턴 system prompt segment hash가 유지되는지 측정.
- **source / origin**: 커스텀. Hermes의 "byte-stable prefix 보존" 설계 원칙([`../../research/pi-hermes-baseline.md`](../../../research/pi-hermes-baseline.md))과 OpenAI/Anthropic prompt caching 동작을 동시에 점검.
- **왜 흥미로운가**: cache breakpoint·cache write 비용은 manifest `cache` 필드의 핵심 측정 대상(LANDSCAPE §3.3). 두 하네스에서 *도구 1회 사용*과 *10턴 대화*의 cache write 토큰 차이를 정량 비교.
- **expected events**: 14-event 거의 전부. `action_committed`은 없음.
- **expected manifest fields**: `cache`(segment hash, hit/write/miss reason), `budget`(cacheable tokens), `effect`(latency, cost).
- **재현성 제약**: mock 모델 또는 replay 모드 필수. 실제 모델 사용 시 temperature=0 강제.
- **difficulty**: medium.

## §3 Synthetic benchmark candidates

### SB-1. All-14-events minimal deterministic scenario

- **title / one-liner**: 14개 event를 *각각 최소 한 번씩* 발화시키는 1-turn 시나리오. 시스템 프롬프트 + 사용자 메시지 + 3개 tool schema + mock LLM 응답(tool_call 1개 + 텍스트 1개).
- **input construction**: 모든 문자열을 suite에 인라인. mock LLM은 사전 등록된 응답 큐에서 순차 반환. seed는 응답 큐 인덱스(0,1,2…)를 결정하는 정수. tool 결과도 canned.
- **왜 재현 가능한가**: 모델·도구·파일시스템 변동 없음. 같은 seed → 같은 응답 큐 → 같은 tool call 순서 → 같은 segment hash.
- **amplify하는 manifest 차이**: 14-event 누락 여부. Pi가 `memory_read`/`memory_written`을 *발화시키지 않는* 점이 그대로 드러남. Hermes는 자체 memory 모듈이 있으면 발화. 두 하네스의 `action_committed` 의미 정의 차이.
- **expected events**: 14개 전부 (단, `action_recovered`는 실패 주입 시에만 — 별도 변동).
- **expected fields**: schema 전 필드가 한 번씩은 채워짐.
- **difficulty**: easy.

### SB-2. Tool-schema-size scaling probe

- **title / one-liner**: tool 개수를 1, 5, 20, 50개로 늘려가며 동일 사용자 메시지("`greet` 도구를 호출하라") 실행. prompt 내 tool schema 위치·총 토큰·cacheable 영역 측정.
- **input construction**: N개의 tool 정의를 JSON 파일로 패키징, seed=N. mock LLM은 항상 첫 tool 호출.
- **왜 재현 가능한가**: tool 정의는 디스크에 고정, 사용자 메시지 고정, 응답 큐 고정.
- **amplify 차이**: Hermes `model_tools.py`의 tool_search bridge가 *언제* 활성화되는지(보통 context의 10% 초과). Pi는 tool schema를 항상 보냄. manifest `cache`(prefix hash)와 `budget`(tool-schema token)이 결정적으로 갈라지는 지점이 N≈15~20 부근이라는 가설을 검증.
- **expected events**: `run_started` `context_discovered` `context_transformed` `model_requested` `model_completed` `tool_planned` `tool_started` `tool_completed` `run_finished`.
- **expected fields**: `source`(tools 전부, deferred 여부 표시), `cache`(prefix hash), `budget`(tool-schema token vs total).
- **difficulty**: easy.

### SB-3. AGENTS.md precedence probe

- **title / one-liner**: 중첩 디렉토리 `/root/A.md`, `/root/sub/A.md`, `/root/sub/deep/A.md`에 각각 다른 `AGENTS.md`를 두고, 하위 디렉토리에서 "build 명령은?" 질문. 어느 파일이 선택되었는지 manifest에 기록.
- **input construction**: 디렉토리 + 파일을 suite에 미리 생성, seed=0.
- **amplify 차이**: Pi `resource-loader.ts`는 "조상 경로에서 발견" 순서, Hermes `prompt_builder.py`는 *우선순위·예산* 기반. 같은 디렉토리 구조에서 두 하네스의 `context_discovered` 결과가 달라야 한다. manifest `role_and_priority` 필드가 결정적.
- **expected events**: `run_started` `context_discovered` `context_transformed` `model_requested` `model_completed` `run_finished`.
- **difficulty**: easy.

## §4 Recommended first task

### Real: RW-1 (Single-file bug fix)
**이유** — 첫 suite의 목적은 "adapter가 schema를 빠뜨리지 않고 emit할 수 있는가"이지 "Pi/Hermes가 어느 쪽이 더 잘하는가"가 아니다. RW-1이 가장 짧고, 외부 의존이 없으며, 14-event의 대부분이 자연스럽게 발화한다. RW-2는 AGENTS.md precedence를 검증할 수 있지만 첫 실행에서 schema 누락과 precedence를 동시에 가리면 어느 쪽 실패인지 분리가 어렵다. RW-3은 cache 측정에 특화돼 schema emit 안정성 평가와 책임이 섞인다. RW-1을 baseline으로 통과시킨 뒤 RW-2·RW-3을 차례로 더한다.

### Synthetic: SB-1 (All-14-events minimal)
**이유** — manifest schema v1의 *필드 채움*과 *이벤트 발화*를 격리해 검증한다. SB-2·SB-3은 manifest *내용*이 옳은지를 묻는다. 첫 단계는 "emit이 되느냐"이고 둘째가 "내용이 옳으냐"다. SB-1을 먼저 통과시켜야 후속 synthetic의 비교 기준선이 생긴다.

## §5 Evaluation rubric

평가 원칙은 부모 [`../../../README.md`](../../../README.md) §기록 원칙, [`../../../PROJECT_STRATEGY.md`](../../../PROJECT_STRATEGY.md) §성공 정의, OPEN_RESEARCH_OPTIONS §공통 평가 기준에서 도출. 모두 측정 가능하도록 *pass/fail* 기준화.

### 5.1 Byte-stable replay (SB-1, SB-2, SB-3)

- 같은 seed로 5회 replay 시 manifest의 `cache.segment_hash` 목록, `budget.included_tokens`, `effect.model_call_count`가 5회 모두 동일.
- 통과: 5/5 동일. 실패: 1회라도 차이.
- 모델 응답 큐가 deterministic하지 않으면 즉시 fail 표시하고 mock으로 격리.

### 5.2 Cross-harness field coverage (RW-1)

- Pi manifest와 Hermes manifest 모두 LANDSCAPE §3.1의 8개 필드 그룹(`source`, `provenance`, `role_and_priority`, `sensitivity`, `transform`, `budget`, `cache`, `effect`)을 *최소 한 번씩* 채움.
- 통과: 8/8 그룹 모두 non-empty. 부분 실패: 그룹별 0개 필드인 곳이 있으면 fail.
- 추가로 동일 RW-1 task의 두 manifest를 *diff*했을 때 하네스 고유 동작(예: Hermes의 추가 skill injection)에서만 차이가 나야 한다. 무관한 필드까지 갈라지면 fail.

### 5.3 14-event coverage (SB-1)

- SB-1 실행 시 14-event 중 `run_started`, `context_discovered`, `context_transformed`, `model_requested`, `model_completed`, `tool_planned`, `tool_started`, `tool_completed`, `action_committed`, `run_finished`는 *반드시* 발화.
- `memory_read`, `memory_written`, `state_changed`, `action_recovered`는 *발화하지 않는 것이 정상* — Pi는 자체 memory가 없을 가능성이 높고, mock LLM이 실패하지 않으면 `action_recovered` 불필요. 단, manifest에 *이벤트가 발생하지 않았음*을 표시하는 메타필드(예: `events_absent`)가 있어야 함. 통과: 필수 10개 모두 발화 + 부재 4개가 명시.
- 실패: 필수 event 누락, 또는 부재 event를 *발화 안 됨*으로 표시하지 않는 경우.

### 5.4 Privacy preservation (전 task 공통)

- manifest에 *원문*이 포함되지 않음. 통과 기준: 문자열 비교로 manifest에 `instruction`·`user message`·`tool result`의 verbatim이 들어가지 않음. `provenance.hash`만 존재.
- 예외: `system` source의 *짧은 fingerprint prefix* (예: SHA-256 first 16 hex)는 허용. 그 외 원문은 fail.
- envelope 단계(02-security)에서 wrap 가능 형태: `final_prompt_manifest`가 hash+label+집계값만으로 task reconstruction 가능해야 함. 못하면 fail.

### 5.5 Measurable trade-off (RW-1)

- RW-1 5회 실행 후 평균 `effect.model_call_count`, `budget.included_tokens`, `effect.latency_ms`, `effect.estimated_cost_usd`를 Pi와 Hermes 둘 다 보고. README §모든 측정은 *품질·비용·속도*를 함께 본다를 만족.
- 통과: 4축 모두 Pi와 Hermes 양쪽에서 측정값 존재. 한 축이라도 없으면 fail.

### 5.7 Cross-harness reproducibility

- OPEN_RESEARCH_OPTIONS §공통 평가 기준 1번 "Pi와 Hermes 두 reference 구현에서 같은 개선이 재현"의 첫 단계 검증. 통과: Pi와 Hermes 양쪽 adapter가 같은 RW-1 task에 대해 *manifest v1 schema*를 emit하고, 둘 다 byte-stable replay를 5/5 통과. 실패: 한쪽이라도 통과 못 하면 fail.

## §6 Failure modes the suite should detect

- **F1. Event 누락**: Pi가 자체 memory 모듈이 없어 `memory_read`/`memory_written` 이벤트를 emit 못함 → manifest schema에 `events_absent` 메타필드가 없으면 *조용히* fail. suite는 absence를 명시적으로 기록.
- **F2. Segment hash 변동**: 동일 seed에서 hash가 흔들리면 byte-stable replay 실패. cache 측정 자체가 무의미해짐.
- **F3. Tool schema 위치 비결정**: SB-2에서 같은 N인데 tool spec 위치가 replay마다 달라지면 cache prefix가 깨짐. Hermes의 tool_search 활성화 시점 또는 Pi의 schema 정렬이 비결정적인 경우.
- **F4. 원문 유출**: manifest에 user prompt·tool result 원문이 들어가면 privacy 실패. suite는 grep 기반 lint로 차단.
- **F5. 예산 초과**: 합성이라도 cacheable token 계산이 0이거나 음수면 token 계산 모듈 자체가 fail. suite는 `budget.cacheable_tokens ≥ 0` invariant 검사.
- **F6. AGENTS.md precedence 비결정**: SB-3에서 두 하네스 모두 precedence를 *결정적으로* 기록하지 않으면 fail. precedence 자체가 달라도 manifest에 결정적으로 박혀야 함.
- **F7. 메모리·tool 경계 침범**: 합성에서 의도하지 않은 `memory_written`이 발화하면 memory lifecycle 침범 가능성 — RW-1은 원문 변경 외 write 없어야 정상.

## §7 Resource budget estimate

Pi·Hermes 두 adapter 모두 로컬 OSS(`a1f955e9...`, `530028c...`)로 clone + 고정 commit checkout. 외부 API 호출 없음(mock LLM). 패키지 의존성은 suite 디렉토리에 lock.

- **disk**: Pi ≈ 80 MB, Hermes ≈ 60 MB (각 의존성 포함), suite 디렉토리 ≈ 5 MB. 합계 < 200 MB.
- **첫 실행 시간** (Pi + Hermes 둘 다, mock LLM): cold start ≈ 90 s/하네스, RW-1 5회 replay ≈ 10분/하네스, SB-1 5회 replay ≈ 2분/하네스. **합계 ≈ 30분** cold 포함.
- **사람 시간**: adapter 구현은 별도 task. suite 작성·golden manifest 생성·diff 도구 작성 ≈ 1~2 인일.
- **의존성**: Node ≥18 (Pi), Python ≥3.10 (Hermes), `jq`, `diff`, `sha256sum`. mock LLM은 suite에서 제공하는 canned-response HTTP server (Flask 한 파일 또는 `nc`).
- **API 키**: 불필요.
- **repeat 비용**: 후속 round에서 같은 suite 재실행 시 cold start 제외 ≈ 15분.

## §8 Open questions for user

1. Adapter 위치: `OPEN_RESEARCH_OPTIONS §아직 결정하지 않은 것`에 "read-only adapter vs in-process middleware" 미정. SB-1·SB-2가 *in-process*여야 cache segment hash를 정확히 잡을 수 있음. RW-1은 read-only로도 가능. 어느 모드를 첫 suite의 *default*로 둘지?
2. RW-1의 미니 레포 패키징: SWE-bench Verified 문제 라이선스 (MIT/Apache)만 추출해 suite에 포함할지, 아니면 suite 자체에서 새로 작성할지. 라이선스 안전을 원하면 신규 작성이 단순하지만 *현실적 Pass@1 분포*는 SWE-bench 발췌가 더 다양.
3. SB-1의 "memory_write 부재" 판정: Pi에 memory_write가 *없음*이 정상인지, 아니면 adapter가 placeholder로 강제 emit해야 하는지. schema v1의 `events_absent` 메타필드 채우기 정책과 직결.
4. Pi/Hermes 비교 시 동일 모델 가정: mock LLM 응답 큐가 동일하면 *하네스 동작만* 비교 가능. 둘 다 GPT-4o 또는 둘 다 Claude로 고정할지, 아니면 "각 하네스의 기본 모델"을 그대로 둘지. 후자면 모델 변동이 끼어들어 byte-stable 보장이 약해짐.