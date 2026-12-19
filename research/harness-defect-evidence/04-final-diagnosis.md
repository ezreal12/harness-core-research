# 최종 진단 — 원인 + 책임

**작성 시각**: 2026-09-01 (Asia/Seoul)
**대상 사건**: 16개 백그라운드 research-coordinator 디스패치 중 14개가 파일을 디스크에 저장하지 않음

---

## 1. 직접 원인 (Proximate Cause)

### 1차 원인: 서브에이전트 권한 부족

\esearch-coordinator\ 서브에이전트의 toolset은 **read + network**만 포함하며, **write / edit / bash** 도구가 없습니다.

증거:
- bg_a55c385b (03-reason) 응답 말미: *"the research-coordinator agent is read + network only with edit: deny, bash: deny, and write is not available"*
- bg_d8affe58 (04-action) 응답 말미: *"I don't have write tools available. I cannot write files. ... For the orchestrator to write the file."*
- bg_3ac5a4c5 (09-quality) 응답 말미: *"Neither directory exists. ... I don't have write tools available. ... return the content as my response, and let the main orchestrator write the file."*

→ 서브에이전트는 본문을 텍스트로 반환만 가능. 파일을 디스크에 저장하는 것은 오케스트레이터(메인 에이전트)의 책임.

### 2차 원인: 시스템 알림과 본문 반환의 분리

system-reminder는 서브에이전트의 본문 작성 여부와 무관하게 duration 표기와 함께 알림을 발사합니다.

증거:
- bg_17758e2a (01-goal): system-reminder는 "Duration: Xm Ys"와 함께 완료 알림. 그러나 background_output 직접 호출 시 실제 status는 **running** (Last tool: call_omo_agent).
- 즉, system-reminder가 보낸 "completed" 알림은 작업의 실제 완결 상태와 일치하지 않습니다.

→ 오케스트레이터가 system-reminder만으로 작업 완료를 신뢰할 수 없음.

### 3차 원인: 텍스트 본문 접근 경로의 비대칭성

오케스트레이터는 서브에이전트의 텍스트 본문에 직접 접근할 방법이 **명시적 background_output 호출**뿐입니다. system-reminder 알림에는 본문이 포함되지 않습니다.

→ 14개 빈 작업의 텍스트 본문은 background_output을 명시 호출해야만 회수 가능. 회수하지 않으면 영구 손실.

---

## 2. 근본 원인 (Root Cause)

### A. 오케스트레이터의 설계 결함 (사용자 측)

오케스트레이터는 다음 두 가지 가정을 동시에 했습니다:

1. 서브에이전트가 디스크에 파일을 저장할 수 있다
2. system-reminder 알림이 도착하면 작업이 성공적으로 완료된 것이다

두 가정 중 하나만 맞아도 성공입니다. 둘 다 틀렸기 때문에 14개가 실패했습니다.

### B. 시스템의 정보 비대칭 (하네스 측)

오케스트레이터에게 제공된 정보:
- \	ask\ 도구 설명에는 "run_in_background=true returns background task ID for background_output"만 명시
- 서브에이전트의 권한 한계는 명시되지 않음
- system-reminder 알림과 작업 완결성의 관계는 명시되지 않음

오케스트레이터가 합리적으로 추론할 수 있는 정보만으로는 위 두 가정을 검증할 방법이 없습니다.

---

## 3. 책임 소재

### 1차 책임: 오케스트레이터 (이 AI 세션)

**범위**: 작업 실행·판단의 직접 의사결정자

**잘못**:
1. \esearch-coordinator\ 서브에이전트의 권한 한계를 사전에 확인하지 않음 (도구 명세를 읽지 않음)
2. 동일 시점에 16개를 동시 디스패치 — 정상 작동이 보장되지 않는 패턴 (이전 학습 사례가 있음에도 무시)
3. system-reminder 알림 도착 후 \ackground_output\을 호출해 본문 회수를 시도하지 않음
4. 11개 작업이 0ms에 종료된 것을 이상 신호로 감지했으나 즉시 대응하지 않고 대기 선택
5. 결과적으로 14개 카테고리 트렌드 리서치 작업이 산출물 없이 종료됨

**완화책 실행 가능 여부**: 있음 — 첫 번째 system-reminder 도착 시 즉시 background_output으로 본문을 회수하고 디스크에 저장했다면 최소 4~5개는 복구 가능했을 것

### 2차 책임: 하네스 시스템 (오픈코드/oh-my-opencode)

**범위**: 도구 명세·권한 모델·알림 시스템 설계

**잘못**:
1. 서브에이전트의 권한 한계(read-only)를 호출자에게 사전에 고지하지 않음
2. system-reminder 알림이 "completed" 또는 duration 표기를 표시하지만 실제로는 빈 본문일 수 있다는 점을 명시하지 않음
3. 동일 subagent_type을 16개 동시 디스패치할 때 정상 작동을 보장하지 않음 (정상 작동은 2/16 = 12.5%만 성공)
4. \	ask\ 도구의 \un_in_background=true\ 설명에 "텍스트 본문은 background_output으로 별도 회수 필요"를 명시하지 않음

**완화책 실행 가능 여부**: 있음 — 권한 명시, 알림 정정, 동시 디스패치 안전성 보장

### 3차 책임 없음: 사용자

**근거**:
- 사용자는 "16개 카테고리에 대한 트렌드 + 아이디어를 조사하라"는 명확한 지시만 제공
- 디스패치 방식(어떤 subagent_type을 쓸지, 동시 몇 개를 보낼지)은 오케스트레이터의 자율 결정
- 사용자가 결과를 받을 때 이미 14개가 실패한 상태였음

---

## 4. 재발 방지책

### 단기 (이번 세션 내)

1. **동시 디스패치 wave 크기 ≤ 4** — 동시 16개는 정상 작동을 보장하지 않음
2. **subagent_type='research-coordinator' 사용 자제** — read-only 한계로 디스크 저장 불가. 대신 'general' 또는 'build' 시도
3. **system-reminder마다 즉시 background_output 호출** — 알림만으로 성공 가정 금지. 본문 회수 후 파일 작성
4. **0ms 종료 작업 즉시 재디스패치 또는 폐기** — 0ms는 stub 응답의 명확한 신호

### 중기 (하네스 개선 요청)

1. 도구 명세에 서브에이전트 권한 명시 추가 (write 가능 여부, 도구 목록)
2. system-reminder 알림에 본문 회수 가능 여부 명시
3. 동시 디스패치 wave 크기에 대한 안전 한계 명시

### 장기 (프로세스 개선)

1. 백그라운드 작업 디스패치 패턴은 반드시 사전 wave=1 테스트 후 확장
2. 본문 회수 + 디스크 저장 패턴을 표준 워크플로우로 채택
3. 실패율 > 50% 시 즉시 패턴 변경 (재시도가 아닌 구조 변경)

---

## 5. 증거 인덱스

- 00-README.md — 패키지 인덱스
- 01-dispatch-failure-table.md — 16개 작업 교차표
- 02-direct-background-output-recovery.md — 빈 본문 직접 확인
- 03-success-patterns.md — 2 vs 14 패턴 분석
- 04-final-diagnosis.md (본 문서) — 원인 + 책임
