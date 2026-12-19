# SF Verifier 수학·로직 명세서 (Mathematical & Logic Specification)

> **버전**: v1.0 (2026-09-10)
> **지위**: 규범(normative) 명세. `docs/development-plan.md` v4의 §2(계약)·§3(정리 verifier)를 **실제 구현 가능한 수준**으로 정밀화한다. 계획서와 이 문서가 충돌하면 이 문서가 우선하며, 충돌 항목은 §12에 기록한다.
> **검증 대상 주장**: **Claim A** — "기록된 단일 실행 1건이, 명시된 가정 아래, 명시된 규칙들을 만족했음"을 기계적으로 재검증 가능한 인증서(certificate)로 발행한다. **Claim B**(시스템의 미래 전체에 대한 영구 보장)는 본 명세의 범위 밖이다(§11).
> **모호성 정책**: 수학적으로 확정할 수 없는 항목은 "적당히" 정의하지 않고 §11(명시적 배제)로 옮겼다. 본문에 남은 모든 정의는 총함수(total function)다 — 모든 입력 경우에 대해 출력이 정의된다.

---

## §0. 이 문서를 읽는 법

### 0.1 전체 그림 (비전공자용 한 단락)

이 시스템은 **"여러 에이전트가 각자 자기 구역(슬라이스)에서 한 일의 기록(이벤트 로그)"을 입력으로 받아**, ① 기록이 위조되지 않았는지(서명), ② 각자가 자기 구역만 건드렸는지(S1·정리 5.7), ③ 순서가 뒤섞이지 않았는지(S3), ④ 각 에이전트가 주장하는 "내가 본 상태"가 전체 기록을 재생(replay)해서 얻은 상태와 정확히 일치하는지(정리 5.13, bisimulation), ⑤ 사용자가 등록한 규칙(안전/생존/시간 규칙)이 지켜졌는지를 검사하고, **결과 전체를 해시 체인으로 묶어 서명한 감사 봉투(envelope)**로 내놓는다. 감사자는 같은 입력으로 다시 돌려 바이트 단위로 같은 결과가 나오는지 확인할 수 있다.

### 0.2 기능 목록과 한 줄 역할

| 기능 | 이름 | 한 줄 역할 | 대응 정리/가정 | 구현 WU |
|---|---|---|---|---|
| F1 | 정본화·해시 | 상태 비교를 "바이트 동일성" 문제로 환원 | — | WU-05 |
| F2 | 이벤트 서명 검증 | 위조된 기록을 입구에서 차단 | — | WU-05 |
| F3 | 입력 적격성·규칙 게이트 | 검증 가능한 규칙만 통과시킴 (◯ 금지) | LTL−X 제한 | WU-02 |
| F4 | 커버링 단언 | 모든 키가 어느 슬라이스엔가 속함을 보장 | Theorem 5.15 | WU-11 |
| F5 | 순서·시계 검사 | 재생 순서가 유일하고 인과에 맞음을 보장 | S3 | WU-24 |
| F6 | 범위 검사 | 각 이벤트가 자기 슬라이스만 썼음을 보장 | S1 | WU-22 |
| F7 | 재생·투영 구성 | 전역 상태열과 슬라이스별 투영열을 재구성 | Definition 3.1/3.2 | WU-10 |
| F8 | 인과 격리 검사 | 남의 이벤트가 내 투영을 못 바꿈을 확인 | Theorem 5.7 | WU-22 |
| F9 | Bisimulation 검사 | 로컬 주장 = 전역 투영 (압축 후 동일) | Theorem 5.13 | WU-11·12 |
| F10 | 정합성 검사 | 모든 시점의 전역 상태가 온톨로지에 유효 | Theorem 5.2 | WU-21 |
| F11 | 규칙 평가 | safety/liveness/temporal 규칙의 3치 판정 | LTL−X 유한 의미론 | WU-24·12 |
| F12 | 장애 격리 검사 | 죽은 에이전트가 남의 구역을 못 오염시킴 | Proposition 5.4 | WU-20 |
| F13 | 확률 모드 | r중 검증 탈출 확률 상계 계산 | Theorem 5.21·5.25 | WU-23 |
| F14 | Envelope 조립·서명 | 전체 결과를 변조 증거 가능한 인증서로 봉인 | — | WU-05·12·13 |

### 0.3 기호표

| 기호 | 의미 |
|---|---|
| `K` | 키(상태 변수) 전체 집합. Zaichyk의 statement domain(`dom(s)`)에 대응 |
| `S` | 슬라이스 집합. 각 슬라이스 `s`는 키 부분집합 `K_s ⊆ K` (Zaichyk의 `O_a`) |
| `σ` | 상태: 키 → 값의 유한 map. `σ_j` = j번째 이벤트 적용 후 전역 상태 |
| `π_s(σ)` | 투영: σ를 `K_s`로 제한한 map (Definition 3.1) |
| `e`, `T` | 이벤트, 이벤트 유한 수열(trace). `N = |T|` |
| `κ(e)` | 이벤트의 전순서 키 `(lamport, agent_id, seq)` |
| `H(x)` | SHA-256 해시 (32바이트) |
| `JCS(x)` | RFC 8785 JSON 정본화 바이트열 |
| `enc(x)` | 길이 접두 인코딩: `len32_be(x) ∥ x` (∥ = 바이트 연접) |
| `compress(u)` | 상태열 u에서 연속 중복을 제거한 열 (stutter 압축) |
| `p_0..p_M` | 규칙 평가점: 초기 투영 상태 + 해당 슬라이스 이벤트 직후 상태들 |
| 판정값 | `PASS / FAIL / INCONCLUSIVE / NOT_EVALUATED`, 입력 부적격은 `REJECT` |

---

## §1. 기본 객체 정의

모든 후속 기능은 아래 정의만 사용한다. 여기 없는 개념은 본 명세에 존재하지 않는다.

### D1. 값(Value)과 상태(State)

```
Value  ::= int  | string | bool          // int는 |n| ≤ 2^53−1 정수만. 부동소수점 금지(E-class)
State  σ : K → Value                     // 유한 map. 모든 선언 키는 항상 값을 가짐(부분 map 아님)
```

- 초기 상태 `σ_0`는 온톨로지(D2)의 `init` 필드로 **모든 키에 대해 명시적으로** 주어진다. "미정의 키" 상태는 존재하지 않는다 — 규칙 평가에서 undefined 분기를 제거하기 위한 규범적 결정이다.

### D2. 온톨로지(Ontology)와 슬라이스

```typescript
interface Ontology {
  version: string;                        // "sf.ontology/1"
  keys: { [k: string]: {
    slice: string;                        // k의 소속 슬라이스 sliceOf(k). 정확히 1개 (슬라이스는 서로소)
    type: "int" | "string" | "bool";
    domain: DomainPred;                   // 값 유효성 술어 (아래)
  }};
  slices: { [s: string]: { owner_agent: string } };   // 에이전트:슬라이스 = 1:1 (v1 규범)
  imports: Array<{ from_key: string; to_key: string }>; // 선언된 수입 간선 집합 D
  init: { [k: string]: Value };           // σ_0. keys의 모든 키 포함 필수
}
```

- **DomainPred** (WU-03 `ontology/minimal.ts`의 7술어를 이 문법으로 표현):
  `{"pred":"int_range","min":int,"max":int}` · `{"pred":"enum","values":[Value,...]}` · `{"pred":"bool"}` · `{"pred":"string_maxlen","n":int}` · `{"pred":"nonneg"}` · `{"pred":"any"}` · `{"pred":"const","value":Value}`
  각각의 의미는 자명한 전건 검사이며 `dom_k(v) ∈ {true,false}`인 총함수다.
- **서로소 규범**: `s ≠ s' ⇒ K_s ∩ K_s' = ∅`. 슬라이스 간 데이터 흐름은 오직 `imports`에 선언된 간선을 따라 **명시적 import 이벤트**(D3)로만 일어난다. (직접 교차 읽기는 v1에서 금지 — §11-6)
- Zaichyk 대응: `K_s` = `O_a.entities`, `π_s` = Definition 3.1의 `π_{O_a}`, 슬라이스 상태 `(K_s, π_s(σ), t)` = Definition 3.2의 Semantic Slice.

### D3. 이벤트(Event)

`development-plan.md` §2.1의 `SfInputs.scoped_event.payload`(v4에서 `unknown`)를 다음으로 확정한다:

```typescript
interface SfEventPayload {                // schema id: "sf-event/1"
  agent_id: string;
  seq: number;                            // 에이전트별 1부터 조밀 증가 (1,2,3,…)
  lamport: number;                        // Lamport 논리 시계 (양의 정수)
  op: {
    kind: "write" | "import" | "crash" | "noop";
    writes: { [k: string]: Value };       // kind=crash|noop이면 반드시 {}
    cite?: { src_event_id: string;        // kind=import일 때 필수, 그 외 금지
             src_key: string;
             src_content_hash: string };  // 인용 대상 이벤트의 content_hash (이중 결속)
  };
  state_after_hash: string;               // hex(H_state(π_{s(e)}(σ) after local apply)) — 에이전트의 주장
  validators?: Array<{ validator_id: string; sig_b64: string }>;  // probabilistic 모드만
}
```

- `scoped_event = { event_id: UUIDv7, slice_id, payload: SfEventPayload, ts_ns }` (v4 §2.1 그대로).
- `ts_ns`(벽시계)는 **어떤 판정에도 사용하지 않는 메타데이터**다. 순서는 오직 κ(D5)로 정한다.
- `content_hash(e) := hex(H(JCS(scoped_event)))`. `event_id`는 참조용 불투명 식별자이며(중복 시 E-class), 내용 결속은 서명(F2)과 `content_hash`가 담당한다.
- 입력 wire format: JSONL. **0행 = TraceHeader**, 1..N행 = `SfInputs` 레코드:

```typescript
interface TraceHeader {
  schema: "sf-trace/1";
  trace_id: string;                       // ULID/UUIDv7 → SfOutputs.bisimulation_trace_id
  mode: "deterministic" | "probabilistic";
  ontology: Ontology;                     // 또는 { ontology_hash } + 별도 파일
  agent_pubkeys: { [agent_id: string]: string };      // Ed25519 공개키 (base64)
  validator_config?: {                    // probabilistic 모드 필수
    r: number;                            // 요구 독립 검증자 수 (r ≥ 1)
    validators: { [validator_id: string]: { pubkey: string; epsilon: string } };
                                          // epsilon: 십진 문자열 "0.02" (소수 6자리 이하)
  };
  rules: LocalRule[];                     // §2
  role_envelope_ref: { persona_id; prompt_hash; rationale; parent_span_id };  // mock v0 passthrough
}
```

### D4. 정본화와 해시

- `JCS(x)`: RFC 8785. 키 정렬·수 표현·이스케이프가 유일하게 결정된다. **본 명세의 수 제한(D1)** 때문에 JCS의 부동소수점 직렬화 분기는 도달 불가능하다.
- `H(x) = SHA-256(x)`. 연접은 항상 `enc(a) ∥ enc(b) ∥ …` (길이 접두)로 하여 파싱 모호성을 제거한다.
- **상태 해시**: `H_state(σ|_K') := H(JCS({k: σ(k) | k ∈ K'}))`. JCS가 키를 정렬하므로 순서 모호성이 없다.
- **오류 방향**: JCS 직렬화가 예외를 던지는 모든 경우(비정수 수, 잘못된 UTF-8 등) → 해당 입력 **REJECT** (절대 "해시 생략 후 통과" 없음).

### D5. 전순서 κ (커밋 순서)

```
κ(e) := (payload.lamport, payload.agent_id, payload.seq)   // 사전식 비교
```

- `(agent_id, seq)`가 유일하므로(중복은 E-class) κ는 **전순서**다. 재생(D6)은 κ 오름차순으로만 수행한다.
- 이것이 Assumption **S3**("exactly once, commit order")의 "commit order"의 조작적 정의다. S3 위반 검사는 F5.

### D6. 재생 fold (결정론적 merge)

```
apply(σ, e):
  for k in sort_lex(keys(e.op.writes)):   // 사전식 키 순서 — 결정론
    σ[k] := e.op.writes[k]
  return σ

σ_0 = ontology.init;   σ_j = apply(σ_{j−1}, e_{(j)})   // e_{(j)} = κ 순서 j번째 이벤트
```

- `kind=crash|noop`은 `writes = {}`이므로 `σ` 불변(순수 마커). fold는 순수 함수 — 같은 입력이면 항상 같은 `σ_j` 열이 나온다. 이것이 "감사자 replay = 동일 결과"의 근거다.

### D7. 투영열과 로컬 주장열

- **전역 투영열** (슬라이스 s): `P_s := [ π_s(σ_0), π_s(σ_1), …, π_s(σ_N) ]`.
- **로컬 주장열** (슬라이스 s = 에이전트 a 소유): `L_s := [ H_state(π_s(σ_0)) ] ++ [ e.payload.state_after_hash | e ∈ T, slice(e)=s, κ 순 ]`.
  즉 로컬 측은 **값이 아니라 해시의 열**이다 — 에이전트가 실행 중 서명해 둔 "내 상태는 이랬다"는 주장.

### D8. Stutter 압축

```
compress(u_0, u_1, …, u_n) := u_0 뒤에, u_j ≠ u_{j−1}인 u_j만 순서대로 남긴 열
```

해시열에도 동일 적용(원소 비교 = 해시 문자열 동일성).

### D9. 관측 라벨(observable label)

상태를 바꾼 이벤트 `e`의 라벨:

```
obs(e) := ( e.slice_id, e.op.kind, hex(H(JCS(e.op.writes))) )
```

상태를 바꾸지 않은 스텝(writes가 기존 값과 완전 동일, noop, crash, 타 슬라이스 이벤트)은 해당 슬라이스 관점에서 **τ(내부 스텝)** 이다.

---

## §2. 규칙 언어 L_rule — 문법·타입·3치 의미론

`local_rule.predicate: string`(v4 §2.1)을 **JSON AST 텍스트**로 확정한다.

### 2.1 문법 (JSON AST)

```
Rule     ::= { "rule_id": string, "property": "safety"|"liveness"|"temporal",
               "scope_slice": string, "predicate": string(TempF의 JSON 직렬화) }

TempF    ::= { "op":"ALWAYS",       "p": StateP }                          // safety 전용
           | { "op":"EVENTUALLY_K", "p": StateP, "k": int≥1 }              // liveness 전용
           | { "op":"UNTIL_K",      "p": StateP, "q": StateP, "k": int≥1 } // temporal 전용

StateP   ::= Atom | { "op":"and"|"or", "args":[StateP,…] } | { "op":"not", "arg":StateP }
Atom     ::= { "op":"cmp", "key": string, "rel": "eq"|"ne"|"lt"|"le"|"gt"|"ge", "rhs": Value }
           | { "op":"cmp2","key": string, "rel": …,                     "rhs_key": string }
           | { "op":"in",  "key": string, "values": [Value,…] }
```

**타입 규칙**: `lt/le/gt/ge`는 양변이 `int`일 때만 적격. `eq/ne`는 동일 타입 스칼라. `and/or`의 `args`는 길이 ≥ 1 (공허 참/거짓 의미론을 정의하지 않고 금지). 위반 → 규칙 REJECT (F3).

### 2.2 게이트 제약 (F3에서 강제)

1. **시간 연산자는 최상위에 정확히 1개, 중첩 금지** (v1 규범 — §11-5).
2. **◯(next) 연산자는 문법에 존재하지 않는다.** 이 언어는 LTL−X의 부분집합이며, 따라서 모든 규칙은 stutter-불변 대상 위에서 평가된다(§5 P3). *이것이 이전 검토에서 확정한 수정사항 3의 규범화다.*
3. **단일 슬라이스 범위**: 규칙에 등장하는 모든 키의 `sliceOf`가 `scope_slice`와 일치해야 한다. 교차 슬라이스 규칙은 v1 배제(§11-6). 전역 성질은 §5 P5(local→global lift)로 얻는다.
4. `property` 필드와 최상위 연산자의 대응(safety↔ALWAYS, liveness↔EVENTUALLY_K, temporal↔UNTIL_K)이 어긋나면 REJECT.

### 2.3 평가점(evaluation points)

규칙 R(범위 슬라이스 s)의 평가점:

```
T^s := [ e ∈ T | e.slice_id = s ∧ obs(e) ≠ τ ], κ 순.  M := |T^s|   // τ(noop·crash·무변화 write — D9)는 평가점을 만들지 않는다
p_0 := π_s(σ_0);  p_m := π_s(σ after m번째 T^s 이벤트)   (m = 1..M)
```

F8(정리 5.7)이 보장하듯 π_s는 T^s 이벤트에서만, 그리고 그때마다 변하므로, 평가점 열은 투영열 전체의 정보를 손실 없이 담는다. τ 제외는 P3의 지평 stutter-불변성이 요구하는 제한이다(지평 k는 상태를 바꾼 s-이벤트 수로만 센다) — 회귀 고정은 e2e M-03.

### 2.4 3치 의미론 (총함수 — 모든 경우 정의)

**Atom/StateP**: 표준 불리언 평가. `p(σ) ∈ {true,false}` — D1에 의해 모든 키가 값을 가지므로 undefined 분기 없음.

**ALWAYS(P)**:

```
for m in 0..M:
  if ¬P(p_m): return FAIL { first_violation: m, at_event: id(T^s[m]) }   // m=0이면 at_event:null
return PASS
```

**UNTIL_K(P, Q, k)** (EVENTUALLY_K(P,k) := UNTIL_K(true, P, k)):

```
for m in 0..min(k, M):
  if Q(p_m):  return PASS { witness_m: m, at_event: m>0 ? id(T^s[m]) : null }
  if ¬P(p_m): return FAIL { reason: "P_BROKEN_BEFORE_Q", at_m: m }        // 미래와 무관한 확정 실패
if M ≥ k:     return FAIL { reason: "HORIZON_EXHAUSTED", horizon_k: k }
return INCONCLUSIVE { horizon_k: k, seen: M }                              // 지평 미도달 — 판단 유보
```

**의미 확정**:
- `PASS` = 기록된 창(window) 안에서 성질 충족이 **확인됨**.
- `FAIL` = 미래 기록이 어떻게 이어지든 뒤집힐 수 없는 **확정 위반** (P가 Q 전에 깨졌거나, 지평 k회의 관련 이벤트가 모두 지나갔는데 Q 미발생).
- `INCONCLUSIVE` = 관련 이벤트가 아직 k개 미만이라 **판단 유보**. *절대 PASS로 승격하지 않는다.* — 이전 검토의 수정사항 1("liveness를 boolean으로 내지 말 것")의 규범화.
- 범위 슬라이스 소유 에이전트의 crash가 기록된 경우, INCONCLUSIVE에 `note:"AGENT_CRASHED"`를 부가한다(판정값 자체는 불변).

**ALWAYS의 정직한 범위**: PASS는 "이 창에서 위반 없음"이다. 창 밖 미래는 Claim A의 대상이 아니다(§11-8).

---

## §3. 기능별 명세

각 기능은 동일 골격으로 기술한다: **역할 → 입력 → 정의 → 알고리즘 → 출력 → 결과의 의미 → 오류 방향 → 복잡도 → 단위 검증 기준**.

---

### F1. 정본화·해시 (WU-05 `canonical.ts`/`merkle.ts`)

- **역할**: "두 상태가 같은가"라는 모든 질문을 "두 바이트열이 같은가"로 환원한다. F9의 등가 검사, F14의 체인이 전부 이 위에 선다.
- **입력**: 임의 JSON 값(단, D1 제약).
- **정의**: D4의 `JCS`, `H`, `enc`, `H_state`.
- **알고리즘**: RFC 8785 구현 + SHA-256. 자체 구현 금지 항목: 부동소수점 직렬화 경로(도달 시 예외).
- **출력**: 32바이트 해시(hex 64자).
- **결과의 의미**: `H_state(σ_1) = H_state(σ_2) ⇒ σ_1 = σ_2` (충돌저항 가정 하, §5 P4). 서로 다른 상태가 같은 해시를 갖지 않는다는 전제 위에 모든 등가 판정이 성립한다.
- **오류 방향**: 정본화 불가 입력 → **REJECT** (false-pass 경로 없음).
- **복잡도**: O(직렬화 길이).
- **단위 검증 기준**: RFC 8785 test vector 통과 + `H_state({x:1,y:2}) == H_state({y:2,x:1})` + 부동소수점 입력 시 예외.

---

### F2. 이벤트 서명 검증 (WU-05 `ed25519.ts`)

- **역할**: 로그의 각 행이 **해당 에이전트가 실제로 작성**했고 이후 변조되지 않았음을 보장한다. 이 관문을 못 넘은 데이터는 이후 어떤 수학의 입력도 되지 않는다.
- **입력**: `SfInputs` 레코드 1건 + `TraceHeader.agent_pubkeys`.
- **정의**: 서명 대상 메시지 `msg(e) := enc("sf-event/1") ∥ enc(JCS(scoped_event))`. 검증식:
  `Ed25519.verify( pk = agent_pubkeys[e.payload.agent_id], msg(e), base64decode(signature.signature_b64) ) = true`
  단, `signature.pubkey_id`가 가리키는 키와 `agent_id`의 등록 키가 일치해야 한다.
- **알고리즘**: 표준 Ed25519(RFC 8032) 검증. probabilistic 모드에서는 `payload.validators[*]`의 각 서명도 동일 방식으로 검증하되 메시지는 `msg_v(e) := enc("sf-validation/1") ∥ enc(content_hash(e))`.
- **출력**: 이벤트별 `{ sig_ok: bool, validator_sigs_ok: bool[] }`.
- **결과의 의미**: `sig_ok=true` = 이 레코드는 그 에이전트의 개인키 보유자가 서명한 그대로다. 키 유출·에이전트 자체의 거짓 주장은 탐지 대상이 아니다(그 거짓 주장은 F9가 전역 재생과의 불일치로 잡는다).
- **오류 방향**: 서명 불일치·미등록 키·base64 오류 → 해당 이벤트 **REJECT** → 전체 판정 REJECT (부분 통과 없음: 한 행이라도 위조면 재생 자체가 오염되므로).
- **복잡도**: O(N) (이벤트당 상수 시간 검증).
- **단위 검증 기준**: 정상 서명 통과 / payload 1바이트 변조 시 실패 / 타 에이전트 키로 서명 시 실패.

---

### F3. 입력 적격성·규칙 게이트 (WU-02 `validator.ts` + §2)

- **역할**: (a) 이벤트 레코드가 D3 스키마에 정확히 맞는지, (b) 규칙이 §2 문법·타입·게이트 제약을 만족하는지 확인한다. **검증할 수 없는 성질을 검증하겠다고 받아들이는 것 자체를 차단**하는 관문이다.
- **입력**: 전체 JSONL + TraceHeader.
- **정의(적격성 술어 — 전건 나열)**:
  - E1 JSON 파싱 성공, JSON Schema(2020-12, WU-02) 적합.
  - E2 `event_id` 전역 유일. `(agent_id, seq)` 전역 유일.
  - E3 에이전트별 `seq`가 1부터 조밀(1,2,…,n_a; 빠짐·중복 없음).
  - E4 `slice_id = ontology.slices[ owner ]` 대응: `slice_id`의 owner_agent = `agent_id`.
  - E5 `kind=crash|noop ⇒ writes={}`; `kind=import ⇔ cite 존재`; `kind=import ⇒ |writes|=1`.
  - E6 상태값이 D1 제약(정수 범위, 타입) 충족. 미선언 키 등장 금지.
  - E7 probabilistic 모드 ⇒ 모든 이벤트에 `validators` 존재, deterministic 모드 ⇒ 부재.
  - R1 규칙이 §2.1 문법 파싱 성공, §2.2 게이트 4항 전부 충족.
- **알고리즘**: 전건 순차 검사, 첫 위반에서 사유 코드와 함께 중단하지 않고 **전체 위반 목록 수집** 후 REJECT (감사 가치).
- **출력**: `{ admissible: bool, violations: [{code, event_id|rule_id, detail}] }`.
- **결과의 의미**: `admissible=true`일 때만 F4 이후가 실행된다. false면 전체 판정 **REJECT** = "이 입력으로는 어떤 주장도 인증하거나 반증할 수 없음"(위반과 다름 — 위반은 FAIL).
- **오류 방향**: 모든 파싱·스키마 실패는 REJECT. "관대한 파싱"은 존재하지 않는다.
- **복잡도**: O(N + |rules| · |AST|).
- **단위 검증 기준**: E1–E7·R1 각각을 위반하는 fixture 8종이 정확히 그 코드로 REJECT되는지.

---

### F4. 커버링 단언 — Theorem 5.15 (WU-11 `assertCoveringOrThrow`)

- **역할**: "로컬 검사들의 합 = 전역 검사"가 되려면 **어떤 키도 검사 사각지대에 있으면 안 된다.** 전역 주장(§5 P5)의 전제를 입구에서 단언한다.
- **입력**: Ontology.
- **정의**: `covering :⇔ ∀ k ∈ K: ∃! s ∈ S: k ∈ K_s` (존재 + 유일 — 서로소 규범 포함) `∧ ∀ s: owner_agent(s) ∈ agents` `∧ dom(init) = K` `∧ imports의 from_key·to_key가 선언 키이며 sliceOf(from) ≠ sliceOf(to)`.
- **알고리즘**: 키 전수 순회로 4전건 검사.
- **출력**: `{ covering_ok: bool, uncovered_keys: [], duplicate_keys: [], bad_imports: [] }`.
- **결과의 의미**: true = "슬라이스별 검사를 전부 합치면 전역 상태의 모든 키가 검사됨"의 전제 성립. false = 전역 lift 불가 → **REJECT** (v4 §3.4의 throw와 동일 강도).
- **오류 방향**: 사각지대 발견 시 즉시 REJECT — "커버 안 된 키는 빼고 검증"은 금지(그게 바로 사각지대다).
- **복잡도**: O(|K| + |imports|).
- **단위 검증 기준**: 키 1개를 어떤 슬라이스에도 안 넣은 fixture가 그 키 이름과 함께 REJECT.

---

### F5. 순서·시계 검사 — Assumption S3 (WU-24 전처리 단계)

- **역할**: 재생 순서 κ가 실제 인과 순서와 모순되지 않음을 보장한다. 순서가 무너지면 σ_j 열 전체가 무의미해지므로 **F7보다 반드시 먼저** 실행한다(§4 순서 규범 — 수정사항 2).
- **입력**: 적격 이벤트 전체.
- **정의(전건)**:
  - O1 에이전트별: `seq`가 κ 순서에서도 오름차순 (κ 정의상 자동이지만 lamport 역전 검출용 명시 검사) — 즉 `seq(e) < seq(e') ⇒ lamport(e) < lamport(e')` (동일 에이전트, **강한 단조**).
  - O2 인용 인과: `kind=import`인 e에 대해, 인용 대상 e'가 존재하고 `κ(e') < κ(e)` **그리고** `lamport(e) > lamport(e')`.
  - O3 crash 이후 무이벤트: 에이전트 a의 crash 이벤트 c 이후 `κ(e) > κ(c)`인 a의 이벤트 존재 금지 (위반 코드 `POSTHUMOUS_EVENT`).
- **알고리즘**: κ 정렬(O(N log N)) 후 에이전트별 선형 스캔 + 인용 해시맵 조회.
- **출력**: `{ s3_ok: bool, violations: [{code: "O1"|"O2"|"O3", event_id, detail}] }`.
- **결과의 의미**: true = "κ 오름차순 재생은 유일하게 결정되며 인과를 존중한다" — S3의 조작적 충족. false = **FAIL** (가정 위반 확정; 인증서는 발행되되 판정 FAIL, 이후 F7–F13은 NOT_EVALUATED).
- **오류 방향**: 어떤 순서 위반도 "재정렬해서 복구"하지 않는다. 재정렬은 S3("no reordering")의 정면 부정이다.
- **복잡도**: O(N log N).
- **단위 검증 기준**: lamport 역전 / 인용 대상이 κ상 미래 / crash 후 이벤트 — 3개 fixture가 각 코드로 FAIL.

---

### F6. 범위 검사 — Assumption S1 + import 충실성 (WU-22와 동일 파일, 호출은 WU-24)

- **역할**: "각 에이전트는 자기 슬라이스만 쓴다"(S1)와 "수입한 값은 실제로 생산자가 쓴 값 그대로다"(충실성)를 이벤트 단위로 강제한다. F9의 단순화(§5 P2)와 F8의 전제다.
- **입력**: 적격 이벤트 전체 + Ontology.
- **정의(이벤트 e마다)**:
  - A1 `∀ k ∈ dom(writes): sliceOf(k) = e.slice_id` (자기 슬라이스만 씀).
  - A2 `∀ (k,v) ∈ writes: dom_k(v) = true` (온톨로지 유효 — S1의 "ontology-valid" 절반).
  - A3 `kind=import ⇒`:
    - 유일 쓰기 키 `to`에 대해 `(cite.src_key → to) ∈ ontology.imports`,
    - 인용 이벤트 `e' := lookup(cite.src_event_id)`가 존재, `content_hash(e') = cite.src_content_hash`,
    - `e'.op.writes[cite.src_key]`가 존재하고 **그 값 = writes[to]** (충실성: 값 위조 불가).
- **알고리즘**: 이벤트 선형 스캔 + 해시맵.
- **출력**: `{ s1_ok: bool, violations: [{code:"A1"|"A2"|"A3", event_id, key, detail}] }`.
- **결과의 의미**: true = 어떤 에이전트도 남의 구역을 직접 쓰지 않았고, 구역 간 전달값은 바이트 단위로 원본과 같다. false = **FAIL** (가정 위반; F7 이후 NOT_EVALUATED).
- **오류 방향**: 충실성 검사에서 인용 대상 미발견은 FAIL이다(REJECT 아님 — 서명·스키마는 유효한데 **내용이 거짓**인 경우이므로).
- **복잡도**: O(N + Σ|writes|).
- **단위 검증 기준**: 타 슬라이스 키 쓰기 / 도메인 위반값 / 인용값 불일치 fixture 3종 각 코드 FAIL.

---

### F7. 재생·투영 구성 — Definition 3.1/3.2 (WU-10 `projection/index.ts`)

- **역할**: 검증의 **기준 실체(ground object)** 를 만든다: 전역 상태열 `σ_0..σ_N`, 슬라이스별 투영열 `P_s`, 로컬 주장열 `L_s`, 상태 해시열. 이후 F8–F12는 전부 이 산출물 위의 순수 함수다.
- **입력**: F5·F6 통과한 κ-정렬 이벤트열 + `ontology.init`.
- **정의**: D6·D7 그대로.
- **알고리즘** (증분 해시 포함):

```typescript
function reconstruct(T_sorted, ont): Recon {
  let σ = {...ont.init};
  const gh = [Hstate(σ)];                       // 전역 상태 해시열
  const ph: {[s]: string[]} = init_per_slice(); // 슬라이스별 투영 해시열 (index 0 = 초기)
  for (const e of T_sorted) {
    σ = apply(σ, e);
    gh.push(Hstate(σ));
    for (const s of slices)                     // 투영 해시: 바뀐 슬라이스만 재계산
      ph[s].push( s === e.slice_id ? Hstate(project(σ, s)) : last(ph[s]) );
  }
  return { σ_final: σ, gh, ph };
}
```

  주의: `ph[s]`의 "타 슬라이스면 이전 값 복사"는 **최적화가 아니라 검사 대상 명제**이므로, F8이 이를 별도로 재검증한다(전건 회로 분리 — 구현 버그가 자기 자신을 승인하지 못하게).
- **출력**: `Recon = { gh: string[N+1], ph: {[s]: string[N+1]}, state_at(j) 재계산 함수 }`.
- **결과의 의미**: `gh[j]` = "κ순 j개 이벤트 적용 후 전역 상태의 지문". 이 열이 곧 인증서가 말하는 "그 실행".
- **오류 방향**: 없음(순수 계산 — 실패 경로는 전부 F1의 REJECT로 이미 소진).
- **복잡도**: 시간 O(N·K_max) (K_max = 최대 슬라이스 크기; 슬라이스당 투영 재해시), 공간 O(|K| + N) (해시만 보존, 상태는 필요 시 prefix 재생).
- **단위 검증 기준**: §7 예제의 `σ_1..σ_5`·해시열이 손계산과 일치. 동일 입력 2회 실행의 `gh`가 바이트 동일(§8).

---

### F8. 인과 격리 검사 — Theorem 5.7 (WU-22 `isolation.ts`)

- **역할**: 정리 5.7의 조작적 본문 — "**남의 슬라이스 이벤트는 내 투영을 1비트도 못 바꾼다**(`τ(ΔS_b) ∩ O_a = ∅ ⇒ M_a(t+1) = M_a(t)`)" — 를 재생열에서 전수 확인한다. F9 단순화의 두 번째 전제.
- **입력**: `Recon.ph`.
- **정의**: `isolated :⇔ ∀ j ∈ 1..N, ∀ s ≠ slice(e_{(j)}): ph[s][j] = ph[s][j−1]`.
- **알고리즘**: 이중 루프 (실측은 F7이 복사한 값 vs 독립 재계산 표본 + 전량 비교; 최소 구현은 `project(state_at(j), s)` 재계산 전수 비교 — 성능 필요 시 슬라이스당 대표 재계산으로 완화하지 않는다. 전수 비교가 규범).
- **출력**: `{ isolation_violations: number, list: [{event_id, victim_slice, j}] }` — v4 §2.2 `causal_isolation.isolation_violations` 필드에 그대로 들어간다.
- **결과의 의미**: `violations=0` = 슬라이스 경계가 재생 전체에서 실제로 지켜졌다(F6의 정적 검사와 달리 **외연적**·상태 수준 확인 — merge 구현 버그까지 잡는 이중 방벽). >0 = **FAIL**.
- **오류 방향**: 위반 1건이라도 즉시 FAIL. "격리 위반이지만 값이 우연히 무해"라는 면제 없음.
- **복잡도**: O(N·|S|) 해시 비교 (+재계산 시 O(N·|S|·K_max)).
- **단위 검증 기준**: merge 함수에 고의 버그(타 슬라이스 키 오염)를 주입한 빌드에서 정확히 그 j·slice가 검출되는지.

---

### F9. Bisimulation 검사 — Theorem 5.13, 5단계 (WU-11 `theorem-5-13.ts`, witness는 WU-12)

- **역할**: **에이전트가 서명해 둔 "내가 겪은 상태들"(로컬 주장열)이, 전역 로그를 재생해 얻은 그 에이전트 몫의 투영과 stuttering bisimulation 관계임**을 판정한다. 이것이 "로컬 실행 = 전역 구조의 투영"이라는 프로젝트 핵심 주장 중 기계 검증 가능한 부분 전부다.
- **입력**: 슬라이스 s마다 `L_s`(D7), `ph[s]`(F7), s-이벤트들의 `event_id` 열.
- **정의 (추상형)**: 유한 선형 궤적이므로 (§5 P1)
  `bisim(s) :⇔ compress(L_s) = compress(ph[s])  ∧  라벨열 일치`
  라벨열 일치 := 전역 측에서 `ph[s]`를 바꾼 이벤트들의 `(event_id, obs)` 열 = 로컬 주장열을 구성한 s-이벤트들의 `(event_id, obs)` 열. (선형 궤적에서 forth·back 두 방향이 모두 이 동일성으로 붕괴함 — 증명 §5 P1.)
- **정의 (구현형, 전건 F5·F6·F8 통과 시 동치 — §5 P2)**: s-이벤트 e가 κ상 j번째일 때
  `∀ e: e.payload.state_after_hash = ph[s][j]` 를 전수 검사.
- **5단계 대응 (v4 §3.3.1의 STEP 1–5를 아래로 확정)**:
  - STEP 1 `relation_definition R_s` := `[ (compress(L_s)[m], compress(ph[s])[m]) | m ]` — 정렬쌍 목록. 초기쌍 `(H_state(π_s(σ_0)), 동일값)`으로 항상 비공집합.
  - STEP 2 `label_agreement_ok` := 위 라벨열 일치 bool.
  - STEP 3 `forth_direction` := 로컬 압축열의 각 전이 `(m−1 → m)`이 전역 압축열 동일 위치에 존재함의 목록 `[{m, event_id, from_hash, to_hash, kind:"step"}]`.
  - STEP 4 `back_direction` := 역방향 동일 목록 (선형이므로 STEP 3과 같은 길이; 불일치 시 첫 어긋난 위치 기록).
  - STEP 5 `stuttering_bisimilar` := `(압축열 동일) ∧ label_agreement_ok`.
  - `time_lag_steps` := `max { κ-index(import e) − κ-index(cited e′) | e ∈ T, kind=import }`, import 없으면 0. (Definition 3.2의 `t′ ≤ t` 지연의 정량화.)
- **출력**: v4 §2.2 `bisimulation_witness` 그대로 + (v4.2 추가) `per_slice: {[s]: {match: bool, first_divergence: {j, expected, claimed} | null}}`. 최상위 `stuttering_bisimilar`는 모든 슬라이스의 AND.
- **결과의 의미**:
  - `true` = 어떤 에이전트도 전역 기록과 다른 사적 현실을 겪지 않았다(해시 충돌저항 하). 감사자는 에이전트의 자기 보고를 **믿지 않고도** 재생만으로 같은 결론에 도달한다 — cat12 `what_to_build` (3)의 replay 인터페이스가 정확히 이 검사다.
  - `false` = 특정 슬라이스·특정 위치에서 주장과 재생이 갈라짐 → **FAIL** + 첫 분기점 좌표(감사 단서) 출력.
- **오류 방향**: 해시열 길이 불일치·정렬 실패 등 모든 이상 경로 → FAIL. 압축이 비운 열(전이 0회)은 초기쌍만 비교(정의상 처리됨).
- **복잡도**: O(N) 해시 비교.
- **단위 검증 기준**: §7 정상 예제 전 슬라이스 match / 주장 해시 1건 변조 fixture에서 정확히 그 j가 `first_divergence`로 검출.

---

### F10. 정합성 검사 — Theorem 5.2 (WU-21 `coherence.ts`)

- **역할**: "모든 갱신이 통합 전에 온톨로지 검증을 통과하면, 전역 메모리는 **항상**(∀t) 온톨로지와 일관"(`O ⊢ M(t)`)의 결론부를 재생열 전체에서 외연 확인한다. (전건은 F6-A2가 이벤트 단위로 강제 — 5.2 검사는 귀납 결론의 독립 재확인 + `init` 자체의 유효성 확인.)
- **입력**: `Recon` (상태 재계산 함수), Ontology.
- **정의**: `coherent(j) :⇔ ∀ k ∈ K: dom_k(σ_j(k)) = true`. 전체: `∀ j ∈ 0..N: coherent(j)`.
- **알고리즘**: 증분 — j−1에서 j로는 `e_{(j)}.op.writes`의 키만 재검사(나머지는 불변). j=0은 전수.
- **출력**: v4 §3.3.2 그대로 `{ holds: bool, violations_count, violation_times: [j…] }` (+각 위반의 `{j, key, value}`).
- **결과의 의미**: `holds=true` = 어느 시점에도 도메인 밖 값이 전역 상태에 존재한 적 없음. false = **FAIL** — F6-A2를 우회한 경로(예: init 오류, merge 버그)가 존재했다는 뜻이므로 그 자체가 중대 신호다.
- **오류 방향**: 위반 시점 전수 기록(첫 건에서 멈추지 않음 — 감사 가치).
- **복잡도**: O(|K| + Σ|writes|).
- **단위 검증 기준**: `init`에 도메인 밖 값을 넣은 fixture가 `violation_times=[0]`으로 FAIL.

---

### F11. 규칙 평가 — safety/liveness/temporal (WU-24 dispatcher + WU-12 witness 필드)

- **역할**: 사용자가 등록한 규칙들을 §2.4 의미론으로 판정한다. manifest의 `outputs: [safety, liveness, …]`의 실체.
- **입력**: F3 통과 규칙 목록, `Recon`, `T^s` 분해.
- **정의·알고리즘**: §2.3 평가점 구성(O(|T^s|·K_s 재생)) 후 §2.4 판정 알고리즘 실행. 평가점 상태는 F7의 prefix 재생으로 얻는다(해시가 아니라 값 필요).
- **출력** (v4.2 추가 필드 — 기존 필드와 충돌 없음):

```typescript
safety:   { [rule_id]: { verdict: "PASS"|"FAIL"|"NOT_EVALUATED", first_violation_event: string|null } }
liveness: { [rule_id]: { verdict: "PASS"|"FAIL"|"INCONCLUSIVE"|"NOT_EVALUATED",
                         horizon_k: number, seen: number, witness_event: string|null, note?: "AGENT_CRASHED" } }
temporal: { [rule_id]: liveness와 동일 구조 + fail_reason?: "P_BROKEN_BEFORE_Q"|"HORIZON_EXHAUSTED" }
```

- **결과의 의미**: 규칙별로 §2.4에서 확정한 3치 의미 그대로. **전역 의미로의 승격**은 이 필드가 아니라 §5 P5의 정리가 담당한다: "커버링 성립 + 전 슬라이스 safety 전부 PASS ⇒ 전역 상태가 매 시점 ⋀ 규칙을 만족".
- **오류 방향**: 평가 중 어떤 예외도(있어서는 안 되지만) 해당 규칙 FAIL로 기록(PASS 아님).
- **복잡도**: O(Σ_rules |T^{scope}| · |AST|) + 평가점 상태 재생 O(N·W).
- **단위 검증 기준**: §7의 R1 PASS / R4 INCONCLUSIVE / UNTIL의 3분기(FAIL 2종·PASS) fixture 전부 기대 판정.

---

### F12. 장애 격리 검사 — Proposition 5.4 (WU-20 `proposition-5-4.ts`)

- **역할**: crash가 기록된 실행에서 "**죽은 에이전트가 남긴 것이 생존자 구역을 오염시키지 않았음**"(`∀ b ∈ A∖{a}: O ⊢ S_b(t), ∀ t ≥ t_f`)을 정량 확인하고, 생존자의 liveness가 어떻게 약화됐는지(INCONCLUSIVE 전환)를 보고한다.
- **입력**: crash 이벤트 집합(F3에서 파악), `Recon`, F10·F11 결과.
- **정의**: crash한 에이전트 f (crash 위치 κ-index c, 슬라이스 S_f)에 대해
  - C1 `posthumous_free :⇔` F5-O3 통과 (f의 c 이후 이벤트 없음).
  - C2 `survivors_coherent :⇔ ∀ j ≥ c, ∀ s ≠ S_f: ∀ k ∈ K_s: dom_k(σ_j(k))` — F10의 슬라이스·시간 제한판.
  - C3 (정보 항목) `stale_imports := { import e | κ(e) > c, cite 대상이 f의 이벤트 }` — 사망 전 값의 수입은 **허용**되며(정의상 충실성은 F6-A3이 이미 보장) 개수만 보고.
  - `holds := C1 ∧ C2` (crash 없으면 `failed_agent: null, holds: true` — 공진리).
- **알고리즘**: F10 증분 검사를 j ≥ c 구간·s ≠ S_f로 제한 실행.
- **출력**: v4 §3.3.4 확장 — `{ failed_agent, holds, surviving_slices_coherent, surviving_slices_total, stale_import_count, liveness_degraded_rules: [rule_id…] }` (마지막 필드 = crash 슬라이스 범위 규칙 중 INCONCLUSIVE로 끝난 것 — scope.md §3.3 ②의 "정량 측정" 실체).
- **결과의 의미**: `holds=true` = 장애의 폭발 반경이 정확히 자기 슬라이스에 갇혔다. `false` = **FAIL**. `liveness_degraded_rules` = 보장이 "깨진" 게 아니라 "**유보로 격하**"된 목록 — 장애 시 안전(safety)은 유지되고 진행(liveness)만 관찰 불가가 된다는 이론적 예측의 측정치.
- **오류 방향**: crash 마커 자체가 위조 가능하나(에이전트 서명 필요 — F2), "crash 미신고 후 침묵"은 liveness INCONCLUSIVE로 표면화될 뿐 PASS가 되지 않는다.
- **복잡도**: O((N−c)·K_max).
- **단위 검증 기준**: crash 주입 fixture(WU-04의 2 failure injection)에서 `holds=true` + 예측 규칙이 정확히 degraded 목록에 등장; merge 버그 빌드에서 C2가 FAIL.

---

### F13. 확률 모드 — Theorem 5.21·5.25 (WU-23 `probabilistic.ts`)

- **역할**: 검증자를 r중으로 세운 배치에서 "**무효 이벤트가 r명 전원의 검증을 뚫고 커밋됐을 확률**"의 상계를 계산해 인증서에 수치로 새긴다. deterministic 모드 검사는 전부 그대로 수행되고, 이 기능은 **수치 상계 계산 + 다중 서명 전건 검사**만 추가한다.
- **입력**: `validator_config { r, validators: {id → {pubkey, epsilon}} }`, 이벤트별 `validators` 서명 목록(F2에서 검증 완료).
- **정의(전건, 이벤트 e마다)**:
  - V1 `|V(e)| ≥ r`, V(e)의 `validator_id` 전부 서로 다름.
  - V2 `∀ v ∈ V(e): v ≠ e.agent_id 소유 검증자` (자기 검증 배제 — 필요조건).
  - V3 모든 검증 서명 유효(F2), 모든 v의 `epsilon`이 config에 존재.
- **정의(상계 수식)**: ε_v ∈ (0,1)를 십진 문자열로 받아 **정확 유리수**로 파싱한다 (`"0.02"` → 2/100).
  - 이벤트별: `β(e) := Π_{v ∈ top_r(V(e))} ε_v` — ε 큰 순 r개의 곱(보수적: 나머지 서명은 무시하는 쪽이 상계로 안전). 항상 `β(e) ≤ (ε_max)^r`.
  - 논문 형태 보존값: `bound := (ε_max)^r`, `ε_max := max_v ε_v` (v4 §3.3.6 verbatim 필드; Example 5.26: 0.02, r=3 → 8×10⁻⁶).
  - 트레이스 전체(합집합 상계): `trace_bound := min(1, Σ_e β(e))`.
  - **독립성은 계산하지 않는다**: `Pr[전원 실패] = Π ε_v`는 검증 실패 사건들의 **독립을 가정**할 때만 상계다. 이 가정은 시스템 내부에서 증명 불가능(§11-3)하므로 인증서의 `assumptions` 필드에 외부 입력으로 명기된다.
- **5.21의 조작적 내용**: 기록된 선형 궤적에서 확률적 bisimulation의 coupling은 **항등 coupling으로 퇴화**한다(분기 없음). 따라서 `probabilistic_bisimilar := (F9 결과) ∧ (전 이벤트 V1–V3 충족)`, `coupling_supported_pairs := Σ_s |R_s|`. **분포 수준의 확률 bisimulation 판정은 단일 궤적에서 원리적으로 불가능**하며 v1이 주장하지 않는다(§11-2).
- **수치 처리 규범**: 모든 확률 연산은 bigint 분자/분모의 정확 유리수로 수행하고, 출력 시 **올림(round-up)** 으로 유효숫자 12자리 십진 문자열화한다. 위반 확률의 상계를 올림하는 것은 fail-safe 방향이다(실제보다 나쁘게 보고).
- **출력**: v4 §2.2 `probabilistic_coherence { epsilon_max, r, bound }` + (v4.2 추가) `{ trace_bound, n_events, per_event_max_beta, assumptions: { validator_independence: "EXTERNAL_UNVERIFIED", epsilon_source: "signed_config" } }`.
- **결과의 의미**: "이 인증서의 PASS는, 검증자 실패가 독립이라는 외부 가정 하에, 확률 ≤ `trace_bound`로만 틀릴 수 있다." 수치는 약속이 아니라 **가정 명시가 붙은 계산 결과**다.
- **오류 방향**: V1–V3 위반 이벤트 1건이라도 → probabilistic 모드 전건 미충족 **FAIL** (deterministic 결과로 강등 발행하지 않는다 — 모드는 header 선언대로만).
- **복잡도**: O(N·r) + 유리수 곱 O(N·r) (분모 자릿수는 ε 자릿수 제한으로 유계).
- **단위 검증 기준**: Example 5.26 수치 재현(`0.02, r=3 → bound = 8e-06` 정확 유리수 8/10⁶) / 검증자 2명뿐인 이벤트(r=3)가 V1로 FAIL.

---

### F14. Envelope 조립·서명 (WU-05 `cat13-adapter.ts` + WU-12·13)

- **역할**: F1–F13의 모든 결과를 **변조 증거 가능(tamper-evident)** 하고 **재현 가능(replayable)** 한 단일 인증서로 봉인한다. cat12 `what_to_build` (2)의 "서명된 전역 감사 envelope"의 실체.
- **입력**: TraceHeader, 이벤트별 content_hash·판정, SfOutputs 전체, verifier 개인키.
- **정의(해시 체인)**:

```
c_0 := H( enc("sf.global-envelope/v0") ∥ enc(JCS(header_digest)) )
        where header_digest := { trace_id, mode, ontology_hash, ruleset_hash, config_hash, spec: "sf.math-spec/1.0" }
c_j := H( enc(c_{j−1}) ∥ enc(content_hash(e_{(j)})) ∥ enc(verdict_byte_j) )      (j = 1..N)
verdict_byte_j := 이벤트 적격/서명/S1/S3 판정의 1바이트 인코딩 (비트 0..3 = E/sig/A/O 통과 여부)
```

- **정의(최종 서명)**: `EnvelopeDoc := { header_digest, final_chain_hash: c_N, outputs: SfOutputs, overall_verdict }`,
  `envelope_sig := Ed25519.sign( verifier_sk, H(enc("sf-envelope-sign/1") ∥ enc(JCS(EnvelopeDoc))) )`.
- **감사자 replay 계약**: 감사자는 (원본 JSONL, 본 명세 버전, verifier 코드)만으로 전체 파이프라인을 재실행하고, 자신이 계산한 `JCS(EnvelopeDoc)`가 **바이트 동일**한지 + 서명이 유효한지 확인한다. §8의 결정론 규범이 이 바이트 동일성을 보장한다.
- **출력**: `global_envelope`(v4 §2.2 3필드 유지: schema/session_id/ts_ns) + (v4.2 추가) `{ final_chain_hash, envelope_sig, spec_version }`. `global_proof_ref := "sf.global-envelope/v0#" + final_chain_hash`.
- **결과의 의미**: 로그 어느 한 행, 판정 어느 한 비트라도 사후 변경되면 `c_N`이 달라져 서명 검증이 깨진다. **REJECT/FAIL인 실행에도 envelope는 발행된다** — 인증서는 "성공 증명"이 아니라 "판정의 봉인"이다.
- **오류 방향**: envelope 생성 실패(키 부재 등) 시 출력물 없음 = 인증서 부재(무언 PASS 불가능 구조).
- **복잡도**: O(N).
- **단위 검증 기준**: 동일 입력 2회 실행 → `EnvelopeDoc` 바이트 동일(development-plan.md §6.1 exit 39와 동일 취지) / 로그 1바이트 변조 → `final_chain_hash` 변화.

---

## §4. 오케스트레이터 — 검사 순서 DAG와 판정 격자 (WU-24 `orchestrator.ts`)

*이전 검토의 수정사항 2를 규범화한 절이다: 검사 순서는 자유가 아니라 §5 P2의 전건 구조가 강제하는 의무다.*

### 4.1 실행 순서 (강제 DAG)

```
G0  F3 적격성·규칙 게이트         ─ 실패 → REJECT, G1..G13 = NOT_EVALUATED
G1  F2 서명 검증 (전 이벤트)      ─ 실패 → REJECT, 이하 동일
G2  F4 커버링 (5.15)              ─ 실패 → REJECT
G3  F1 정본화 가능성 (전 레코드)   ─ 실패 → REJECT
G4  F5 순서 S3                    ─ 실패 → FAIL,  G6..G13 = NOT_EVALUATED
G5  F6 범위 S1·충실성             ─ 실패 → FAIL,  G6..G13 = NOT_EVALUATED
G6  F7 재생·투영 구성             (순수 계산)
G7  F8 격리 5.7                   ─ 실패 → FAIL,  G8 = NOT_EVALUATED (G9..G12는 수행·보고)
G8  F9 bisim 5.13 (+witness)      ─ 실패 → FAIL  (G9 이하는 수행·보고 — 진단 가치)
G9  F10 정합 5.2
G10 F11 규칙 평가 (safety → liveness → temporal)
G11 F12 장애 격리 5.4 (crash 존재 시)
G12 F13 확률 모드 (mode=probabilistic 시)
G13 (예약 — 없음)
G14 F14 envelope 조립·서명        ─ 항상 실행 (REJECT여도)
```

**순서가 의무인 이유(요지)**: G8의 구현형 알고리즘(이벤트별 주장 해시 = 투영 해시)은 G4·G5·G7이 참일 때만 추상형(압축 동일성)과 동치다(§5 P2). 전건이 깨진 채 G8을 돌리면 **틀린 PASS**가 가능해지므로, 전건 실패 시 G8은 NOT_EVALUATED로 남긴다 — fail-safe.

### 4.2 판정 격자와 집계

```
심각도: REJECT > FAIL > INCONCLUSIVE > PASS      (NOT_EVALUATED는 집계 제외, 보고만)
overall_verdict := 실행된 모든 검사·규칙 판정의 최대 심각도
local_pass      := (overall_verdict == PASS)      // v4 §2.2 boolean 필드는 이 파생값
```

- `REJECT` = "입력이 검증 가능한 형태가 아님 — 아무 주장도 인증·반증 못 함".
- `FAIL` = "가정(S1/S3/5.7/5.15) 또는 성질(규칙·bisim·5.2·5.4)의 **확정 위반**".
- `INCONCLUSIVE` = "위반 없음, 단 일부 liveness/temporal이 지평 미도달로 유보".
- `PASS` = "모든 검사·모든 규칙이 이 창에서 확인됨".

---

## §5. 수학적 정당화 (명제와 증명)

**P1 (선형 궤적에서 stuttering bisimulation = 압축 동일성).**
유한 선형 상태열 `u = u_0..u_n`, `v = v_0..v_m`에 대해, u와 v가 (분기 없는 Kripke 구조로 보아) divergence-free stuttering bisimilar ⇔ `compress(u) = compress(v)`.
*증명.* (⇐) `compress(u) = compress(v) = w_0..w_p`라 하자. u를 극대 블록 `B^u_0..B^u_p`(같은 값의 연속 구간)로, v도 동일하게 분할하면 블록 값이 순서대로 일치한다. 관계 `R := { (x, y) | x ∈ B^u_i, y ∈ B^v_i, 어떤 i }`를 잡으면: 값 일치(라벨 일치)는 블록 정의에서, forth/back의 stuttering 조항은 "블록 내부 이동 = stutter, 블록 경계 이동 = 상대 블록 경계 이동으로 대응"으로 충족되고, 두 궤적이 유한하므로 무한 stutter(divergence)가 없다. (⇒) 역으로 stuttering bisimulation R이 있으면 관련 쌍은 같은 값을 가지므로, u의 j번째 블록 값과 v의 j번째 블록 값이 순서대로 같아야 한다(경계 이동의 대응이 블록 순서를 보존; 유한성에서 블록 수도 같음). 따라서 압축열이 같다. ∎

**P2 (구현형 알고리즘의 동치 — 전건 필요).**
F5(S3)·F6(S1)·F8(5.7)이 모두 통과했다고 하자. 그러면 각 슬라이스 s에 대해: (∀ s-이벤트 e, κ-index j: `claimed(e) = ph[s][j]`) ⇔ `compress(L_s) = compress(ph[s]) ∧ 라벨열 일치`.
*증명.* 5.7 통과로 `ph[s]`는 s-이벤트 위치에서만 변할 수 있다. 따라서 `compress(ph[s])` = [초기값] ++ [s-이벤트 위치의 새 값들 중 직전과 다른 것]. `L_s`도 정의상 [초기값] ++ [s-이벤트별 주장값]. 이벤트별 등식이 성립하면 두 열이 원소 단위로 같으니 압축도 같고, s-이벤트 id 열이 양측 라벨열을 동일하게 생성한다. 역으로 압축 동일 + 라벨 일치이면, s-이벤트 위치들이 양측에서 같은 순서로 대응하므로 각 위치의 값(해시)이 같다. S3은 κ-index j의 유일 결정에, S1은 "s-이벤트가 실제로 π_s만 갱신"에 쓰였다. ∎
**따름정리**: 전건 검사 없이 구현형만 돌리면 (예: 5.7 위반으로 타 슬라이스가 π_s를 바꾼 경우) 이벤트별 등식이 우연히 성립해도 압축열이 다를 수 있다 → §4.1의 순서 강제가 필수.

**P3 (판정의 stutter-불변성과 전이).**
§2의 모든 규칙은 평가점 열(= 압축 투영열과 상호 결정)과 s-이벤트 지평의 함수다. 따라서 압축열·라벨열이 같은 두 궤적(P1의 의미로 bisimilar)에서 같은 판정을 받는다. ◯(next)가 문법에 없으므로 "압축이 스텝 수를 바꿔 판정이 뒤집히는" 경로 자체가 존재하지 않는다. 지평 k는 **s-이벤트 개수**(라벨열 길이)로 세므로 stutter 삽입·제거에 불변이다. ∎

**P4 (해시를 통한 값 전이).**
`compress(L_s) = compress(ph[s])`는 해시열의 동일성이다. SHA-256 충돌저항 가정 하에 이는 기저 상태열의 값 동일성을 함의하므로, 전역 재생 위에서 계산한 규칙 판정(F11)은 에이전트의 실제 로컬 상태열에도 그대로 성립한다. 인증서의 모든 등가 주장에는 이 표준 암호 가정이 전제로 포함된다(envelope `assumptions`에 명기). ∎

**P5 (local→global lift — 프로젝트 핵심 주장의 기계 검증 형태).**
다음이 모두 성립한다고 하자: (i) F4 커버링(모든 키가 정확히 한 슬라이스에), (ii) 각 슬라이스 safety 규칙 집합 `{ALWAYS P_s}`가 전부 PASS, (iii) F8·F9 전 슬라이스 통과. 그러면 전역 상태열은 매 시점 `⋀_s P_s`를 만족하며, 각 에이전트의 실제 로컬 실행은 (P4의 가정 하) 그 전역 실행의 투영과 구분 불가능하다.
*증명.* (ii)에서 각 j에 대해 `P_s(π_s(σ_j))`가 성립(ALWAYS의 정의역이 전체 평가점이고, P2·5.7에 의해 비-s-이벤트 시점에도 π_s 불변이므로 모든 j로 확장). 커버링에 의해 `σ_j`의 모든 키가 어떤 π_s에 속하므로 `⋀_s P_s(σ_j)`. (iii)+P4가 로컬 실행과의 동일시를 제공한다. ∎
**주의**: lift는 **슬라이스별로 분해 가능한 성질의 conjunction**에 대해서만 성립한다. 교차 슬라이스 술어는 v1 규칙 언어에서 배제되어 있으므로(§2.2-3) 명세 내 모순은 없다.

**P6 (확률 상계).**
이벤트 e의 검증자 실패 사건들이 독립이고 각 실패 확률이 ε_v 이하이면, 무효 이벤트가 미검출로 커밋될 확률은 `β(e) = Π_{top_r} ε_v ≤ ε_max^r`. N개 이벤트 중 하나라도 미검출 무효가 있을 확률은 합집합 상계로 `≤ Σ β(e) ≤ N·ε_max^r`. 독립성·ε 값 자체는 외부 입력이다(§11-3). ∎

**P7 (fail-safe 방향 전수표).** 모든 실패 경로의 종착 판정 — PASS로 끝나는 실패 경로가 없음을 전수 확인:

| # | 실패 경로 | 판정 |
|---|---|---|
| 1 | JSON/스키마/정본화/부동소수점/미선언 키, seq 결손·중복, event_id 중복 | REJECT |
| 2 | 서명 불일치·미등록 키 (이벤트·검증자) | REJECT |
| 3 | 커버링 사각지대·중복 소속·잘못된 import 선언 | REJECT |
| 4 | 규칙 문법·타입·게이트(◯/중첩/교차 슬라이스/property 불일치) | REJECT |
| 5 | lamport 역전, 인용 κ 역행 | FAIL |
| 6 | 타 슬라이스 쓰기, 도메인 위반값, import 값 불일치 | FAIL |
| 7 | 격리 위반 (타 슬라이스 이벤트가 투영 변경) | FAIL |
| 8 | 주장 해시 ≠ 투영 해시 (bisim 분기) | FAIL |
| 9 | 정합 위반 (도메인 밖 값 존재 시점) | FAIL |
| 10 | ALWAYS 위반 / UNTIL의 P 선붕괴 / 지평 소진 | FAIL |
| 11 | crash 후 이벤트, 생존 슬라이스 비정합 | FAIL |
| 12 | 검증자 수 미달·중복·자기검증·ε 부재 | FAIL |
| 13 | liveness/temporal 지평 미도달 | INCONCLUSIVE |
| 14 | 전건 실패로 미실행된 후속 검사 | NOT_EVALUATED (집계는 이미 REJECT/FAIL) |
| 15 | envelope 서명 불능 | 산출물 부재 (무언 PASS 불가) |

---

## §6. SfOutputs 필드 ↔ 수학 객체 매핑

v4 §2.2 인터페이스는 유지하고, v4.2에서 **추가만** 한다(기존 필드 제거·형 변경 없음).

| 필드 (v4 §2.2) | 생산 기능 | 수학 객체 |
|---|---|---|
| `local_pass` | §4.2 | `overall_verdict == PASS` 파생 boolean |
| `global_proof_ref` | F14 | `"sf.global-envelope/v0#" + c_N` |
| `bisimulation_trace_id` | 입력 passthrough | `TraceHeader.trace_id` |
| `bisimulation_engine` | 상수 | `"Zaichyk-2026"` |
| `property_set` / `regulatory_map` | 상수 passthrough | cat12 verbatim 3요소. **regulatory_map은 수학 객체가 아님** — 평가 라벨이며 `is_compliance_promise: false`가 동반 (scope §2.2) |
| `bisimulation_witness.*` | F9 | STEP 1–5 대응은 F9 정의 참조. `mode`는 header 선언값 |
| `causal_isolation.isolation_violations` | F8 | 위반 카운트 |
| `failure_containment.*` | F12 | `{failed_agent, holds, surviving_slices_coherent, …}` |
| `probabilistic_coherence.{epsilon_max, r, bound}` | F13 | `ε_max`, r, `ε_max^r` (Example 5.26 호환) |
| `role_envelope_ref` | 입력 passthrough | mock v0 4필드 (12-1-0 placeholder) |
| `global_envelope` | F14 | `{schema, session_id, ts_ns}` (+v4.2: `final_chain_hash, envelope_sig, spec_version`) |

**v4.2 추가 필드** (모두 additive): `overall_verdict`, `safety{}`, `liveness{}`, `temporal{}` (F11), `assumption_checks: {s1, s3, covering, isolation: 각 {ok, violations[]}}` (F4–F6·F8), `bisimulation_witness.per_slice{}` (F9), `probabilistic_coherence.{trace_bound, n_events, assumptions}` (F13), `determinism: {spec_version: "sf.math-spec/1.0", config_hash}`.

---

## §7. 워크드 예제 (손계산 완결 — 단위 테스트 fixture의 원본)

**설정**: 에이전트 A·B·C, 슬라이스 `sA={x}, sB={y}, sC={cy,z}`, import 선언 `D={(y→cy)}`, `init = {x:0, y:0, cy:0, z:1}` (전 키 `int_range` 적정).

**이벤트** (표기: id: 에이전트#seq, lamport, op):

| id | 에이전트#seq | lamport | op | κ 순위 |
|---|---|---|---|---|
| e1 | A#1 | 1 | write `{x:1}` | 1 — (1,"A",1) |
| e2 | B#1 | 1 | write `{y:5}` | 2 — (1,"B",1) |
| e3 | A#2 | 2 | write `{x:2}` | 3 — (2,"A",2) |
| e4 | C#1 | 2 | import `{cy:5}` cite(e2, y) | 4 — (2,"C",1) |
| e5 | C#2 | 3 | write `{z:6}` | 5 — (3,"C",2) |

**F5**: seq 조밀 ✓, 에이전트별 lamport 강증가 ✓, `κ(e2)=2위 < κ(e4)=4위` ∧ `lamport(e4)=2 > lamport(e2)=1` ✓ → s3_ok.
**F6**: 전 쓰기 자기 슬라이스 ✓, e4 인용값 `e2.writes[y]=5 = e4.writes[cy]=5` ✓ → s1_ok.
**F7 재생**: σ₁={x:1,y:0,cy:0,z:1} → σ₂={x:1,y:5,·} → σ₃={x:2,y:5,cy:0,z:1} → σ₄={·,cy:5,z:1} → σ₅={x:2,y:5,cy:5,z:6}.
**F8**: π_A는 j=2,4,5에서 불변(타 슬라이스 이벤트) ✓ — 전 슬라이스 위반 0.
**F9**: `compress(P_A) = [{x:0},{x:1},{x:2}]`; A의 주장열 `[H({x:0}), H({x:1}), H({x:2})]` 일치 → match. C도 `[{cy:0,z:1},{cy:5,z:1},{cy:5,z:6}]` 일치. `time_lag_steps = κidx(e4)−κidx(e2) = 4−2 = 2`.
**F11 규칙**:

| 규칙 | 정의 | 판정 | 근거 |
|---|---|---|---|
| R1 (sA, safety) | ALWAYS(x ≤ 2) | **PASS** | p₀=0, p₁=1, p₂=2 전부 충족 |
| R2 (sB, liveness) | EVENTUALLY_K(y ≥ 5, k=2) | **PASS** (witness e2) | m=0: 0✗ → m=1: 5✓ |
| R3 (sC, temporal) | UNTIL_K(z=1, cy=5, k=3) | **PASS** (witness e4) | m=0: Q✗·P✓ → m=1: Q✓ |
| R4 (sC, liveness) | EVENTUALLY_K(z ≥ 10, k=5) | **INCONCLUSIVE** {k:5, seen:2} | z: 1,1,6 전부 <10, M=2 < 5 |

**집계**: FAIL 없음, INCONCLUSIVE 1건 → `overall_verdict = INCONCLUSIVE`, `local_pass = false`. *(boolean만 있었다면 R4를 FAIL로 왜곡하거나 PASS로 과대주장해야 했다 — 3치 판정의 존재 이유.)*

**위반 주입 4종** (breaking test·WU-72의 원본):

| 변형 | 걸리는 기능 | 판정 |
|---|---|---|
| V1: e2를 `write {x:9}`로 | F6-A1 (sliceOf(x)=sA ≠ sB) | FAIL, G7+ NOT_EVALUATED |
| V2: e4 인용값은 5인데 `{cy:7}` 기록 | F6-A3 충실성 | FAIL |
| V3: e4의 lamport를 1로 | F5-O2 (`lamport(e4) ≯ lamport(e2)`) | FAIL |
| V4: e3 payload 1바이트 변조 (서명 유지) | F2 | REJECT |

---

## §8. 결정론 규범 (감사자 replay의 바이트 동일성 보장)

1. 벽시계·난수 판독 금지. 출력의 `ts_ns`는 입력 header/이벤트에서 온 값만 복사.
2. 모든 map 순회는 JCS 키 순서, 모든 이벤트 순회는 κ 순서. 그 외 순회 순서에 의존하는 로직 금지.
3. 상태값은 D1 정수/문자열/불리언만. 부동소수점은 입력 단계에서 REJECT.
4. 확률 연산은 정확 유리수(bigint), 출력은 올림 12 유효숫자 십진 문자열 (F13).
5. 정렬은 전순서 κ로만 — 동률이 원천 불가능하므로 stable/unstable 구분 무의미.
6. 출력 직렬화는 `JCS(EnvelopeDoc)` 단일 경로.
7. 명세 버전 `"sf.math-spec/1.0"`을 envelope에 박제 — 본 문서가 바뀌면 버전을 올리고, 버전이 다른 재검증 결과는 비교 대상이 아니다.

---

## §9. 복잡도 요약

| 기능 | 시간 | 공간 |
|---|---|---|
| F1–F3, F5, F6 | O(N log N) (정렬 지배) | O(N) |
| F7 | O(N·K_max) | O(|K| + N·|S|) 해시열 |
| F8 | O(N·|S|) (+재계산 O(N·|S|·K_max)) | O(1) 추가 |
| F9 | O(N) | O(N) |
| F10 | O(|K| + Σ|writes|) | O(1) 추가 |
| F11 | O(Σ_rules |T^scope|·|AST|) + prefix 재생 | O(K_max) |
| F12 | O((N−c)·K_max) | O(1) 추가 |
| F13 | O(N·r) | O(1) 추가 |
| F14 | O(N) | O(1) 추가 |
| **전체** | **O(N·(|S| + K_max + r) + Σ_rules |T^scope|·|AST|)** — N=11,325 규모에서 초 단위 | O(N·|S|) |

---

## §10. 인증서가 말하는 것 / 말하지 않는 것 (최종 진술문)

`overall_verdict = PASS`인 envelope의 정확한 의미:

> "**입력된 서명 로그가 기술하는 단 하나의 실행**에 대해: 모든 이벤트가 진본이고(F2), 모든 키가 검사 범위 안에 있으며(F4), 커밋 순서와 인과가 일관되고(F5), 모든 쓰기가 자기 슬라이스에 갇혔고(F6·F8), 각 에이전트가 주장한 로컬 상태열이 전역 재생의 투영과 stuttering bisimulation 관계이며(F9, SHA-256 충돌저항 가정), 전역 상태가 전 시점 온톨로지에 유효했고(F10), 등록된 모든 safety 규칙이 창 전체에서 성립했으며(F11), 그 결과 커버링에 의해 전역 conjunction 불변식이 전 시점 성립했다(P5). liveness/temporal 규칙은 각자의 지평 안에서 PASS했다. [probabilistic 모드] 이상의 판정은 검증자 독립 가정 하에 확률 ≤ trace_bound로만 오류일 수 있다."

이 문장에 등장하지 않는 어떤 것도 인증서는 주장하지 않는다. 비주장의 구체 목록이 §11이다.

---

## §11. 배제 목록 — 본 명세가 **의도적으로 하지 않는 것**

각 항목은 "모호해서 뺀 것"이며, 어중간하게 구현하는 것을 금지한다.

1. **비한정 liveness (무한 지평 F p)** — 유한 기록에서 원리적 판정 불가. 대체물: 지평 k의 3치 판정(§2.4). "언젠가는"을 약속하는 출력 필드는 존재하지 않는다.
2. **분포 수준 확률 bisimulation** — 단일 기록 궤적에서 분포 동치 판정 불가. 대체물: 항등 coupling 검사 + 탈출 확률 상계(F13).
3. **검증자 독립성의 내부 증명** — 시스템이 자기 검증자들의 담합 부재를 스스로 증명할 수 없음. 외부 서명 config의 **가정 입력**으로만 취급하며 인증서에 `EXTERNAL_UNVERIFIED`로 명기. (12-5-10 담합 측정과의 순환 참조 차단 — scope §2.4.)
4. **cross-ontology 등가성** — Zaichyk §7.2 Limitations 그대로 미해결. 온톨로지 버전이 다른 두 기록의 비교는 REJECT.
5. **중첩 시간 연산자 (G F p 등 recurring obligation)** — v1 문법에서 배제. 추가 시 명세 버전 상향 필수.
6. **교차 슬라이스 규칙·직접 교차 읽기** — 규칙은 단일 슬라이스 범위(§2.2-3), 데이터 흐름은 선언된 import 이벤트로만(D2). 전역 성질은 P5의 lift로만 획득.
7. **벽시계 실시간 보장** — `ts_ns`는 판정에 불사용. "k초 내" 류의 보장은 존재하지 않고 "관련 이벤트 k개 내"만 존재.
8. **Claim B (미래 전체·시스템 전체의 영구 보장)** — 인증서는 기록된 창 1개에 대한 사후 판정. Zaichyk 정리의 일반 진리성은 본 verifier의 검증 대상이 아니라 참조 문헌이다.
9. **compliance 약속** — `regulatory_map`은 평가 라벨 (scope §2.2, `is_compliance_promise: false`).
10. **에이전트 내부 연산의 정당성** — verifier는 "무엇을 썼는가"를 검사하지 "왜 그렇게 계산했는가"를 검사하지 않는다. 후자를 원하면 그 계산 규칙을 §2 문법으로 표현 가능한 범위에서 규칙으로 등록해야 한다(예: cmp2로 ALWAYS(z ≥ cy); `z = cy+1` 같은 산술 관계식은 v1 문법에 없다 — 산술 확장은 명세 버전 상향 항목).

---

## §12. 변경 이력 및 계획서와의 차이

| 항목 | 내용 |
|---|---|
| v1.0 (2026-09-10) | 최초 규범판. 이전 세션 수학 검토에서 확정한 수정 3건을 규범화: ① liveness/temporal 3치 판정 구조(§2.4, F11), ② 검사 순서 DAG 강제(§4.1, 근거 §5 P2), ③ 규칙 언어 ◯-금지 게이트(§2.2, 근거 §5 P3) |
| v1.0 정오 1 (2026-09-10) | e2e-adversarial-test-plan.md 부록 A 반영: ① P7 행 1·행 5 — seq 결손·중복을 FAIL에서 REJECT로 이동(F3-E2·E3 정의 우선: 기록 집합의 정형성 위반은 부적격), ② §2.3 T^s에서 obs=τ 이벤트 제외 명시(지평 계수의 stutter-불변성 — P3 정합, 회귀 고정 e2e M-03), ③ §11-10 예시를 v1 문법으로 표현 가능한 형태로 정정. **발행 전 정오**: sf.math-spec/1.0으로 발행된 envelope·구현이 아직 없으므로 wire 식별자 유지(§8-7의 비교 무결성 목적상 동치) |
| 계획서 v4와의 차이 | (a) §2.1 `payload: unknown` → `SfEventPayload`로 확정(D3), `local_rule`에 `scope_slice` 필드 추가(§2.1), (b) §2.2에 §6의 additive 필드 추가, (c) WU-02·WU-24 설명에 규칙 게이트·순서 DAG 명시, (d) `bisimulation_witness`를 per-slice 구조로 확장. 모두 additive — 기존 계약 파괴 없음. **2026-09-10 development-plan v4.2 패치로 반영 완료** (+ (e) standard-document 소유 WU 공백 해소, (f) 선행 작성 문서의 WU 역할 변경) |
