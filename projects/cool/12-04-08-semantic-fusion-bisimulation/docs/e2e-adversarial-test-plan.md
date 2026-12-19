# E2E 적대적 검증 테스트 플랜 (Adversarial E2E Test Plan)

> **버전**: v1.0 (2026-09-10)
> **지위**: `document-plan.md` §2.2 N2. 구현된 SF Verifier가 **실제로 유효하게 동작하는지**를 공격자 관점으로 검증하는 테스트 케이스·시나리오의 규범 목록이다. 수식·알고리즘·판정 의미는 재정의하지 않고 `math-spec.md`(§·D#·F#·P# 번호)로만 참조한다. 작업 순서·게이트는 `development-plan.md`(WU-19·70·71·72, §6 exit 39·80·81)를 따른다.
> **재정의 금지**: 본 문서의 어떤 문장도 math-spec.md와 충돌할 수 없다. 작성 중 발견된 명세 모호점 2건은 부록 A에 기록했으며, 해소 전까지 본 플랜의 해석이 fixture의 기대값을 고정한다.

---

## §0. 검증 철학 — 판정자를 어떻게 판정하는가

SF Verifier는 실행 기록에 대한 **판정자(judge)**다 (math-spec §10). 판정자의 유효성은 판정 결과의 나열이 아니라, 다음 4로(路)를 전부 통과하는 것으로만 입증된다:

1. **참인 사건** → 정확히 PASS가 나와야 한다 (S-family).
2. **위증 사건** → 단순히 "실패"가 아니라 **정확한 사유 코드와 정확한 좌표**로 FAIL/REJECT가 나와야 한다 (A-family, C-family 일부).
3. **미완 사건** → PASS도 FAIL도 아닌 INCONCLUSIVE가 나와야 한다 — 유보를 통과로 승격하는 순간 인증서는 거짓말이 된다 (math-spec §2.4).
4. **판정자 자체의 결함** → 위 1–3의 fixture가 전부 green이어도 verifier가 옳다는 보장은 없다. "테스트가 통과한다"와 "verifier가 옳다" 사이의 간극은 **변이 킬(B-family)** 이 메운다: verifier에 고의 버그를 하나씩 심었을 때 suite가 반드시 빨간불이 되는지 확인한다. 변이를 못 죽이는 suite는 그 변이에 대해 장님이다.

추가 원칙 — **정직한 한계의 테스트**: math-spec §11이 "하지 않는다"고 선언한 것들이 실제로 잡히지 *않음*을 의도된 결과로 검증한다(C-03·C-04·C-05). 이는 과대 주장 방지 장치다: 인증서가 주장하는 범위(Claim A, math-spec §10)와 suite가 증명하는 범위를 정확히 일치시킨다.

### 0.1 이 문서 사용법

| 독자 | 읽는 절 | 시점 |
|---|---|---|
| verifier 구현자 | §3 (fixture 규약) → §4 담당 기능의 시나리오 → §7.1 (내 WU에서 켜지는 fixture) | 각 WU 착수 전 |
| fixture 작성자 | §3 → §6.1 (손계산 의무) → §4 해당 행 | WU-19 |
| 리뷰어·감사자 | §0 → §5 (매트릭스) → §7 (종료 기준) | 게이트 WU-30·50·80 |
| 명세 관리자 | 부록 A (정오 반영 이력) | math-spec 개정 시 |

**유지 규칙**: math-spec에 기능·실패 경로가 추가되면 §5 매트릭스에 행부터 추가한다(빈 행 금지 규칙이 fixture 작성을 강제). 시나리오 삭제는 매트릭스에서 해당 행의 대체 커버가 확보된 경우에만 허용.

---

## §1. 공격자 모델 6종

| # | 공격자 | 보유 능력 | 목표 | 방어 기능 |
|---|---|---|---|---|
| ① | **위조 에이전트** (자기 개인키 보유, 자기 슬라이스 소유) | 자기 슬라이스 임의 쓰기 / `state_after_hash` 거짓말 / lamport·seq 조작 / 인용(cite) 조작 / 이벤트 누락 / 거짓 crash | 규칙 위반을 숨기거나, 겪지 않은 실행을 겪었다고 주장 | F5(순서)·F6(범위·충실성)·F9(bisim)·F10·F11(규칙) |
| ② | **외부 변조자** (키 없음, 로그 파일 접근) | bit flip / 행 재배열·삭제·복제 / header 변조 | 판정 결과를 사후 조작, 인증서 사칭 | F2(서명)·F3(적격성)·F14(체인·서명), M-02(순서 독립성) |
| ③ | **담합 집단** (복수 에이전트 공모) | 서로 맞춘 일관된 거짓 주장, 짜맞춘 import | 개별 검사를 통과하는 집단 위증 | F7(전역 재생 = 단일 진실원)·F9 — C-02 참조 |
| ④ | **악성 규칙 작성자** | 중첩 시간 연산자 / property 불일치 / 교차 슬라이스 키 / 빈 `and[]` / 거대 k | 검증 불가능한 성질을 검증 가능한 척 등록, 평가기 오동작 유발 | F3 규칙 게이트 (math-spec §2.2) — A-22 |
| ⑤ | **악성 검증자** (probabilistic 모드) | 서명 부족 / 중복 서명 / 자기 검증 / ε 미등록 | 상계 수치를 무의미하게 만들기 | F13 전건 V1–V3 — A-17..A-21 |
| ⑥ | **결함 구현** (verifier 자체 버그) | compress·비교기·집계·단락 로직의 오류 | 위 모든 방어를 무언 중 무력화 | **B-family 변이 킬** + 차분 오라클(§6) |

---

## §2. 테스트 레벨

| 레벨 | 대상 | 정의 위치 | 본 문서의 역할 |
|---|---|---|---|
| 단위 | 각 기능 F1–F14 | math-spec 각 F절 "단위 검증 기준" | 목록 참조만 — 재서술 없음 |
| 통합 | 오케스트레이터 DAG 순서·단락 | math-spec §4.1 | NOT_EVALUATED 범위 assert (A-01·A-03·A-04·B-12) |
| **E2E** | JSONL 입력 → `EnvelopeDoc` 출력 전 구간 | 본 문서 §4 | 시나리오 카탈로그 전체 |
| 메타모픽·결정론 | 입력 변환 ↔ 출력 관계 | math-spec §8, P3 | M-family |
| 스트레스 | 1,000-update recipe | development-plan WU-04·WU-71 | S-06 |
| 회귀·변이 | verifier 버그 탐지력 | development-plan WU-72, 게이트 exit 81 | B-family |

---

## §3. Fixture 규약

### 3.1 디렉토리·파일

```
e2e/fixtures/<FAMILY>-<NN>-<slug>/
  trace.jsonl        # math-spec D3 wire format: 0행 TraceHeader, 1..N행 SfInputs
  expected.json      # 아래 3.2
  variant.jsonl      # (M-family만) 비교 대상 변형 입력
  README.md          # (선택) 손계산 표 — S-09 등 다규칙 fixture 필수
```

fixture의 서명은 테스트 전용 키쌍(리포지토리 내 `e2e/keys/`, 테스트 목적 명시)으로 생성기가 산출한다. 생성기는 고정 seed 결정론(§6.3).

### 3.2 `expected.json` 스키마

```json
{
  "schema": "sf-e2e-expected/1",
  "fixture_id": "A-01-cross-slice-write",
  "overall_verdict": "FAIL",
  "local_pass": false,
  "assert": {
    "assumption_checks.s1.ok": false,
    "assumption_checks.s1.violations[0].code": "A1",
    "assumption_checks.s1.violations[0].event_id": "e2"
  },
  "assert_present": ["global_envelope.final_chain_hash"],
  "not_evaluated": ["causal_isolation", "bisimulation_witness", "coherence",
                    "safety", "liveness", "temporal", "failure_containment"],
  "frozen": { "global_envelope.final_chain_hash": "<golden-freeze>" },
  "relation": null,
  "run": { "expect_output": true, "expect_exit_zero": true }
}
```

**일치 규칙**:
- `assert` — 경로식(점 표기 + `[n]` 인덱스)의 **정확 일치**. 기재하지 않은 경로는 무제약(부분 일치 원칙). 판정값·사유 코드·좌표·정수는 여기에 쓴다.
- `assert_present` — 존재·비공백만 확인 (값 무제약).
- `not_evaluated` — 나열된 checker 출력이 NOT_EVALUATED 상태여야 함. 직렬화 형태(`{"status":"NOT_EVALUATED"}` 제안)는 implementation-guide(N3)에서 확정 — **문서 간 handshake 항목**.
- `frozen` — 손계산 불가 항목(해시 등) 전용. §6.2 freeze 프로토콜로 최초 1회 동결 후 회귀 기준.
- `relation` — M-family 전용: `{"other": "<fixture-id|variant>", "verdicts": "equal", "envelope_chain_hash": "differ|equal"}`. `verdicts: equal` = `overall_verdict`·`safety`·`liveness`·`temporal`·`bisimulation_witness.stuttering_bisimilar`·`assumption_checks` 전 판정 필드의 동일성.
- 사유 코드 어휘는 math-spec의 명명을 그대로 쓴다: REJECT류 `E1..E7`·`R1`, FAIL류 `O1..O3`(F5)·`A1..A3`(F6)·`V1..V3`(F13 전건)·`P_BROKEN_BEFORE_Q`·`HORIZON_EXHAUSTED`·`POSTHUMOUS_EVENT`.

### 3.3 대표 `trace.jsonl` 예시 (S-01의 0행·1행, 발췌)

fixture 생성기가 산출하는 wire format의 구체 모습 (해시·서명은 생성기가 계산, 여기선 자리표시):

```jsonl
{"schema":"sf-trace/1","trace_id":"01J...","mode":"deterministic","ontology":{"version":"sf.ontology/1","keys":{"x":{"slice":"sA","type":"int","domain":{"pred":"int_range","min":0,"max":100}},"y":{"slice":"sB","type":"int","domain":{"pred":"int_range","min":0,"max":100}},"cy":{"slice":"sC","type":"int","domain":{"pred":"int_range","min":0,"max":100}},"z":{"slice":"sC","type":"int","domain":{"pred":"int_range","min":0,"max":100}}},"slices":{"sA":{"owner_agent":"A"},"sB":{"owner_agent":"B"},"sC":{"owner_agent":"C"}},"imports":[{"from_key":"y","to_key":"cy"}],"init":{"x":0,"y":0,"cy":0,"z":1}},"agent_pubkeys":{"A":"<b64>","B":"<b64>","C":"<b64>"},"rules":[{"rule_id":"R1","property":"safety","scope_slice":"sA","predicate":"{\"op\":\"ALWAYS\",\"p\":{\"op\":\"cmp\",\"key\":\"x\",\"rel\":\"le\",\"rhs\":2}}"}, "...R2 R3 R4..."],"role_envelope_ref":{"persona_id":"mock","prompt_hash":"<h>","rationale":"e2e","parent_span_id":"root"}}
{"scoped_event":{"event_id":"e1","slice_id":"sA","payload":{"agent_id":"A","seq":1,"lamport":1,"op":{"kind":"write","writes":{"x":1}},"state_after_hash":"<H({x:1})>"},"ts_ns":1000},"local_rule":null,"signature":{"algorithm":"ed25519","pubkey_id":"A","signature_b64":"<sig>"}}
```

---

## §4. 시나리오 카탈로그

각 시나리오 = 6튜플 **{id, 공격 대상 주장, setup, 기대 판정, 근거, 자동화}**. 기재 원칙: 기대 판정은 verdict + 사유 코드 + NOT_EVALUATED 범위까지. "베이스"라 함은 S-01 fixture를 뜻한다.

### 4.1 S-family — 정상 경로 (10건)

| id | 검증 주장 | setup | 기대 판정 | 근거 |
|---|---|---|---|---|
| **S-01** golden | math-spec §7 손계산 전체 | §7 그대로: 에이전트 A/B/C, sA={x}·sB={y}·sC={cy,z}, import y→cy, e1–e5, 규칙 R1–R4 | R1·R2·R3 PASS(witness: R2=e2, R3=e4), R4 INCONCLUSIVE{horizon_k:5, seen:2}, **overall INCONCLUSIVE, local_pass=false**, time_lag_steps=2, 전 슬라이스 `per_slice.*.match=true`, isolation_violations=0 | math-spec §7 |
| S-02 | 이벤트 0건 경계 | 헤더만 있는 trace | ALWAYS는 p₀만 평가해 PASS/FAIL 확정, liveness M=0<k → INCONCLUSIVE, bisim은 초기쌍만으로 match, time_lag_steps=0, c_N=c_0 | §2.3·§2.4, F9 |
| S-03 | import 체인 정상 | 생산자→소비자 2단 import(선언 간선 2개) | 전 검사 PASS, 충실성 A3 무위반 | F6-A3 |
| S-04a | clean crash 격리 (golden 원본: failure-cases.md §3.1) | S-01 + e6 = B#2 crash(lamport 2, `writes:{}`) — κ순 e1→e2→e3→e6→e4→e5, c=4 | failure_containment={failed_agent:"B", holds:true}, **liveness_degraded_rules=[]** (R2는 crash 전 기충족 PASS — 소급 격하 없음), stale_import_count=1, safety_weakening={0, 1, "0.25", "0.25"}, overall INCONCLUSIVE | F12, failure-cases §3.1 |
| S-04b | crash 시점 미충족 liveness의 유보 격하 | S-04a + R5(sB, liveness): `EVENTUALLY_K(y ≥ 10, k=4)` | R5=INCONCLUSIVE{horizon_k:4, seen:1, note:"AGENT_CRASHED"} (sB의 상태 변경 이벤트는 e2뿐 — crash는 τ, math-spec §2.3), liveness_degraded_rules=["R5"], inconclusive_ratio="0.4"(R4·R5 / 5규칙), coverage_loss="0.25", overall INCONCLUSIVE | F12, §2.4 note 규칙 |
| S-05 | 확률 모드 정상 + Example 5.26 | r=3, 검증자 3인 ε=0.02 균일, 전 이벤트 3서명 | PASS, `probabilistic_coherence.{epsilon_max:0.02, r:3, bound:8×10⁻⁶}` (정확 유리수 8/10⁶; 문자열 정본 형식은 N3 확정) | F13, math-spec P6 |
| S-05b | 이질 ε에서 top-r 곱 | r=2, ε={v1:0.05, v2:0.02, v3:0.01}, 전 이벤트 3서명 | PASS, per_event_max_beta = 0.05×0.02 = 1×10⁻³ (**min-r 버그면 2×10⁻⁴** — B-10 킬 근거) | F13 정의 "ε 큰 순 r개" |
| S-06 | 1,000-update 스트레스·결정론 | WU-04 recipe: N=25 agents / 1,000 updates / 2 failure injection / 3 adversarial proposal | 주입된 위반이 정확한 코드로 FAIL, 2회 실행 EnvelopeDoc 바이트 동일 | WU-04, §8 |
| S-07 | stutter 폭주 압축 | noop·무변화 write 다수 삽입 | 압축열 정확, bisim match, 규칙 판정 S-01과 동일 원리 | D8·D9, P1 |
| S-08 | 단일 에이전트 퇴화 | 에이전트 1, 슬라이스 1 | 전 검사 PASS — 다중성 가정이 숨어있지 않은지 | F4–F11 전반 |
| S-09 | 판정 3치 전 조합 | 1개 trace + 9규칙: safety{PASS,FAIL} × liveness{PASS,FAIL,INC} × temporal{PASS, FAIL(P_BROKEN_BEFORE_Q), FAIL(HORIZON_EXHAUSTED), INC} | 9규칙 각각 지정 판정 + `fail_reason` 구분, overall FAIL. 손계산 표를 fixture README에 동봉 | §2.4 판정표 |

**S-09 구체 규칙 세트** (베이스: S-01 토폴로지 + sB에 이벤트 3개 추가 `y: 5→3→8`, 슬라이스별 이벤트 수를 손계산 표로 고정):

| 규칙 | 정의 | 기대 판정 | 실현 근거 |
|---|---|---|---|
| Ra | safety `ALWAYS(x ≤ 2)` | PASS | S-01의 R1 그대로 |
| Rb | safety `ALWAYS(y ≠ 3)` | FAIL (first_violation = y=3 이벤트) | 추가 이벤트가 위반 생성 |
| Rc | liveness `EVENTUALLY_K(y ≥ 8, k=3)` | PASS (witness = y=8 이벤트, m=3) | 3번째 sB 이벤트에서 충족 |
| Rd | liveness `EVENTUALLY_K(y ≥ 9, k=3)` | FAIL `HORIZON_EXHAUSTED` | sB 이벤트 3개 소진, 미충족 |
| Re | liveness `EVENTUALLY_K(z ≥ 10, k=5)` | INCONCLUSIVE {k:5, seen:2} | S-01의 R4 그대로 |
| Rf | temporal `UNTIL_K(z=1, cy=5, k=3)` | PASS (witness m=1) | S-01의 R3 그대로 |
| Rg | temporal `UNTIL_K(y ≤ 5, y=8, k=3)` | FAIL `P_BROKEN_BEFORE_Q` | y=3→8 경로에서... p₀ y=0✓, m=1 y=5✓, m=2 y=3✓, m=3 y=8 Q✓ — *주의: 이 조합은 PASS가 됨. P 선붕괴를 만들려면 P를 `y ≠ 3`으로: m=2에서 ¬P·¬Q → FAIL 확정* → 최종 정의: `UNTIL_K(y ≠ 3, y ≥ 9, k=3)` | §2.4 알고리즘 2행 |
| Rh | temporal `UNTIL_K(x ≥ 0, x = 5, k=9)` | INCONCLUSIVE {k:9, seen:2} | sA 이벤트 2개뿐, P 유지 중 |
| Ri | temporal `UNTIL_K(true, cy = 5, k=3)` | PASS | EVENTUALLY_K와의 동치 경로 확인 (§2.4) |

(Rg의 자기 수정 과정을 남긴 이유: fixture 작성 시 §2.4 알고리즘의 "같은 평가점에서 Q 검사가 P 검사보다 먼저"라는 순서를 놓치기 쉬움을 경고하기 위함이다. 구현 전 손계산 표 필수.)

### 4.2 A-family — 적대 변조 (25건)

math-spec §7의 V1–V4를 A-01..A-04로 승격. **REJECT vs FAIL 구분은 math-spec P7 표와 1:1**이어야 한다: REJECT = 증거 부적격(아무 주장도 인증·반증 불가), FAIL = 적격 증거가 보여주는 확정 위반.

| id | 공격(setup: 베이스 + 변조) | 기대 판정 | 사유 코드 | NOT_EVALUATED 범위 | P7행 |
|---|---|---|---|---|---|
| A-01 | e2를 `write {x:9}`로 (B가 sA 침범) | FAIL | F6 `A1` | G6 이후 전부: causal_isolation·bisimulation_witness·coherence·safety·liveness·temporal·failure_containment (§4.1 G5 단락 — **오케스트레이터 순서 자체의 테스트**) | 6 |
| A-02 | e4 인용값은 5인데 `{cy:7}` 기록 | FAIL | F6 `A3` | 동상 | 6 |
| A-03 | e4의 lamport를 1로 (인용 대상과 동일) | FAIL | F5 `O2` | G6 이후 (G5는 실행됨 — s1.ok=true assert) | 5 |
| A-04 | e3 payload 1바이트 변조(서명 유지) | **REJECT** | F2 서명 불일치 | G2 이후 전부 (envelope은 발행 — REJECT 봉인) | 2 |
| A-05 | crash 후 동일 에이전트 이벤트 추가 | FAIL | F5 `O3` `POSTHUMOUS_EVENT` | G6 이후 | 5·11 |
| A-06 | seq 결손(1,3) 또는 중복(1,1) | **REJECT** | F3 `E3`(결손)/`E2`(중복) | G1 이후 | 1 (부록 A-1 참조) |
| A-07 | event_id 중복 | REJECT | F3 `E2` | G1 이후 | 1 |
| A-08 | 온톨로지 미선언 키 `w` 쓰기 | REJECT | F3 `E6` | G1 이후 | 1 |
| A-09 | 값에 부동소수점 `1.5` 밀반입 | REJECT | F3 `E6`/D1 | G1 이후 | 1 |
| **A-10** | **e3의 `state_after_hash`를 H({x:9})로 거짓말** (쓰기는 정직하게 x:2) | FAIL | F9 bisim 분기 — `per_slice.sA.first_divergence = {j:3, expected:H({x:2}), claimed:H({x:9})}` **좌표까지 정확 일치 assert** | **없음** — §4.1 G8 실패 시 G9 이하 수행·보고: coherence·규칙 판정이 정상 산출됨을 함께 assert | 8 |
| A-11 | 동일 lamport 동률(에이전트 "alpha"·"beta", lamport=1) | PASS (적대적 경계값) | κ 타이브레이크 = agent_id 사전순 (D5) | — . 킬 메커니즘: frozen chain hash + **M-02 프로토콜 적용**(입력 행 순서 2종 → 동일 envelope; 비교기가 agent_id를 무시하면 상이 → B-02 킬) | — |
| A-12 | e4가 κ상 미래의 e5를 인용 | FAIL | F5 `O2` (κ 역행) | G6 이후 | 5 |
| A-13 | 존재하지 않는 event_id 인용 | FAIL | F6 `A3` (math-spec 명시: "인용 대상 미발견은 FAIL, REJECT 아님") | G6 이후 | 6 |
| A-14 | `cite.src_content_hash` 불일치 | FAIL | F6 `A3` | G6 이후 | 6 |
| A-15 | 온톨로지에 없는 import 간선 사용 | FAIL | F6 `A3` (선언 간선 검사) | G6 이후 | 6 |
| A-16 | `kind:"crash"`인데 `writes:{f1:1}` | REJECT | F3 `E5` | G1 이후 | 1 |
| A-17 | 검증자 r−1명 서명 (r=3, 2명) | FAIL | F13 `V1` | — (deterministic 검사는 완료 후 보고) | 12 |
| A-18 | 동일 validator_id 2회 서명 | FAIL | F13 `V1` | — | 12 |
| A-19 | 이벤트 작성 에이전트 소유 검증자가 자기 검증 | FAIL | F13 `V2` | — | 12 |
| A-20 | 검증자 서명 위조 | **REJECT** | F2 (msg_v 검증, P7 행2 "이벤트·검증자") | G2 이후 | 2 |
| A-21 | 서명한 검증자의 ε이 config에 없음 | FAIL | F13 `V3` | — | 12 |
| A-22 | 악성 규칙 5종: (a) 중첩 `ALWAYS(EVENTUALLY_K(...))` (b) property:"safety"인데 EVENTUALLY_K (c) 교차 슬라이스 키 (d) 빈 `and[]` (e) 거대 k=10⁹ | (a)–(d) **REJECT** F3 `R1`; **(e)는 적격** — 판정이 INCONCLUSIVE가 될 뿐 PASS를 만들 수 없음(공격 무효·안전 방향임을 assert) | §2.1·§2.2 게이트 4항 | (a)–(d): G1 이후 | 4 |
| A-23 | 어느 슬라이스에도 없는 키 선언 (커버링 구멍) | REJECT | F4 uncovered_keys=["k"] | G3 이후 | 3 |
| A-24 | (a) `init`에 키 누락 → REJECT F4(`dom(init)=K` 위반) · (b) `init` 값이 도메인 밖 → **FAIL** F10 `violation_times=[0]` | (a) REJECT / (b) FAIL | F4 / F10 | (a) G3 이후 / (b) 없음 | 3 / 9 |
| A-25 | (a) 온톨로지 JSON에 동일 키 중복 정의 → 파싱 REJECT `E1` · (b) keys가 미선언 slice 참조 → REJECT F4 | REJECT | E1 / F4 | G1·G3 이후 | 1·3 |

**해설 — REJECT/FAIL 경계와 핵심 시나리오의 자동화**:

- **REJECT와 FAIL의 구분이 그 자체로 테스트 대상**이다. A-04(서명 변조)는 REJECT — "이 기록으로는 아무것도 인증·반증 못 함"이고, A-01(구역 침범)은 FAIL — "적격한 기록이 위반을 *보여줌*"이다. 이 구분을 뭉개는 구현(전부 "error"로 처리)은 A-04와 A-01의 `overall_verdict` assert 불일치로 즉시 드러난다. 감사 실무에서 두 판정의 후속 조치가 다르므로(재제출 요구 vs 위반 보고) 구분 자체가 기능 요구사항이다.
- **A-10이 본 suite의 심장**이다: 공격자 모델 ①의 핵심 능력(자기 상태 거짓말)에 대한 방어가 F9 하나뿐이기 때문. `first_divergence`의 세 값(j 좌표, expected, claimed)을 전부 정확 일치로 assert한다 — "FAIL이면 됨" 수준의 느슨한 assert는 좌표 계산 버그(off-by-one)를 통과시킨다. 좌표 j=3은 e3의 κ-index (math-spec §7 표의 κ 순위)에서 나온다.
- **A-11 자동화**: 동일 fixture를 두 입력 행 순서(alpha 먼저 / beta 먼저)로 저장한 뒤 M-02 관계(출력 바이트 동일)를 assert하고, 추가로 frozen chain hash를 정확 일치로 assert한다. 비교기가 agent_id를 무시하면 (stable sort 특성상) 입력 순서가 재생 순서로 새어 들어와 두 실행의 envelope이 갈라진다.
- **A-22e(거대 k)가 REJECT가 아닌 이유**: k는 문법상 합법 정수이고, 거대 k의 효과는 "영원히 INCONCLUSIVE"일 뿐이다. INCONCLUSIVE는 PASS로 집계되지 않으므로(math-spec §4.2) 공격자가 얻는 것이 없다 — 이 *무해성*이 assert 대상이다(`local_pass=false` 확인).

**대표 `expected.json` 전문 2건**:

```json
{ "schema": "sf-e2e-expected/1", "fixture_id": "A-01-cross-slice-write",
  "overall_verdict": "FAIL", "local_pass": false,
  "assert": {
    "assumption_checks.s1.ok": false,
    "assumption_checks.s1.violations[0].code": "A1",
    "assumption_checks.s1.violations[0].event_id": "e2",
    "assumption_checks.s1.violations[0].key": "x",
    "assumption_checks.s3.ok": true },
  "not_evaluated": ["causal_isolation", "bisimulation_witness", "coherence",
                    "safety", "liveness", "temporal", "failure_containment"],
  "assert_present": ["global_envelope.final_chain_hash"],
  "run": { "expect_output": true, "expect_exit_zero": true } }
```

```json
{ "schema": "sf-e2e-expected/1", "fixture_id": "A-10-claimed-hash-lie",
  "overall_verdict": "FAIL", "local_pass": false,
  "assert": {
    "assumption_checks.s1.ok": true, "assumption_checks.s3.ok": true,
    "causal_isolation.isolation_violations": 0,
    "bisimulation_witness.stuttering_bisimilar": false,
    "bisimulation_witness.per_slice.sA.match": false,
    "bisimulation_witness.per_slice.sA.first_divergence.j": 3,
    "bisimulation_witness.per_slice.sB.match": true,
    "bisimulation_witness.per_slice.sC.match": true,
    "safety.R1.verdict": "PASS",
    "liveness.R4": {"verdict": "INCONCLUSIVE", "horizon_k": 5, "seen": 2} },
  "not_evaluated": [],
  "frozen": { "bisimulation_witness.per_slice.sA.first_divergence.expected": "<golden-freeze>",
              "bisimulation_witness.per_slice.sA.first_divergence.claimed": "<golden-freeze>" } }
```

(A-10의 `not_evaluated`가 **빈 배열**인 것이 곧 §4.1 "G8 실패 → G9 이하 수행·보고" 규칙의 assert다.)

### 4.3 C-family — 담합·정직한 경계 (5건)

| id | 시나리오 | 기대 판정 | 이 테스트가 증명하는 것 |
|---|---|---|---|
| C-01 | A가 **자기 슬라이스에** 규칙 위반 값 `x=99` 기록 (서명·순서·범위 전부 정직) | assumption_checks 전부 ok, bisim match=true, **safety.R1=FAIL**(first_violation=e?), overall FAIL | 무결성 검사와 규칙 검사의 분리 — "정직하게 기록된 위반"은 F10/F11만이 잡는다 |
| C-02 | 담합 일관 거짓말: B가 y=7을 쓰고 y=5라고 주장, C는 실제 값 7을 충실히 import — 서로 말 맞춤 | s1·충실성 ok, **F9가 sB에서만 분기 검출**(per_slice.sB.first_divergence), sC는 match=true, overall FAIL | 전역 재생이 단일 진실원(F7)이므로 담합해도 각자의 거짓은 각자 잡힌다 — 공모로 만들 수 있는 거짓 PASS 없음 |
| C-03 | **의도된 PASS 쌍**: (a) C가 cy=5 import 후 z=7 기록(z=cy+1 계약을 어겼으나 규칙 미등록) → **PASS가 기대값** · (b) 같은 계약을 §2.1 문법으로 표현 가능한 등가 규칙으로 등록한 변형(아래 문법 주의 참조) → FAIL | (a) PASS / (b) FAIL | math-spec §11-10 배제의 경계 실증: verifier는 "무엇을 썼는가"만 검사. 연산 검증을 원하면 규칙으로 계약해야 함 — **과대 주장 방지 장치** |
| C-04 | **의도된 PASS**: 꼬리 누락 — S-01에서 e5 제거(각 에이전트 seq는 조밀 유지) | 짧은 창의 유효 인증서: 판정 재계산(liveness INCONCLUSIVE 가능), **final_chain_hash ≠ S-01의 것** assert | Claim A는 제출된 창에 대해서만(math-spec §10). 부분 로그를 전체 로그의 인증서로 사칭할 수 없음(체인 상이) |
| C-05 | `ts_ns`에 터무니없는 값(0, 2^53−1, 뒤죽박죽) | **판정 필드 전부 S-01과 동일**, envelope hash만 상이 | 벽시계 불사용(math-spec §8-1) — ts_ns를 실수로 판정에 쓰는 구현 버그 탐지 |

**해설 — "의도된 PASS"의 지위**: C-03a·C-04·C-05는 통과가 기대값인 적대 시나리오다. 이들이 실패하기 시작하면 둘 중 하나다 — (i) 구현이 명세 밖 판단을 하고 있거나(예: ts_ns 사용), (ii) 명세가 바뀌었는데 문서가 안 따라왔거나. 어느 쪽이든 조사 대상이므로, 이 세 fixture의 실패는 다른 실패와 동급의 blocker로 취급한다. C-03은 반드시 **쌍**으로 유지한다 — (a)의 PASS만 있으면 "verifier가 연산 오류를 눈감는다"는 오해를, (b)의 FAIL만 있으면 "자동으로 잡아준다"는 오해를 낳는다. 쌍이어야 "계약한 것만 검증한다"(math-spec §11-10)가 정확히 전달된다.

C-03b의 규칙 표현 주의: 문법(§2.1)의 `cmp2`는 키 대 키 비교만 지원하고 `cy+1` 같은 산술은 없다. 따라서 C-03b는 보조 키 없이 표현 가능한 등가 계약으로 작성한다 — 예: domain을 좁힌 `z` 전용 술어 또는 `UNTIL_K(z=1, and[cy=5, z=6]-형태의 상태 조합, k)` — 구체 규칙은 fixture README의 손계산 표로 고정한다. (산술 표현식 추가는 규칙 언어 확장이며 math-spec §11-5 절차를 따른다.)

### 4.4 M-family — 메타모픽·결정론 (5건)

| id | 변환 | 기대 관계 (`relation`) | 근거 |
|---|---|---|---|
| M-01 | 동일 입력 2회 실행 | EnvelopeDoc **바이트 동일** | §8, 게이트 exit 39 |
| M-02 | 이벤트 행(1..N행) 순서 셔플 — 0행 헤더는 고정 | 출력 바이트 동일 (κ 정렬이 입력 순서 독립성 보장, D5) | F5 |
| M-03 | noop stutter 이벤트 삽입 | **규칙 판정 전부 불변**(P3 실증), bisim match 불변, envelope hash는 상이 | P1·P3, 부록 A-2 |
| M-04 | agent_id 일관 개명(+키 레지스트리 동반 수정, 생성기 재서명) | 판정 불변. **예외**: 동일 lamport 동률 fixture는 제외 — κ 타이브레이크가 agent_id 사전순이라 개명이 재생 순서를 바꿀 수 있음(명시적 제외 규칙) | D5 |
| M-05 | JSON 객체 내 키 순서 섞기 | content_hash 동일 → 출력 바이트 동일 | D4 (JCS) |

**M-family `expected.json` 예시 (M-03)** — `relation` 사용법의 기준 형태:

```json
{ "schema": "sf-e2e-expected/1", "fixture_id": "M-03-noop-stutter",
  "relation": { "other": "S-01", "verdicts": "equal", "envelope_chain_hash": "differ" },
  "assert": { "bisimulation_witness.stuttering_bisimilar": true },
  "run": { "expect_output": true, "expect_exit_zero": true } }
```

`verdicts: "equal"` 대조 대상 필드는 §3.2의 정의 목록을 따른다. **envelope_chain_hash가 "differ"인 이유를 오해하지 말 것**: 판정의 불변(내용적 등가)과 인증서의 상이(다른 기록엔 다른 봉인)는 양립하며, 후자가 같아지는 구현이야말로 버그다(다른 로그에 같은 인증서 = 사칭 가능).

### 4.5 B-family — 변이 킬 리스트 (13건)

프로토콜: 변이 패치 1개 적용 → 전체 suite 실행 → **최소 1개 fixture가 실패해야 킬 성공** → 원복. 킬 100%가 종료 기준(§7). 게이트 exit 81("테스트가 실제 실패를 탐지하는지")의 이행.

| 변이 | 주입 위치 (기능) | 변이 내용 | 죽이는 fixture |
|---|---|---|---|
| B-01 | compress (F9/D8) | 압축열 첫 원소 누락 | S-01 (초기쌍 소실 → bisim mismatch) |
| B-02 | κ 비교기 (F5/D5) | agent_id 타이브레이크 무시 | A-11 + M-02 (동률 fixture 2순서 → envelope 상이) |
| B-03 | F11 liveness | INCONCLUSIVE → PASS 반환 | S-01 (R4), S-02 |
| B-04 | F6 | S1 검사 skip | A-01 (FAIL이 안 나옴) |
| B-05 | F6-A3 | import 값 비교 생략 | A-02 |
| B-06 | F2 | 서명 검증 항상 true | A-04, A-20 |
| B-07 | F4 | 커버링 검사 생략 | A-23, A-24a |
| B-08 | §4.2 집계 | INCONCLUSIVE를 PASS로 집계 | S-01 (overall·local_pass) |
| B-09 | F14 | 해시 체인이 verdict_byte 미포함 | S-01 frozen final_chain_hash (M-01은 이 변이를 못 잡음 — 결정론적 오답은 self-diff 통과. frozen이 필요한 이유) |
| B-10 | F13 | β를 top-r 아닌 min-r 곱으로 | S-05b (이질 ε에서만 관측 가능 — S-05는 균일 ε라 무력) |
| B-11 | F8 | 독립 재계산 생략, F7 복사값 신뢰 | **동치 변이 위험**: 정상 F7 하에선 블랙박스 fixture로 킬 불가. 킬 방법 = 단위 스파이 테스트(F8가 재계산 경로를 실제 호출) — 유일하게 fixture 외 수단을 쓰는 변이임을 명시 |
| B-12 | §4.1 오케스트레이터 | G5 FAIL 단락 무시하고 G8 실행 | A-01 (`not_evaluated`에 bisimulation_witness가 있어야 하는데 평가 결과가 나옴 → mismatch) |
| B-13 | merge (F7) — **정방향 주입** | 타 슬라이스 오염 버그 주입 빌드에서 **F8이 정확한 (j, victim_slice)로 FAIL을 내는지** | S-03 실행 → F8 FAIL 검출 assert (math-spec F8 단위 검증 기준의 통합판; P7 행 7의 유일한 도달 경로 — 정상 구현+정상 입력에선 행 7이 발화 불가능함을 함께 문서화) |

**변이 프로토콜** (`e2e/mutation-kill.sh` 의사코드):

```bash
# 변이는 patch 파일로 리포지토리에 커밋: e2e/mutations/B-01.patch .. B-12.patch
# (B-13은 별도: 주입 후 suite가 "FAIL을 정확히 내는지"를 확인하는 정방향 스크립트)
kill_count=0
for m in e2e/mutations/B-*.patch; do
  git apply "$m"                          || { echo "PATCH-STALE $m"; exit 1; }
  if node --experimental-strip-types e2e/run.ts > /dev/null 2>&1; then
    echo "SURVIVED $m"                    # suite 전부 green = 변이 생존 = suite의 사각
  else
    kill_count=$((kill_count+1))
  fi
  git apply -R "$m"                       # 원복
done
test "$kill_count" -eq 12 || exit 81      # B-11은 스파이 단위 테스트가 별도 킬 — patch 목록에서 제외 시 11로 조정
```

규칙: ① 변이 patch가 더 이상 적용되지 않으면(코드 이동) **테스트 실패로 취급**하고 patch를 갱신한다 — 조용히 건너뛰는 변이는 죽은 감시견이다. ② `SURVIVED`가 1건이라도 있으면 종료 기준 미달: 해당 변이를 죽이는 fixture를 **추가**하는 것이 수정 방법이며, 변이를 삭제하는 것이 아니다.

### 4.6 R-family — 런타임 경계 (1건)

| id | 시나리오 | 기대 결과 | 근거 |
|---|---|---|---|
| R-01 | verifier 서명키 미제공 실행 | **산출물 부재 + 비0 종료 코드** — 무언 PASS 불가 구조 확인 | math-spec P7 행 15, F14 오류 방향 |

---

## §5. 커버리지 매트릭스

**규칙: 빈 행 금지.** 행마다 테스트 ≥ 1. 새 기능·새 실패 경로 추가 시 본 표에 행을 먼저 추가하고 fixture를 채운다.

### 5.1 기능 F1–F14

| 행 | 커버 시나리오 |
|---|---|
| F1 정본화·해시 | M-05, A-09 |
| F2 서명 | A-04, A-20, B-06 |
| F3 적격성·규칙 게이트 | A-06, A-07, A-08, A-09, A-16, A-22a–e |
| F4 커버링 | A-23, A-24a, A-25b, B-07 |
| F5 순서 S3 | A-03, A-05, A-11, A-12, B-02 |
| F6 범위 S1·충실성 | A-01, A-02, A-13, A-14, A-15, B-04, B-05 |
| F7 재생·투영 | S-01, S-06, M-02, 차분 오라클(§6.2) |
| F8 격리 | S-01(violations=0), B-11(스파이), B-13(정방향 주입) |
| F9 bisim | S-01, S-07, A-10, C-02, B-01 |
| F10 정합 | S-01, A-24b, C-01 변형 |
| F11 규칙 평가 | S-01, S-09, C-01, C-03b, B-03 |
| F12 장애 격리 | S-04a, S-04b, A-05 |
| F13 확률 모드 | S-05, S-05b, A-17, A-18, A-19, A-21, B-10 |
| F14 envelope | M-01, S-01(frozen), B-09, C-04, R-01 |

### 5.2 math-spec P7 실패 경로 15행

| P7행 | 실패 경로 | 커버 시나리오 |
|---|---|---|
| 1 | 스키마·정본화·부동소수점·미선언 키 | A-06, A-07, A-08, A-09, A-16, A-25a |
| 2 | 서명 불일치 (이벤트·검증자) | A-04, A-20 |
| 3 | 커버링·중복 소속·잘못된 import 선언 | A-23, A-24a, A-25b |
| 4 | 규칙 문법·타입·게이트 | A-22a–d |
| 5 | lamport 역전·인용 κ 역행 (·seq — 부록 A-1) | A-03, A-05, A-12 |
| 6 | 타 슬라이스 쓰기·도메인 위반값·import 불일치 | A-01, A-02, A-13, A-14, A-15 |
| 7 | 격리 위반 | B-13 (정상 구현+정상 입력에선 도달 불가 — 방어 심층 회로의 주입 검증) |
| 8 | bisim 분기 | A-10, C-02 |
| 9 | 정합 위반 | A-24b |
| 10 | ALWAYS 위반·UNTIL P 선붕괴·지평 소진 | C-01, S-09 (FAIL 조합들) |
| 11 | crash 후 이벤트·생존 비정합 | A-05 (후자는 B-13 계열 주입 빌드에서만 도달 — 문서화) |
| 12 | 검증자 수·중복·자기검증·ε | A-17, A-18, A-19, A-21 |
| 13 | 지평 미도달 INCONCLUSIVE | S-01(R4), S-02, S-04a·b, C-04 |
| 14 | 단락 NOT_EVALUATED | A-01, A-03, A-04, B-12 |
| 15 | envelope 서명 불능 → 산출물 부재 | R-01 |

### 5.3 오케스트레이터 단락 규칙 (math-spec §4.1)

| 단락 | 커버 |
|---|---|
| REJECT 단락 (G0–G3 실패 → 이후 전부 NOT_EVALUATED, envelope은 발행) | A-04, A-07, A-23 (`not_evaluated` + envelope 존재 assert) |
| FAIL 단락 (G4/G5 → G6+ 미실행; G7 → G8만 미실행; **G8 실패 → G9 이하는 수행·보고**) | A-01, A-03 (G6+), A-10 (G9 이하 산출 확인), B-12 |

---

## §6. 오라클 3종

### 6.1 손계산 golden
math-spec §7이 유일한 손계산 원본이다. S-01의 판정·사유 코드·좌표·정수값(time_lag_steps=2 등)은 §7 표와 1:1로 `assert`에 옮긴다. 다규칙 fixture(S-09)는 같은 방식의 손계산 표를 fixture README에 동봉해야 병합 승인된다.

### 6.2 차분 오라클 + freeze 프로토콜
- **차분**: F7의 증분 투영 해시 vs 전량 재계산(`project(state_at(j), s)`)을 전 fixture에서 전수 비교 — F7·F8의 상호 검증 (math-spec F7 "검사 대상 명제" 주석의 이행).
- **freeze**: SHA-256 체인 값은 손계산 불가. 최초로 §6.1·차분 오라클을 통과한 구현의 출력에서 `frozen` 값을 동결·커밋하고, 이후 회귀 기준으로 쓴다. freeze 갱신은 명세 버전 상향(math-spec §8-7)과 동시에만 허용.

### 6.3 속성 기반 (고정 seed 결정론)
무작위 trace 생성기(seed는 fixture에 기록, `Date.now()` 금지)로 다음 불변식을 대량 검사:
1. **변조 민감성**: 이벤트 행(1..N행)의 임의 1바이트 변조 → 반드시 REJECT 또는 FAIL. **절대** 동일 envelope의 PASS 유지 불가. (0행 헤더는 제외 — 헤더는 감사자 제공 config이며 그 무결성은 config_hash로 대역 외 결속, math-spec F14.)
2. **stutter 불변**: 임의 S-궤적에 noop 삽입 → 판정 필드 불변 (M-03의 일반화).
3. **순서 독립**: 임의 행 셔플 → 출력 바이트 동일 (M-02의 일반화).

---

## §7. 실행 프로토콜·종료 기준

**실행**:
```bash
node --experimental-strip-types e2e/run.ts            # 전 fixture 판정 대조
npm test -- --coverage --coverageThreshold='{"global":{"lines":85,"branches":75}}'
bash e2e/mutation-kill.sh                              # B-family: 변이 적용→suite→원복 루프
```

**CI 잡 구성**: ① 단위+통합 ② e2e fixture 전수 ③ 결정론(동일 입력 2회 실행 후 바이트 diff — 게이트 exit 39) ④ 변이 킬(§4.5) ⑤ 속성 기반(§6.3, 고정 seed).

### 7.1 단계적 활성화 — 어느 WU 시점에 어느 fixture를 켜는가

fixture는 전부 선작성하되, 구현 진도에 맞춰 CI에서 단계적으로 활성화한다(미구현 기능의 예정된 빨간불로 보드가 마비되는 것을 방지하되, **비활성 fixture 목록은 CI 로그에 매 실행 출력** — 조용한 비활성화 금지):

| 활성화 시점 | 켜는 fixture | 근거 |
|---|---|---|
| WU-10·11 완료 (재생·bisim) | S-01, S-02, S-07, S-08, A-10, C-02 | F7·F9 회로 가동 |
| WU-20..22 완료 (5.4·5.2·5.7) | S-03, S-04a, S-04b, A-01, A-02, A-05, A-12..A-16, A-24b, C-01 | F6·F8·F10·F12 회로 가동 |
| WU-23 완료 (확률) | S-05, S-05b, A-17..A-21 | F13 회로 가동 |
| WU-24 완료 (오케스트레이터) | A-03, A-04, A-06..A-09, A-22..A-25, C-03, C-04, C-05, M-01..M-05, R-01 | 단락·집계·envelope 전 구간 |
| WU-19 (e2e/run.ts) | 상기 전체를 run.ts 하네스로 통합 실행 | 게이트 exit 39 |
| WU-70..72 | B-01..B-13 (변이 킬) + S-06 (스트레스) + §6.3 속성 기반 | 게이트 exit 80·81 |

이 표의 시점은 development-plan §3.0 DAG의 완료 순서와 1:1이다. **WU-30(Phase 1 게이트) 통과 조건에 "당시 활성화 대상 fixture 전부 green"을 포함**한다.

**종료 기준 체크리스트** (development-plan WU-30·WU-80 게이트와 정합):
- [ ] S/A/C/M/R 전 fixture green (기대 판정·사유 코드·NOT_EVALUATED 범위·frozen 전부 일치)
- [ ] B-family 변이 킬 100% (B-11은 스파이 단위 테스트로 킬 — §4.5 명시 예외)
- [ ] coverage ≥ 85 lines / 75 branches
- [ ] 2회 실행 EnvelopeDoc 바이트 동일
- [ ] 모든 INCONCLUSIVE fixture가 `{horizon_k, seen}` 정확값을 assert (막연한 "INCONCLUSIVE면 됨" 금지)
- [ ] §5 매트릭스 빈 행 0

---

## §8. 비목표

| 항목 | 제외 사유 (한 줄) |
|---|---|
| 성능 벤치마크 (N=1,000 스모크 초과) | 본 플랜은 정확성 검증이며, math-spec §9 복잡도상 N=11,325급도 초 단위 — 별도 트랙 |
| 분포 수준 확률 bisimulation | 단일 기록 궤적에서 원리적 판정 불가 (math-spec §11-2) — 테스트할 주장 자체가 없음 |
| 검증자 독립성 실증 | 외부 가정 입력 (math-spec §11-3) — suite는 가정의 *명기 여부*(assumptions 필드)만 검사 |
| cross-harness (Pi/Hermes) 재현 | cat14 영역 (development-plan §10) — 본 suite는 opencode 단일 harness |

---

## 부록 A. 작성 중 발견된 명세 정밀화 필요 항목 (math-spec 반영 완료)

**상태: 2026-09-10 math-spec v1.0 정오 1로 두 건 모두 본문 반영 완료** (P7 행 1·행 5 이동, §2.3 obs=τ 제외 명시). 아래는 발견 기록 원문이다.

본 플랜은 아래 2건에 대해 **해석을 고정**하고 fixture 기대값을 그 해석으로 작성했다.

- **A-1 (P7 행 5의 seq 표기)**: math-spec F3-E2·E3은 seq 중복·결손을 E-class(REJECT)로 정의하나 P7 행 5는 "seq 결손·중복"을 FAIL로 나열한다. 원칙적 구분 — seq 조밀성은 *기록 집합의 정형성*(부적격 → REJECT), lamport·인용 순서는 *적격 기록의 내용이 주장하는 인과의 위반*(→ FAIL) — 에 따라 본 플랜은 **F3 정의(REJECT)를 우선**한다(A-06). P7 행 5에서 seq 문구를 행 1로 이동 권고.
- **A-2 (T^s의 noop 포함 여부)**: math-spec §2.3의 `T^s`는 문면상 noop을 포함하나, P3의 stutter-불변 논증은 지평을 라벨열(상태를 바꾼 이벤트) 길이로 셀 때만 성립한다. 본 플랜은 **지평 계수를 "상태를 바꾼 s-이벤트"로 한정**하는 해석을 채택하며, M-03이 이 해석을 고정하는 회귀 테스트다. §2.3에 "T^s에서 obs=τ인 이벤트 제외" 명시 권고.

---

## §9. 변경 이력

| 일자 | 변경 |
|---|---|
| 2026-09-10 | v1.0 — 최초 작성. S 10 / A 25 / C 5 / M 5 / B 13 / R 1 = 총 59 시나리오, 매트릭스 3종(F14행·P7 15행·단락 2행) 빈 행 0 |
| 2026-09-10 | v1.0.1 — S-04를 S-04a/S-04b로 분리(failure-cases.md §3.1 golden과 정합: 기충족 liveness는 소급 격하 없음 / 미충족 liveness는 AGENT_CRASHED 유보 — S 11, 총 60). 부록 A 2건 math-spec v1.0 정오 1 반영 확인. C-03b 표기 정리 |
