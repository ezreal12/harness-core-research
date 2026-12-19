# Failure Cases — 장애 시 보장이 어떻게 변하는가

> **지위**: scope.md §3.2 ① (probabilistic mode + failure case 명세)와 §3.3 ② (failure case에서 보장 약화의 정량 측정) 이행 문서 (document-plan.md N6, development-plan.md §6.1 게이트 exit 35·40 대상).
> 장애(agent crash / message loss / partial partition)를 **모델 내부의 개체로 정확히 표현**하고, 각 장애에서 어떤 판정이 어떻게 변하는지, 그 변화를 어떤 수치로 측정하는지 확정한다.
> 모든 수식·판정 의미론은 `docs/math-spec.md` v1.0 참조(재정의 금지). 가정 체계는 `projection-semantics.md` §1–§2 참조.
> 검증 대상 주장은 **Claim A**(기록된 실행 1건의 사후 인증)다. 본 문서의 어떤 문장도 장애 하의 무조건 안전을 약속하지 않는다 — 장애 시 무엇이 유지되고 무엇이 유보되는지를 판정 어휘(PASS / FAIL / INCONCLUSIVE / NOT_EVALUATED / REJECT, math-spec §4.2 의미)로만 서술한다.

---

## §1. 장애 모델 3종의 모델 내 표현

장애는 모델 밖의 사건이 아니라 **기록 안에서 식별 가능한 패턴**으로 정의된다. 그래야 검사가 총함수가 된다.

### 1.1 ① agent crash — 명시적 장애 선언

- **표현**: `kind: "crash"` 이벤트 (math-spec D3, `writes = {}` 강제 — F3-E5). crash 이벤트 자체는 서명된 정당한 기록이며 **그 자체는 위반이 아니다**.
- **이후 규율**: crash 위치 κ-index `c` 이후 해당 에이전트의 이벤트는 금지 — F5-O3이 `POSTHUMOUS_EVENT`로 검출하여 FAIL.
- **격리 검증**: `Proposition 5.4` (Localized Failure Containment, `∀ b ∈ A∖{a}: O ⊢ S_b(t), ∀ t ≥ t_f`)의 조작화인 F12가 판정한다:
  - C1 `posthumous_free` — 사후 이벤트 부재,
  - C2 `survivors_coherent` — `j ≥ c` 전 구간에서 생존 슬라이스들의 도메인 정합 유지,
  - C3 `stale_imports` — 죽은 생산자의 **사망 전 값**을 인용하는 crash 이후 import의 개수(허용되는 패턴 — 충실성은 F6-A3이 이미 보장. 정보 항목).
- **의미**: crash의 폭발 반경이 자기 슬라이스에 갇혔는가를 외연적으로 재확인한다. S1이 지켜졌다면 이론상 자동 성립하지만, F12는 merge 구현 결함까지 잡는 독립 방벽이다.

### 1.2 ② message loss — import 이벤트의 부재

- **표현**: 본 모델에는 "메시지"라는 개체가 없다. 슬라이스 간 데이터 흐름은 오직 **선언된 import 이벤트**로 실체화된다(math-spec D2·D3). 따라서 메시지 유실 = *있어야 했을 import 이벤트가 기록에 없음*.
- **성격**: 부재는 무결성 위반이 **아니다** — 존재하는 기록만 보면 모든 검사가 통과할 수 있다. 유실을 "잡는" 유일한 정직한 경로는 소비자 측 기대의 미충족이다.
- **표면화**: 소비자 슬라이스의 liveness 규칙(math-spec §2.4 `EVENTUALLY_K` — "수입값이 지평 k 안에 기대치 도달")이 **INCONCLUSIVE**(지평 미도달) 또는 **FAIL**(지평 소진)로 나타난다. 절대 PASS로 침묵하지 않는다.
- **정량 관찰**: `bisimulation_witness.time_lag_steps`(F9 — 도착한 import의 최대 지연)와 F12의 `stale_import_count`.

### 1.3 ③ partial partition — 구간 한정 import 부재

- **표현**: 특정 κ 구간 `[j₁, j₂]` 동안 특정 선언 간선(from→to)의 import가 기록에 없음 — ②의 시간 제한판.
- **파티션 해소 후**: 늦게 도착한 import는 F5-O2(인용 인과: `κ(원본) < κ(import)`, lamport 증가)만 만족하면 유효하다. 지연 자체는 stuttering이 흡수한다(projection-semantics.md §4).
- **표면화·정량**: 구간과 겹치는 liveness 규칙의 INCONCLUSIVE 증가 + `time_lag_steps` 증가. 파티션의 "폭"은 별도 필드 없이 이 두 수치와 규칙 판정의 조합으로 읽는다.

---

## §2. 각 장애에서 보장이 어떻게 변하는가

**핵심 주장**: 장애는 **safety 판정을 오염시키지 않고, liveness 판정을 유보로 격하시킨다.** 어떤 장애 경로도 판정을 PASS 방향으로 밀지 않는다 (math-spec P7 fail-safe 전수표와 정합).

| 장애 | safety (ALWAYS, F11) | liveness / temporal (F11) | bisimulation (F9, Theorem 5.13) | 정합 (F10, Theorem 5.2) |
|---|---|---|---|---|
| ① clean crash (사후 이벤트 없음) | **유지** — 기록 창 전체에서 평가되며 P5 lift도 그대로. crash는 상태를 바꾸지 않음(`writes={}`) | crash 슬라이스 범위 규칙 → **INCONCLUSIVE** + `note: "AGENT_CRASHED"`. 죽은 생산자에 의존하는 생존 소비자의 규칙도 INCONCLUSIVE 가능 | **유지** — 기록된 이벤트들에 대한 압축 동일성은 crash와 무관 | **유지** — 전 시점 검사 그대로. F12-C2가 `t ≥ t_f` 구간을 독립 재확인 |
| ① dirty crash (사후 이벤트 존재) | 평가 안 됨 | 평가 안 됨 | 평가 안 됨 | 평가 안 됨 — F5-O3 `POSTHUMOUS_EVENT` → **FAIL**, G6 이후 NOT_EVALUATED |
| ② message loss | **유지** | 소비자 규칙 **INCONCLUSIVE** (지평 미도달) 또는 **FAIL** (지평 소진 — 확정 위반) | **유지** — 기록된 것끼리는 일치 | **유지** |
| ③ partial partition | **유지** | 구간 관련 규칙 INCONCLUSIVE 비율 상승 | **유지**, `time_lag_steps` 상승 | **유지** |

**정직한 한계 1 — 침묵 crash**: crash 이벤트 없이 그냥 멈춘 에이전트(미신고 사망)는 **꼬리 절단(tail truncation)과 구별 불가능**하다. F12는 `failed_agent: null`을 보고하고, 손실은 liveness INCONCLUSIVE로만 표면화된다. 이것은 결함이 아니라 유한 기록의 원리적 한계(math-spec §11-1)이며, e2e 시나리오 C-04가 이 경계 행동을 *의도된 결과*로 고정한다.

**정직한 한계 2 — 유실의 원인 판별 불가**: INCONCLUSIVE는 "유실됐다"가 아니라 "기록 창 안에서 확인 못 했다"다. 네트워크 유실인지, 지연인지, 생산자 침묵인지는 인증서가 구별하지 않는다 — 구별하려면 더 긴 창의 후속 trace로 재검증한다.

---

## §3. `safety_weakening` — 보장 약화의 정량 지표

**명칭과 정직성**: scope.md §3.3 ②는 "failure case (agent crash 1개)에서 safety 보장이 어떻게 약화되는지 정량 측정"을 완료 기준으로 요구한다. 명칭 `safety_weakening`은 이 verbatim을 따른다. 단, §2 표가 보이듯 **순수 safety 불변식은 장애 시에도 약화되지 않는다** — 실제로 약화되는 것은 **보장의 범위**(판정 가능한 규칙의 비율, 판정이 커버하는 키의 비율)다. 본 지표는 그 범위 손실을 측정한다.

**정의** (4성분 벡터):

```typescript
safety_weakening: {
  liveness_degraded_rules: number,  // crash 슬라이스를 범위로 하는 규칙 중 INCONCLUSIVE로 끝난 수
                                    //   = F12 출력 liveness_degraded_rules 배열의 길이
  stale_import_count: number,       // 죽은 생산자의 사망 전 값을 인용하는 crash 이후 import 수 (F12-C3)
  inconclusive_ratio: string,       // INCONCLUSIVE 판정 규칙 수 / 전체 규칙 수 — 십진 문자열
  coverage_loss: string             // |K_{S_f}| / |K| — crash 슬라이스 키가 전체 키에서 차지하는 비율 — 십진 문자열
}
```

- **산출 위치**: `failure_containment`(F12) 확장 출력 + 규칙 판정 집계(F11). crash가 없는 trace에서는 `{0, 0, "0", "0"}`에 message-loss 기인 INCONCLUSIVE만 `inconclusive_ratio`에 반영된다.
- **수치 규범**: 두 비율은 math-spec §8-4(정확 유리수 연산, 올림, 십진 문자열)를 따른다 — 보장 손실을 실제보다 작게 보고하는 방향의 반올림은 금지.
- **해석 규칙**: `failure_containment.holds = true`이고 4성분이 작을수록 "장애가 국소화되었고 보장 손실이 작다". `holds = false`면 격리 실패 **FAIL**이며 수치 해석 이전의 문제다. 이 지표는 순위·등급을 매기지 않는다 — 임계값 판단은 규칙 작성자·감사자의 몫이다.

### §3.1 워크드 예제 — clean crash의 golden 값 (e2e S-04a의 기대값 원본; S-04b는 여기에 R5 추가)

math-spec §7 예제(에이전트 A·B·C, e1–e5, 규칙 R1–R4)에 **e6 = B의 crash** (B#2, lamport 2, `kind:"crash"`, `writes:{}`)를 추가한다. κ 재정렬 결과: `e1(1,A,1) → e2(1,B,1) → e3(2,A,2) → e6(2,B,2) → e4(2,C,1) → e5(3,C,2)` — crash 위치 c = κ-index 4.

손계산 판정 (전 수치가 S-04 fixture의 golden 값이다):

| 항목 | 값 | 근거 |
|---|---|---|
| F5-O3 | 통과 | e6 이후 B의 이벤트 없음 |
| F12 C1 `posthumous_free` | true | 위와 동일 |
| F12 C2 `survivors_coherent` | true | j ≥ 4에서 sA·sC 도메인 정합 유지 |
| F12 C3 `stale_import_count` | **1** | e4(κ-5)가 죽은 B의 사망 전 이벤트 e2를 인용 — 허용 패턴 |
| `failure_containment.holds` | **true** | C1 ∧ C2 |
| `liveness_degraded_rules` | **[] (0건)** | sB 범위 규칙은 R2뿐인데 R2는 crash 이전에 이미 PASS(witness e2) — crash가 기충족 liveness를 소급 격하하지 않음을 보이는 사례 |
| R1·R2·R3 | PASS | 기본 예제와 동일 (crash는 상태 불변) |
| R4 | INCONCLUSIVE {k:5, seen:2} | 기본 예제와 동일. sC는 crash 슬라이스가 아니므로 degraded 목록에 불포함 |
| `safety_weakening` | `{ liveness_degraded_rules: 0, stale_import_count: 1, inconclusive_ratio: "0.25", coverage_loss: "0.25" }` | ratio = 1/4 (R4만 INCONCLUSIVE), loss = \|{y}\| / \|{x,y,cy,z}\| = 1/4 |
| `overall_verdict` | **INCONCLUSIVE** | FAIL 없음 + INCONCLUSIVE 1건 (math-spec §4.2 격자) |

이 예제가 보이는 것: crash가 있어도 safety·bisim·정합은 전부 유지되고(§2 표의 1행), 보장 손실은 `safety_weakening` 4성분으로 정확히 계량되며, 판정은 PASS가 아니라 INCONCLUSIVE로 정직하게 남는다.

---

## §4. probabilistic 모드의 장애

- **`Theorem 5.21` (Probabilistic Slice-Global Bisimulation)의 조작적 내용**: 기록된 선형 궤적에서 확률 coupling은 항등으로 퇴화한다(math-spec F13). 따라서 `probabilistic_bisimilar := (F9 결정론 결과) ∧ (전 이벤트가 V1–V3 충족)`이며, 분포 수준의 확률 bisimulation 판정은 하지 않는다(math-spec §11-2 배제).
- **검증자 장애**: 이벤트의 유효 검증 서명이 r개 미만(V1), 검증자 id 중복(V1), 자기 검증(V2), ε 미등록(V3) — 하나라도 위반이면 **FAIL**. deterministic 결과로 강등 발행하지 않는다(모드는 header 선언대로만 — F13 오류 방향).
- **`Theorem 5.25` bound가 장애 시에도 유효한 조건**: 이벤트별 탈출 상계 `β(e) ≤ (ε_max)^r`과 trace 상계 `trace_bound = min(1, Σβ(e))`가 상계 자격을 유지하려면 —
  1. 전 이벤트가 V1–V3을 통과했을 것 (**검사됨** — 위반 시 FAIL),
  2. 각 검증자의 실제 실패율이 config의 ε 이하일 것 (**외부 가정** — 서명된 config의 책임),
  3. 검증자 실패 사건들이 독립일 것 (**외부 가정** — math-spec §11-3, envelope에 `EXTERNAL_UNVERIFIED` 명기).
  1이 깨지면 판정이 FAIL이고, 2·3이 깨지면 수치의 해석 책임이 가정 제공자에게 이전된다 — 어느 경우에도 무효한 bound가 조용히 PASS를 지탱하지 않는다.
- **crash와의 조합**: crash 이벤트도 여느 이벤트와 같은 r중 검증 대상이다(F3-E7 — probabilistic 모드에서 전 이벤트 `validators` 필수). 따라서 "위조 crash 선언"이 검증을 뚫을 확률도 동일한 β(e) 상계를 따른다.

---

## §5. 범위 외 (본 MVP가 다루지 않는 장애 영역)

| 항목 | 사유 | 근거 |
|---|---|---|
| Theorem 5.28 — S2 실패의 확률 모델 | development-plan.md §3.2 주석 verbatim("가정 — failure case는 Theorem 5.28") 준수. S2 실패는 본 문서 §1-②·③의 INCONCLUSIVE 표면화로만 다룬다 | development-plan.md §3.2 |
| Byzantine 검증자 담합 | 독립성은 외부 가정 — 내부 증명 불가. 담합 측정은 12-5-10 별도 프로젝트 영역 | math-spec §11-3, scope.md §2.4 |
| 네트워크 계층 재전송·중복 제거·전달 순서 | 하위 전송 계층 책임. 본 verifier는 제출된 기록의 `(agent_id, seq)` 유일성(F3-E2)과 κ 일관성(F5)만 검사 | math-spec F3·F5 |
| 에이전트 내부 연산 결함 (잘못 계산해서 쓴 값) | 규칙으로 계약된 성질만 검사 — 계약 밖 연산 정당성은 검증 대상 아님 | math-spec §11-10 |
| crash 후 복구(rejoin) 의미론 | v1 모델에 부활 개체 없음 — 복구는 새 trace(새 인증서)로 다룬다 | math-spec D3 (crash는 종결 마커) |

---

## §6. e2e 시나리오 대응 (docs/e2e-adversarial-test-plan.md 매핑)

본 문서의 각 주장에는 그것을 고정하는 e2e 시나리오가 존재해야 한다:

| 본 문서 절 | e2e 시나리오 | 고정하는 내용 |
|---|---|---|
| §1.1 clean crash | **S-04a·S-04b** | `Proposition 5.4` 조작화 F12: `holds=true`, `liveness_degraded_rules` 정확 목록(a: 빈 목록 — 소급 격하 없음 / b: ["R5"] — AGENT_CRASHED 유보), §3 `safety_weakening` 4성분 golden 값 |
| §1.1 사후 이벤트 | **A-05** | F5-O3 `POSTHUMOUS_EVENT` → FAIL + G6 이후 NOT_EVALUATED |
| §2 침묵 crash 한계 | **C-04** | 꼬리 절단 trace: 판정 PASS/INCONCLUSIVE + envelope 해시 상이 — **의도된 한계**의 회귀 고정 |
| §1.2 message loss | S-계열 변형 (import 1건 제거) | 소비자 liveness INCONCLUSIVE `{horizon_k, seen}` 정확 값 |
| §4 검증자 부족·중복·자기검증 | A-계열 검증자 변조 시나리오 | V1–V3 각각 → FAIL (deterministic 강등 없음) |

---

| 일자 | 변경 |
|---|---|
| 2026-09-10 | v1.0 — 최초 작성 (document-plan.md N6 이행. 게이트 문자열: `Theorem 5.21` · `Proposition 5.4` · `safety_weakening` 포함) |
