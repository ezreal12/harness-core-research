# SF Verifier 구현 가이드 (Implementation Guide)

> **지위**: document-plan.md §2.2 **N3** (계층 ② 규범·명세). 본 문서는 "무엇을 어느 파일에, 어떤 기술로, 어떤 순서 규칙 아래" 구현하는지를 고정한다.
> **참조 관계**: 수식·알고리즘·판정 의미론은 `math-spec.md`(§/F#/P#)에만 존재하며 본 문서는 재정의하지 않는다. 작업 순서·WU·게이트 정의는 `development-plan.md`(§/WU)에만 존재한다. 본 문서는 그 둘을 **파일 경로·코드 상수·리뷰 체크리스트**로 연결하는 접착층이다.
> **판정 어휘**: PASS / FAIL / INCONCLUSIVE / NOT_EVALUATED / REJECT — math-spec.md §4.2 의미로만 사용한다.

---

## §1. 디렉토리 트리 (전 경로 — development-plan.md §5·§6 게이트 참조 경로 누락 없음)

```
prototype/sf-verifier/
├─ package.json                      # WU-01
├─ tsconfig.json                     # WU-01 (strict)
├─ README.md                         # WU-01 (5줄) + WU-16 (MCP 활용 매핑 추가)
├─ src/
│  ├─ schema/
│  │  ├─ sf-event.schema.json       # WU-02 — math-spec D3 (sf-event/1, sf-trace/1)
│  │  └─ validator.ts               # WU-02 — F3 (Ajv 2020-12 + 규칙 게이트)
│  ├─ ontology/
│  │  └─ minimal.ts                 # WU-03 — math-spec D2 DomainPred 7술어
│  ├─ envelope/
│  │  ├─ canonical.ts               # WU-05 — F1 (JCS RFC 8785 + H_state + enc) ※ math-spec F1로 신설
│  │  ├─ ed25519.ts                 # WU-05 — F2 (이벤트·검증자·envelope 서명)
│  │  ├─ merkle.ts                  # WU-05 — F14 해시 체인 (c_0..c_N)
│  │  └─ cat13-adapter.ts           # WU-05 — sf.global-envelope/v0 placeholder (scope §2.3)
│  ├─ projection/
│  │  └─ index.ts                   # WU-10 — F7 (Definition 3.1 verbatim + Recon)
│  ├─ bisimulation/
│  │  ├─ theorem-5-13.ts            # WU-11 — F4 (assertCoveringOrThrow) + F9 (5단계)
│  │  ├─ proposition-5-4.ts         # WU-20 — F12
│  │  ├─ coherence.ts               # WU-21 — F10
│  │  ├─ isolation.ts               # WU-22 — F6 (S1·충실성 helper) + F8 (5.7)
│  │  └─ probabilistic.ts           # WU-23 — F13 (5.21 + 5.25, bigint 유리수)
│  ├─ witness/
│  │  └─ index.ts                   # WU-12 — SfOutputs 조립 (F9 witness·F11 출력·F14 참여)
│  ├─ verifier/
│  │  └─ orchestrator.ts            # WU-24 — §4.1 G0..G14 DAG + F5 + F11 dispatch (유일 조립 지점)
│  ├─ role_envelope/
│  │  └─ mock_role_envelope_v0.ts   # WU-02/05 — HANDOFF §3 4필드 placeholder (exit 33·52)
│  ├─ cat09/
│  │  └─ mapping.md                 # 문서 플랜 N10 기작성 (exit 42)
│  ├─ cat14/
│  │  └─ cross-harness-adapter.ts   # WU-17 (exit 72)
│  └─ cli.ts                        # WU-13 — JSONL → EnvelopeDoc JSON (exit 39·45 실행 경로)
├─ recipes/
│  ├─ README.md                     # 문서 플랜 N9 기작성 (exit 38 "11,325")
│  └─ sf-det-search-rescue.jsonl    # WU-04 fixture (exit 32; N=25 agent / 1,000 update)
├─ e2e/
│  ├─ scenario-1.jsonl              # WU-19
│  ├─ run.ts                        # WU-19
│  └─ fixtures/                     # e2e-adversarial-test-plan.md의 <FAMILY>-<NN>-<slug>/ 구조
├─ tests/
│  ├─ unit/                         # F1–F14 단위 검증 기준 1:1
│  ├─ integration/                  # §4.1 DAG 순서·단락(short-circuit) 검증
│  └─ regression/breaking.test.ts   # WU-72 (exit 81)
├─ docs/
│  ├─ standard-document.md          # N4 (exit 30)
│  ├─ projection-semantics.md       # N5 (exit 31)
│  ├─ failure-cases.md              # N6 (exit 35·40)
│  ├─ regulatory-mapping.md         # N7 (exit 34)
│  ├─ oss-gap.md                    # N8 (exit 73)
│  └─ v4-adversarial-verification.md  # 검증 실행 후 생성 (document-plan §2.3 — 선작성 금지)
└─ .om-results/                     # subagent 결과 (런타임 생성)
```

리포지토리 밖 (opencode 글로벌 — development-plan.md §1.1):

```
~/.config/opencode/
├─ skills/sf-bisim-verify/SKILL.md          # WU-15 (exit 74)
├─ agents/sf-bisimulation-verifier.md       # WU-40 (exit 75)
├─ opencode.jsonc                           # WU-41 (permission.task diff)
└─ .omo/rules/
   ├─ sf-bisim-injection.md                 # WU-42 (exit 76)
   └─ sf-bisim-no-compliance.md             # WU-42 (exit 77, 톤 가드 exit 63)
```

---

## §2. 3중 매핑 표 — WU ↔ 파일 ↔ math-spec 기능 ↔ 게이트 exit code

development-plan.md §3.0 DAG의 전 WU. v4.2 표기는 math-spec.md §12에서 확정한 additive 변경의 반영 위치다:
**(a)** `payload: unknown` → `SfEventPayload` 확정 + `local_rule.scope_slice` 추가(D3·§2.1) → **WU-02**,
**(b)** SfOutputs additive 필드(`overall_verdict`·`safety{}`·`liveness{}`·`temporal{}`·`assumption_checks`·`determinism`) → **WU-12**,
**(c)** 규칙 게이트·순서 DAG를 코드에 명시 → **WU-02·WU-24**,
**(d)** `bisimulation_witness.per_slice` 확장 → **WU-11·WU-12**.

| WU | 파일 | math-spec 기능 | 게이트 exit | 비고 |
|---|---|---|---|---|
| WU-00 | (없음 — 환경 검증) | — | §6 사전 6검사 | Phase 0 |
| WU-01 | package.json · tsconfig.json · README.md | — | 43 (npm test 기반) | strict 필수 |
| WU-02 | src/schema/sf-event.schema.json · validator.ts | **F3** | 43 | v4.2 **(a)(c)** — E1–E7·R1* 사유 코드 산출 |
| WU-03 | src/ontology/minimal.ts | D2 (DomainPred 7술어) | 43 | F10·F6-A2의 술어 공급원 |
| WU-04 | recipes/sf-det-search-rescue.jsonl | — (fixture) | 32 · 38 연계 | Zaichyk simulator fork |
| WU-05 | src/envelope/{canonical, ed25519, merkle, cat13-adapter}.ts | **F1 · F2 · F14** | 37 · 53 | canonical.ts는 math-spec F1로 신설 |
| WU-06 | docs/{projection-semantics, failure-cases, regulatory-mapping}.md | — (문서) | 31 · 34 · 35 · 40 | 문서 플랜 N5–N7로 기작성 → WU-06은 정합 확인으로 축소 |
| WU-10 | src/projection/index.ts | **F7** | 44 | Definition 3.1 verbatim |
| WU-11 | src/bisimulation/theorem-5-13.ts | **F4 · F9** | 45 · 83 | v4.2 **(d)** |
| WU-12 | src/witness/index.ts | F9 witness · **F11 출력** · F14 참여 | 45 · 51 | v4.2 **(b)(d)** |
| WU-13 | src/cli.ts | **F14** (실행 진입점) | 39 · 45 | JSONL → JSON |
| (WU-14) | — | — | — | **의도적 제외** (v3 phantom — development-plan §3.0) |
| WU-20 | src/bisimulation/proposition-5-4.ts | **F12** | 46 · 83 | |
| WU-21 | src/bisimulation/coherence.ts | **F10** | 47 · 83 | |
| WU-22 | src/bisimulation/isolation.ts | **F6 · F8** | 48 · 83 | F6은 파일 동거, 호출은 WU-24 |
| WU-23 | src/bisimulation/probabilistic.ts | **F13** | 49 · 50 | bigint 유리수 |
| WU-24 | src/verifier/orchestrator.ts | **F5 · F11 dispatch · §4.1 DAG** | 39 | v4.2 **(c)** — 유일 조립 지점 |
| WU-30 | (게이트) | — | **30–53 전체** | Phase 1 gate |
| WU-15 | ~/.config/opencode/skills/sf-bisim-verify/SKILL.md | — | 74 | |
| WU-16 | README.md (MCP 매핑 추가) | — | — (§1.9 매핑) | |
| WU-17 | src/cat09/mapping.md · src/cat14/cross-harness-adapter.ts | — | 42 · 72 | cat09는 N10 기작성 |
| WU-18 | docs/oss-gap.md | — | 73 | N8 기작성 → 정합 확인 |
| WU-19 | e2e/scenario-1.jsonl · run.ts · fixtures/ | ③ 검증 | 39 연계 | e2e-adversarial-test-plan.md 이행 |
| WU-40 | ~/.config/opencode/agents/sf-bisimulation-verifier.md | — | 75 | |
| WU-41 | ~/.config/opencode/opencode.jsonc | — | — | permission.task diff |
| WU-42 | ~/.config/opencode/.omo/rules/*.md 2건 | — | 63 · 76 · 77 | |
| WU-50 | (게이트) | — | **60–77 전체** | Phase 2 gate + subagent 1회 |
| WU-70 | tests/ cross-subagent | ③ | — | read-only 검증 |
| WU-71 | 1000-updates stress | ③ | 80 연계 | recipes fixture 사용 |
| WU-72 | tests/regression/breaking.test.ts | ③ (B-계열 변이) | 81 | |
| WU-73 | README/SUMMARY/HANDOFF 동기화 | — | 82 | |
| WU-80 | (게이트) | — | **80–83 전체** | Phase 4 gate |

---

## §3. 기술 선택과 사유

| 선택 | 사유 | 대안 기각 이유 |
|---|---|---|
| **TypeScript 5.x, `strict: true`** | SfInputs/SfOutputs 계약(development-plan §2)이 타입으로 고정됨. null 경로 제거는 math-spec "총함수" 정책의 코드 대응물 | 비-strict: 판정 어휘의 암묵 undefined 유입 |
| **Node ≥ 22.6** | 게이트 §6.2가 `node --experimental-strip-types src/...`를 verbatim 실행 (exit 44·45) | 구버전: 게이트 명령 자체가 실행 불가 |
| **jest** | 게이트의 `npm test -- --coverage --coverageThreshold='{"global":{"lines":85,"branches":75}}'` 문법이 jest CLI verbatim (exit 43·80) | vitest: threshold 플래그 문법 불일치 → 게이트 수정 필요 |
| **Ajv (2020-12 draft)** | development-plan WU-02 verbatim 지정. F3의 E1 스키마 검사 | 자체 스키마 검사기: 스펙 준수 검증 비용이 이득을 초과 |
| **@noble/ed25519** | 무의존(supply-chain 최소)·감사 이력·동기 API로 F2/F14 결정론 유지 | node:crypto Ed25519: 플랫폼별 KeyObject 직렬화 편차 관리 비용 |
| **JCS(RFC 8785) 자체 구현** (`canonical.ts`) | math-spec D1이 상태값을 정수(\|n\| ≤ 2^53−1)·문자열·불리언으로 제한 → RFC의 부동소수점 직렬화 분기가 **도달 불가능** → 구현이 짧고 test vector로 전수 검증 가능 (F1 단위 기준) | npm `canonicalize`: 의존 추가 + 부동소수점 경로를 실어오는데 그 경로는 금지 대상 |
| **확률 연산 bigint 유리수 자체 구현** | math-spec F13·§8-4: 정확 유리수 + 올림 12 유효숫자 출력. IEEE754 `Math.pow`는 플랫폼 간 결정론 미보장 | number 연산: 결정론 규범 §8-4 위반, Example 5.26 (8×10⁻⁶) 정확 재현 불가 |

---

## §4. 사유 코드 레지스트리 (canonical enum)

**이 레지스트리가 `expected.json`(e2e fixture 기대값)과 구현이 공유하는 유일한 어휘다.** 문자열을 코드에 하드코딩하지 않고 반드시 이 상수를 import한다. 코드 추가·의미 변경은 math-spec 개정(버전 상향)과 동시에만 한다.

```typescript
// src/verifier/reason-codes.ts — math-spec.md의 명명을 코드 상수로 고정
export const ReasonCode = {
  // ── REJECT 계열 (E-class: 증거 부적격 — math-spec F3·F4·F2, P7 행 1–4) ──
  E1_SCHEMA:            "E1",   // JSON 파싱 실패 / JSON Schema(2020-12) 부적합 / 정본화 불가(부동소수점 포함)
  E2_ID_DUP:            "E2",   // event_id 중복 또는 (agent_id, seq) 중복
  E3_SEQ_GAP:           "E3",   // 에이전트별 seq 비조밀 (빠짐·건너뜀)
  E4_SLICE_OWNER:       "E4",   // slice_id ≠ agent의 소유 슬라이스
  E5_KIND_SHAPE:        "E5",   // kind 제약 위반 (crash/noop에 writes≠{}, import⇎cite, import 다중 쓰기)
  E6_VALUE_DOMAIN_TYPE: "E6",   // D1 값 제약 위반 / 미선언 키 등장
  E7_MODE_MISMATCH:     "E7",   // mode와 validators 필드 존재 불일치
  R1A_RULE_GRAMMAR:     "R1a",  // 규칙 AST 문법 위반 (§2.1)
  R1B_RULE_TYPE:        "R1b",  // 규칙 타입 규칙 위반 (lt/le/gt/ge 비정수 등)
  R1C_RULE_PROPERTY:    "R1c",  // property ↔ 최상위 연산자 불일치
  R1D_RULE_CROSS_SLICE: "R1d",  // 교차 슬라이스 키 참조 (§2.2-3)
  R1E_RULE_NESTING:     "R1e",  // 시간 연산자 중첩 (§2.2-1)
  R1F_RULE_EMPTY_ARGS:  "R1f",  // and/or 빈 args
  COV1_UNCOVERED_KEY:   "COV1", // 어느 슬라이스에도 미소속 키 (F4)
  COV2_DUP_KEY:         "COV2", // 두 슬라이스에 중복 소속
  COV3_INIT_INCOMPLETE: "COV3", // dom(init) ≠ K
  COV4_BAD_IMPORT_DECL: "COV4", // import 선언 오류 (미선언 키·동일 슬라이스 간선)
  SIG1_EVENT_SIG:       "SIG1", // 이벤트 서명 불일치 / 미등록 에이전트 키 (F2)
  SIG2_VALIDATOR_SIG:   "SIG2", // 검증자 서명 암호학적 불일치 / 미등록 검증자 키 (F2)

  // ── FAIL 계열 (가정·성질의 확정 위반 — P7 행 5–12) ──
  O1_LAMPORT_MONOTONE:  "O1",   // 동일 에이전트 lamport 비강증가 (F5)
  O2_CITE_CAUSALITY:    "O2",   // 인용 인과 위반 (κ 역행 또는 lamport(e) ≤ lamport(e′))
  O3_POSTHUMOUS:        "O3",   // crash 이후 동일 에이전트 이벤트 (POSTHUMOUS_EVENT)
  A1_FOREIGN_WRITE:     "A1",   // 타 슬라이스 키 쓰기 (F6, S1)
  A2_DOMAIN_VIOLATION:  "A2",   // 도메인 술어 위반값 쓰기 (F6, S1 ontology-valid)
  A3_IMPORT_FIDELITY:   "A3",   // 인용값 ≠ 원본값 / 인용 대상 미발견 / content_hash 불일치 (F6)
  ISO1_ISOLATION:       "ISO1", // 타 슬라이스 이벤트가 투영 변경 (F8, Theorem 5.7)
  BISIM1_DIVERGENCE:    "BISIM1", // state_after_hash ≠ 투영 해시 (F9, Theorem 5.13)
  COH1_STATE_INVALID:   "COH1", // 어느 시점 σ_j에 도메인 밖 값 존재 (F10, Theorem 5.2)
  CONTAIN1_POSTHUMOUS:  "CONTAIN1", // F12-C1 — O3의 containment 관점 재표면화
  CONTAIN2_SURVIVOR:    "CONTAIN2", // 생존 슬라이스 비정합 (F12-C2, Proposition 5.4)
  PROB1_COUNT:          "PROB1", // 유효 검증자 수 < r (F13-V1)
  PROB2_DUP_VALIDATOR:  "PROB2", // validator_id 중복 (F13-V1)
  PROB3_SELF_VALIDATE:  "PROB3", // 자기 검증 (F13-V2)
  PROB4_SIG_SHORTFALL:  "PROB4", // 암호학적으로 유효한 검증 서명이 r명 미만 (F13-V3)
  PROB5_EPSILON_MISSING:"PROB5", // 검증자 ε 미등록 (F13-V3)
  RULE_SAFETY:          "RULE_SAFETY",   // ALWAYS 위반 (§2.4)
  RULE_PBROKEN:         "RULE_PBROKEN",  // UNTIL_K에서 Q 전에 P 붕괴 (P_BROKEN_BEFORE_Q)
  RULE_HORIZON:         "RULE_HORIZON",  // 지평 k 소진, Q 미발생 (HORIZON_EXHAUSTED)

  // ── INCONCLUSIVE 계열 (판단 유보 — P7 행 13) ──
  HORIZON_NOT_REACHED:  "HORIZON_NOT_REACHED", // seen < k (§2.4; note: "AGENT_CRASHED" 부가 가능)
} as const;
export type ReasonCode = typeof ReasonCode[keyof typeof ReasonCode];
```

경계 주석 — SIG2 vs PROB4: 검증자 서명의 **바이트 위조·미등록 키**는 증거 자체의 부적격(REJECT, F2)이고, 서명들은 각각 유효하나 **유효 서명 수가 r 미만**으로 남는 것은 배치 가정 위반(FAIL, F13)이다. math-spec F2 오류 방향·F13 전건의 경계와 일치.

---

## §5. 모듈 의존 방향 규칙 (위반 금지)

```
schema      ← (없음)
canonical   ← (없음)
ontology    ← schema
projection  ← ontology · canonical
bisimulation/* ← projection            (theorem-5-13, proposition-5-4, coherence, isolation, probabilistic)
witness     ← bisimulation
verifier/orchestrator ← 전부           (유일한 조립 지점)
cli         ← verifier
role_envelope · cat13-adapter · cat14  = leaf placeholder (다른 모듈이 참조만)
```

- **순환 금지.** 상향 화살표 역행 import 발견 = 리뷰 반려.
- **orchestrator 외부에서 검사 함수 직접 호출 금지.** `bisimulation/*`·`isolation`·`coherence`의 검사 진입 함수는 orchestrator만 import한다. 이는 math-spec §4.1의 순서 DAG(G0..G14)를 코드 수준에서 강제하는 장치다 — 전건(F5·F6·F8) 없이 F9를 단독 호출하면 §5 P2의 동치가 깨져 **틀린 PASS**가 가능해진다(수정사항 2의 구현 형태). 강제 수단: eslint `no-restricted-imports` + 검사 함수 export를 `internalChecks` 네임스페이스로 한정.
- 테스트 코드는 예외적으로 개별 검사 함수를 직접 호출할 수 있으나(단위 검증 기준 실행), **전건 위배 입력에 대한 호출은 P2 동치 밖임을 테스트 이름에 명시**한다.

---

## §6. 결정론 PR 체크리스트 (math-spec §8의 7규칙 → 리뷰 체크박스)

- [ ] 벽시계·난수 판독 없음. `ts_ns`는 입력에서 복사만 (§8-1)
- [ ] 모든 map 순회 = JCS 키 순서, 모든 이벤트 순회 = κ 순서 (§8-2)
- [ ] 상태값 경로에 number 소수 없음 — 정수·문자열·불리언만 (§8-3)
- [ ] 확률 연산 = bigint 유리수, 출력 = 올림 12 유효숫자 십진 문자열 (§8-4)
- [ ] 정렬 = κ 전순서만 (§8-5)
- [ ] 출력 직렬화 = `JCS(EnvelopeDoc)` 단일 경로 (§8-6)
- [ ] `"sf.math-spec/1.0"` 버전이 envelope에 박제 (§8-7)
- [ ] **금지 API 미사용**: `Date.now()` · `new Date()` · `Math.random()` · `Math.pow`(확률 경로) · `parseFloat` · number 나눗셈으로 확률 계산 · `Object.keys` 순서 의존 로직 · 비정본 `JSON.stringify` 출력 경로
- [ ] 동일 입력 2회 실행 diff 없음 (게이트 exit 39 로컬 재현)

CI에는 금지 API grep 단계를 두고, 검출 시 게이트 이전에 실패시킨다.

---

## §7. 모듈별 done 정의

각 모듈의 done = **① math-spec 해당 F의 "단위 검증 기준" 통과 + ② 대응 게이트 exit code 통과 + ③ e2e-adversarial-test-plan.md 해당 fixture green**. 셋 중 하나라도 미충족이면 done이 아니다.

| 모듈 (파일) | ① 단위 기준 (math-spec) | ② 게이트 exit | ③ e2e fixture |
|---|---|---|---|
| canonical.ts | F1 (RFC 8785 vector, 키 순서 불변, float 예외) | 39 간접 | M-계열 (JCS 순서 메타모픽) |
| ed25519.ts | F2 (정상/변조/타키 3종) | 39 간접 | A-계열 서명 변조 (REJECT: SIG1·SIG2) |
| validator.ts | F3 (E1–E7·R1 위반 fixture 8종) | 43 | A-계열 적격성 · 악성 규칙 |
| minimal.ts | D2 술어 총함수성 | 43 | C-계열 자기 슬라이스 오염 (A2 경유) |
| projection/index.ts | F7 (§7 손계산 일치, 2회 실행 동일) | 44 | S-01 golden |
| theorem-5-13.ts | F4 (사각지대 REJECT) + F9 (match/변조 검출) | 45 · 83 | S-01 · A-계열 BISIM1 |
| coherence.ts | F10 (init 위반 → violation_times=[0]) | 47 · 83 | A-계열 COH1 |
| isolation.ts | F6 (3종 FAIL) + F8 (merge 버그 검출) | 48 · 83 | A-계열 A1·A3 · B-계열 변이 |
| proposition-5-4.ts | F12 (crash fixture holds + degraded 목록) | 46 · 83 | S-계열 crash · A-계열 O3 |
| probabilistic.ts | F13 (Example 5.26 정확 재현, V1 FAIL) | 49 · 50 | A-계열 PROB1–5 |
| witness/index.ts | §6 매핑 전 필드 존재 | 45 · 51 | 전 fixture expected.json 대조 |
| orchestrator.ts | §4.1 단락 규칙 (NOT_EVALUATED 범위) | 39 | A-계열의 NOT_EVALUATED 단언 |
| cli.ts | F14 (2회 바이트 동일, 1바이트 변조 검출) | 39 · 45 | M-계열 결정론 |

---

## §8. 코딩 컨벤션 요약

- **주변 코드 톤 준수**: 기존 파일의 명명·주석 밀도를 따른다. 주석은 코드가 표현 못 하는 **제약 명시용만** — math-spec 조항 번호 인용(`// math-spec F9: 전건 F5·F6·F8 필요`)이 유일하게 권장되는 주석 유형.
- **파일당 단일 책임**: §1 트리의 파일 = math-spec 기능 경계. 기능 2개를 한 파일에 합치지 않는다 (isolation.ts의 F6+F8 동거는 math-spec가 명시한 예외).
- **사유 코드는 §4 레지스트리 import만** — 문자열 리터럴 재작성 금지.
- **throw는 E-class 경로만**: FAIL/INCONCLUSIVE는 값으로 반환한다 (판정은 데이터, 예외는 부적격).
- 테스트 이름은 `F#_<코드>_<기대판정>` 형식 (예: `F6_A3_FAIL_import_fidelity`).

| 일자 | 변경 |
|---|---|
| 2026-09-10 | v1.0 — 최초 작성 (document-plan.md N3) |
