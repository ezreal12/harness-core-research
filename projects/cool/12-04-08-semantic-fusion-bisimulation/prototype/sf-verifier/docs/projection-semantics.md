# Projection Semantics — 등가성이 성립하는 가정의 전체 명세

> **지위**: scope.md §1.1 "projection semantics 명세" 이행 문서 (document-plan.md N5, development-plan.md §6.1 게이트 exit 31 대상).
> "어떤 가정 아래에서 로컬 실행 = 전역 의미구조의 투영이라는 등가성이 성립하는가"를 **전수 나열**하고, 각 가정이 깨졌을 때 무엇이 무너지고 어떻게 검출되는지 명시한다.
> 모든 수식·알고리즘·판정 의미론의 정의는 `docs/math-spec.md` v1.0에만 존재하며, 본 문서는 §·D·F·P 번호로 **참조만** 한다(재정의 금지 — document-plan.md §1 단일 출처 규칙).
> 검증 대상 주장은 **Claim A**(기록된 실행 1건의 사후 인증)다. 아래의 어떤 가정도 "실행 중 강제"가 아니라, **기록에 대한 사후 검사** 또는 **명시된 외부 가정** 둘 중 하나로 취급된다.

---

## §1. 등가성이 성립하는 가정 전체 목록

Theorem 5.13(stuttering bisimulation)과 math-spec P5(local→global lift)가 성립하기 위한 가정의 전수 목록이다. 이 목록에 없는 암묵 가정은 존재하지 않아야 하며, 발견되면 본 문서의 결함으로 취급한다.

| # | 가정 | 비형식 서술 (1문장) | 조작적 정의 위치 | 검사 주체 |
|---|---|---|---|---|
| G-1 | **S1** slice-scoped validation | 모든 이벤트는 온톨로지에 유효한 값으로 **자기 슬라이스만** 쓰고, 교차 전달값은 원본과 동일하다 | math-spec F6 (A1·A2·A3) | verifier가 전수 검사 |
| G-2 | **S2** reliable refresh propagation | 슬라이스 관련 갱신은 관심 에이전트에게 **언젠가** 도달한다 | 조작적 정의 없음 — "언젠가"는 유한 기록에서 검사 불가(math-spec §11-1) | **검사 불가 가정**. 한정 지평 liveness 규칙(math-spec §2.4 EVENTUALLY_K)이 대리 표현하며, 미도달은 INCONCLUSIVE로 표면화 |
| G-3 | **S3** deterministic merge · no reordering | 갱신은 커밋 순서대로 정확히 한 번 병합된다 | math-spec F5 (O1·O2·O3) + D5(κ) + D6(fold) | verifier가 전수 검사 |
| G-4 | Lamport 논리 시계만 사용 | 순서 판단에 벽시계를 쓰지 않는다 — `ts_ns`는 메타데이터다 | math-spec D3 + §8-1 | 구조적 강제(판정 경로에 벽시계 부재) + e2e 메타모픽 테스트가 회귀 감시 |
| G-5 | κ 전순서와 타이브레이크 | `(lamport, agent_id, seq)` 사전식 비교가 재생 순서를 **유일하게** 결정한다 | math-spec D5, 유일성 전건은 F3-E2 | verifier ((agent_id, seq) 중복 검사) |
| G-6 | 고정 온톨로지 | 한 trace의 전 이벤트는 **동일 버전** 온톨로지를 전제한다 | math-spec §11-4 (cross-ontology 배제) | 입력 검사(F3·F4) — ontology_hash 불일치 기록의 비교는 REJECT |
| G-7 | 서로소 슬라이스 + 선언 import만 | 슬라이스는 키를 공유하지 않고, 교차 데이터 흐름은 선언된 import 이벤트로만 일어난다 | math-spec D2 + F4(서로소·간선 선언) + F6-A3 | verifier가 전수 검사 |
| G-8 | 커버링 (Theorem 5.15) | 모든 키는 정확히 한 슬라이스에 속한다 — 검사 사각지대가 없다 | math-spec F4 | verifier가 전수 검사 |
| G-9 | SHA-256 충돌저항 | 해시 동일 ⇒ 상태 동일로 취급한다 | math-spec P4 | **외부 가정** (표준 암호 가정) — envelope assumptions에 전제 명기 |
| G-10 | [probabilistic] 검증자 독립성 | 검증자들의 실패 사건은 서로 독립이다 | math-spec §11-3 (내부 증명 불가) | **외부 가정** — envelope에 `EXTERNAL_UNVERIFIED` 명기, 판정에 불개입 |

요약: G-1·G-3·G-5·G-6·G-7·G-8은 **검사되는 가정**(위반 시 기계가 잡는다), G-2는 **대리 표현되는 가정**(위반이 유보로 표면화된다), G-4는 **구조적으로 배제된 가정**(애초에 쓸 수 없다), G-9·G-10은 **명기되는 외부 가정**(인증서가 전제를 문서화한다)이다. "몰래 전제되는 가정"의 자리는 없다.

---

## §2. 가정 위배 → 무너지는 정리 → 검출 기능 → 판정

| 위배 | 무너지는 것 | 검출 기능 | 판정 (math-spec §4.1·§4.2) |
|---|---|---|---|
| G-1 위배: 타 슬라이스 쓰기 / 도메인 밖 값 / import 값 위조 | Theorem 5.7·5.13의 성립 근거 (P2의 전건) | F6 (A1/A2/A3) | **FAIL** + G6 이후 NOT_EVALUATED |
| G-1 우회가 상태에 실현됨 (merge 버그 등) | 슬라이스 경계 자체 | F8 (외연 격리 검사, Theorem 5.7) | **FAIL** + G8(bisim) NOT_EVALUATED, G9 이하는 수행·보고 |
| G-2 위배: refresh 미도달 | 아무 정리도 위반 아님 — liveness만 약화 | 직접 검출 불가 (원리적) | 소비자 liveness 규칙 **INCONCLUSIVE** (지평 소진 시 FAIL). 절대 PASS로 승격되지 않음 |
| G-3 위배: 에이전트 내 lamport 역전 / 인용의 κ 역행·시계 모순 / crash 후 이벤트 | 재생열 σ_j의 유일성 — Claim A의 기준 실체 상실 | F5 (O1/O2/O3) | **FAIL** + G6 이후 NOT_EVALUATED |
| G-4 위배: 구현이 `ts_ns`를 판정에 사용 | 결정론 규범(math-spec §8) — 감사자 replay의 바이트 동일성 | verifier 자신은 검출 불가 — e2e 메타모픽 테스트(`ts_ns` 변경 시 판정 불변)가 구현 회귀를 검출 | 테스트 실패 (릴리스 차단) |
| G-5 위배: `(agent_id, seq)` 중복 | κ의 전순서성 | F3-E2 | **REJECT** |
| G-6 위배: 온톨로지 버전 상이한 기록의 비교 | cross-ontology 등가성 — 미해결 영역(§11-4) | 입력 검사 (ontology_hash) | **REJECT** |
| G-7 위배: 한 키가 두 슬라이스 소속 | P5 lift의 유일 분해 | F4 (duplicate_keys) | **REJECT** |
| G-7 위배: 미선언 간선 import | Theorem 5.7의 격리 전제 | F6-A3 | **FAIL** + G6 이후 NOT_EVALUATED |
| G-8 위배: 어느 슬라이스에도 없는 키 | Theorem 5.15 — "로컬 검사의 합 = 전역 검사" | F4 (uncovered_keys) | **REJECT** |
| G-9 위배: 해시 충돌 실재 | P4의 값 전이 (해시 동일 ⇒ 값 동일) | 검출 불가 (암호 가정) | 판정 불변 — envelope assumptions에 전제로 명기, 해석 책임 이전 |
| G-10 위배: 검증자 담합·공통 원인 실패 | Theorem 5.25 bound의 상계 자격 | 검출 불가 (math-spec §11-3) | 판정 불변 — `validator_independence: EXTERNAL_UNVERIFIED` 명기, 수치 해석 책임 이전 |

읽는 법: **검사 가능한 위배는 전부 REJECT/FAIL로, 검사 불가능한 위배는 전부 INCONCLUSIVE 또는 명기된 외부 가정으로** 귀결된다. 어느 행도 PASS로 끝나지 않는다 (math-spec P7과 정합).

---

## §3. Zaichyk 정의 ↔ 본 구현 대응표

| Zaichyk 2026 (development-plan.md §3 verbatim) | 본 구현 (math-spec) | 비고 |
|---|---|---|
| Definition 3.1 Memory Projection — `π_{O_a}(ℳ(t)) = { s ∈ ℳ(t) \| dom(s) ∈ O_a }` | D7 `π_s(σ)` = 상태 map을 `K_s`로 제한 | statement의 `dom` ↔ 키. filter 의미 동일 |
| Definition 3.2 Semantic Slice — `S_a(t) = (O_a, M_a(t))`, `M_a(t) ⊆ π_{O_a}(ℳ(t′))`, `t′ ≤ t` | D2 슬라이스 + F9 `time_lag_steps` | `t′ ≤ t`의 지연 허용이 §4의 주제. 지연의 최대값을 정량 출력 |
| Assumption S1 (slice-scoped validation) | F6 (A1 자기 슬라이스 · A2 온톨로지 유효 · A3 import 충실성) | 검사됨 |
| Assumption S2 (reliable refresh propagation) | 조작화 없음 — §2.4 한정 지평 liveness 규칙이 대리 | 검사 불가 가정 (§1 G-2) |
| Assumption S3 (deterministic merge, no reordering) | F5 (O1/O2/O3) + D5 전순서 + D6 결정론 fold | 검사됨 |
| Theorem 5.13 — 5단계 (relation / label agreement / forth / back / conclusion) | F9 STEP 1–5. 선형 기록 궤적에서는 P1·P2에 의해 **압축 동일성 + 라벨열 동일성**으로 정확히 붕괴 | witness 필드가 5단계와 1:1 |
| Theorem 5.15 — covering `∀ e ∈ O, ∃ a: e ∈ O_a` | F4 (존재 + 유일 — 서로소 규범 포함) | verifier 진입 전 단언 |

---

## §4. time_lag의 의미 — 지연은 오류가 아니다

1. **왜 정상인가**: Definition 3.2의 `t′ ≤ t`는 "로컬 슬라이스는 전역 메모리의 약간 과거를 볼 수 있다"는 허용이다. stuttering bisimulation은 정확히 이 지연을 흡수하도록 고른 등가 개념이다 — 전역이 먼저 변하고 로컬이 나중에 따라잡는 구간은 로컬 관점의 stutter(τ 스텝)이며, D8의 압축이 이를 제거한 뒤 비교한다(P1). 따라서 **유한 지연은 등가성을 깨지 않는다**.
2. **무한 지연은 잡을 수 없다**: "언젠가 따라잡는다"는 유한 기록에서 원리적으로 판정 불가(math-spec §11-1). 기록 창 안에서 따라잡지 못한 refresh는 해당 liveness 규칙의 INCONCLUSIVE로 정직하게 표면화될 뿐, 등가성 FAIL도 PASS도 아니다.
3. **정량 출력 위치**: `bisimulation_witness.time_lag_steps` = 전 import에 대한 `κ-index(import) − κ-index(인용 원본)`의 최댓값 (F9). 값이 클수록 "많이 뒤처진 채 진행된 실행"이며, 감사자가 지연 프로파일을 읽는 창구다. 임계값 판정은 하지 않는다 — 지연의 허용 한도는 규칙 작성자가 liveness 지평 k로 표현한다.
4. **미니 예시** (math-spec §7 워크드 예제에서): 생산자 B가 κ-순위 2에서 `y=5`를 쓰고, 소비자 C는 κ-순위 4에서야 import한다. κ-순위 2–3 구간 동안 전역 투영 `π_{sC}`는 불변(stutter)이고, C의 로컬 주장열에도 대응 구간이 없다 — 압축(D8)이 양쪽에서 이 구간을 제거하므로 등가성 판정에 지연이 나타나지 않는다. 지연의 크기는 `time_lag_steps = 4 − 2 = 2`로만 보고된다.

---

## §5. clock/order 가정과 실제 분산 환경 (scope.md §4 리스크 3 대응)

scope.md §4는 "clock/order 가정이 실제 분산 환경과 불일치"를 High 리스크로 등록했다. 본 설계가 이 리스크를 좁히는 방식:

1. **벽시계 동기를 요구하지 않는다.** 등가성의 전제는 Lamport 논리 시계와 κ 전순서뿐이다(G-4·G-5). NTP 동기, 시계 드리프트 한도 같은 물리적 가정은 등장하지 않는다.
2. **실행 중 전역 순서 합의도 요구하지 않는다.** 본 verifier는 사후 검증기다 — 실행 중에는 각 에이전트가 자기 이벤트에 Lamport 규율(자기 단조 증가, 인용 시 원본보다 큰 값)만 지키면 되고, 전역 순서는 제출된 기록에서 κ로 사후 재구성된다.
3. **가정을 "환경 전제"에서 "검사 가능한 술어"로 옮겼다.** 리스크의 원형은 "환경이 가정을 만족하지 못하면 보장이 공허해진다"였다. 본 설계에서 clock/order 가정 위반은 공허한 보장이 아니라 F5의 **명시적 FAIL**로, refresh 지연은 **INCONCLUSIVE**로 표면화된다(§2 표). 즉 가정 불일치는 보장을 조용히 무효화하지 못하고 판정에 나타난다.
4. **잔여 리스크는 정보량이다.** 강하게 비동기적인 환경에서는 위반이 아니라 INCONCLUSIVE 비율 상승으로 나타난다 — 인증서가 틀리지는 않지만 말해주는 것이 줄어든다. 이 손실의 정량화는 `failure-cases.md` §3의 `safety_weakening` 지표가 담당한다.

---

## §6. 가정 목록의 완전성 근거 — 증명 전제 감사

§1이 "전수 나열"임을 주장하려면 근거가 필요하다. math-spec §5의 각 명제가 실제로 사용하는 전제를 역추적하여 G-# 목록과 대조한다:

| math-spec 명제 | 사용하는 전제 | 대응 가정 |
|---|---|---|
| P1 (선형 궤적 stutter-bisim ⟺ 압축 동일성) | 궤적의 유한성·선형성(분기 없음)뿐 | 추가 가정 없음 — 기록 로그의 형태 자체 |
| P2 (구현형 알고리즘의 동치) | S1·S3·격리(5.7) 통과 | G-1, G-3 (+G-7이 5.7의 전제) |
| P3 (판정의 stutter-불변성) | 규칙 문법에 ◯ 부재, 지평을 이벤트 개수로 계수 | 문법 자체(math-spec §2.2 게이트) — 환경 가정 아님 |
| P4 (해시를 통한 값 전이) | SHA-256 충돌저항 | G-9 |
| P5 (local→global lift) | 커버링 + 서로소 + 전 슬라이스 safety PASS + F8·F9 통과 | G-7, G-8 (판정 결과는 가정이 아니라 검사 산출) |
| P6 (확률 상계) | 검증자 실패 독립성 + ε 상계의 참 | G-10 |
| P7 (fail-safe 전수표) | 없음 — 구현 구조의 전수 검사 | 추가 가정 없음 |

모든 명제의 전제가 G-1~G-10 또는 "기록·문법의 구조 자체"로 회수된다. 여기 회수되지 않는 전제를 사용하는 구현·문서 변경은 본 문서 §1에 가정을 추가 등록해야 한다 — 이것이 암묵 가정 유입을 막는 유지 규칙이다.

---

| 일자 | 변경 |
|---|---|
| 2026-09-10 | v1.0 — 최초 작성 (document-plan.md N5 이행) |
