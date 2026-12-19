# 개발 문서 플랜 (Document Plan) — 실제 개발에 필요한 문서 목록

> **버전**: v1.0 (2026-09-10)
> **지위**: 제3의 플랜 문서. `development-plan.md`(작업 순서·WU·게이트)와 `math-spec.md`(수학·로직 규범)가 "무엇을 어떤 순서로, 어떤 수식으로"를 다룬다면, 본 문서는 **"개발을 시작·진행·검증하는 데 필요한 문서 전체의 목록·역할·요구사항·상태"**를 관리한다.
> **핵심 산출물**: 본 목록 중 최우선 문서는 **E2E 적대적 검증 테스트 플랜**(`docs/e2e-adversarial-test-plan.md`)이다 — 구현된 프로젝트가 실제로 유효하게 동작하는지를 공격자 관점으로 검증하는 테스트 케이스·시나리오 전체를 담는다.

---

## §1. 문서 3계층 지도

```
계층 ①  전략·맥락  — 왜 이 프로젝트인가, 범위는 어디까지인가
계층 ②  규범·명세  — 정확히 무엇을 어떻게 만드는가 (단일 출처)
계층 ③  검증·검수  — 만든 것이 유효함을 어떻게 증명하는가
```

**단일 출처(single source of truth) 규칙**: 수식·알고리즘·판정 의미론의 정의는 `math-spec.md`에만 존재한다. 다른 모든 문서는 `math-spec.md §·F·P 번호`로 **참조만** 하고 재정의하지 않는다. 작업 순서·WU·게이트의 정의는 `development-plan.md`에만 존재한다. 중복 서술이 발견되면 참조로 교체하는 것이 수정 규칙이다.

**위치 규칙**:
- `docs/` (프로젝트 루트) = 계획·규범·검증 플랜 (개발 전·중 참조 문서)
- `prototype/sf-verifier/docs/`, `recipes/`, `src/` 하위 = **게이트가 존재·문자열을 검사하는 산출물 문서** (development-plan.md §6의 exit code가 경로를 고정)

---

## §2. 문서 전체 목록

### 2.1 기존 문서 (13건 — 완료, 본 플랜 이전 작성)

| 파일 | 계층 | 역할 |
|---|---|---|
| `README.md` | ① | 프로젝트 신원·점수·의존 그래프 |
| `SUMMARY.md` | ① | 5줄 요약 + A/B 축 정당화 |
| `HANDOFF.md` | ① | 인수인계: 읽기 순서·다음 액션·미해결 질문 |
| `scope.md` | ① | 범위/범위 밖/완료 기준/리스크/톤 가드 |
| `research/manifest-entry.md` | ① | 매니페스트 JSON 원문 사본 |
| `research/per-project-assessment.md` | ① | 영문 assessment 원문 + 해설 |
| `research/project-description.md` | ① | cat12.json 프로젝트 해설 원문 |
| `research/concept-description.md` | ① | 개념 해설 |
| `research/cat-meta-snippet.md` | ① | 카테고리 메타 발췌 |
| `research/cat-feasibility-verdict.md` | ① | 개발 가능성 분류(D) 판정 근거 |
| `docs/development-plan.md` | ② | 작업 계획 v4.1: WU DAG·게이트·리스크 매핑 |
| `docs/math-spec.md` | ② | **수학·로직 규범 v1.0**: D1–D9, F1–F14, P1–P7, 3치 판정 |
| `docs/chat-backup-2026-09-10.md` | — | 세션 대화 원문 백업 (개발 문서 아님) |

### 2.2 신규 작성 문서 (10건 — 본 플랜으로 작성)

| # | 파일 | 계층 | 역할 (한 줄) | 소비처 (WU/게이트) |
|---|---|---|---|---|
| N1 | `docs/document-plan.md` | — | 본 문서. 문서 목록·요구사항·상태 관리 | 전 WU 공통 |
| N2 | `docs/e2e-adversarial-test-plan.md` | ③ | **E2E 적대적 검증 테스트 플랜**: 공격자 모델, 시나리오 카탈로그, 기대 판정, 커버리지 매트릭스, 변이(mutation) 킬 리스트 | WU-19·70·71·72, 게이트 exit 39·80·81 |
| N3 | `docs/implementation-guide.md` | ② | 구현 가이드: 디렉토리 구조, WU→파일 매핑, 기술 선택, 사유 코드 레지스트리, 결정론 체크리스트, 모듈별 done 정의 | WU-01..24 전체 |
| N4 | `prototype/sf-verifier/docs/standard-document.md` | ② | 표준 문서 초안: manifest 4필드 규범, 버전 레지스트리, 적합성 등급, replay 계약 | scope §3.1 ①, 게이트 exit 30 |
| N5 | `prototype/sf-verifier/docs/projection-semantics.md` | ② | projection semantics: 등가성이 성립하는 가정 전체와 위배 시 결과 | scope §3.1 ②, 게이트 exit 31 |
| N6 | `prototype/sf-verifier/docs/failure-cases.md` | ② | 장애 케이스: crash/유실/파티션의 모델 내 표현과 보장 약화의 정량 지표 | scope §3.2 ①·§3.3 ②, 게이트 exit 35·40 |
| N7 | `prototype/sf-verifier/docs/regulatory-mapping.md` | ① | 규제 매핑 **평가**: EU AI Act·SOC2·ISO 42001 통제 항목 ↔ 산출물 | scope §3.1 ⑤, 게이트 exit 34 |
| N8 | `prototype/sf-verifier/docs/oss-gap.md` | ① | OSS 부재 영역 정리: 경쟁 구도 5종과 본 프로젝트가 채우는 칸 | scope §1.4, 게이트 exit 73 |
| N9 | `prototype/sf-verifier/recipes/README.md` | ③ | Zaichyk 실험 설정 발췌(250-agent / 11,325 update) + 축소 재현 fixture 규칙 | scope §3.2 ④, 게이트 exit 38 |
| N10 | `prototype/sf-verifier/src/cat09/mapping.md` | ① | cat09 결합: EU AI Act 감사 정형 증거로서의 평가 위치 | scope §3.3 ④, 게이트 exit 42 |

### 2.3 구현 중 생성 (본 플랜에서 작성하지 않음 — 사유 명시)

| 파일 | 생성 시점 | 작성하지 않는 사유 |
|---|---|---|
| `prototype/sf-verifier/docs/v4-adversarial-verification.md` | 검증 실행 후 | 검증 *결과* 기록물 — 실행 전 작성은 위조 |
| `.om-results/*.md` | subagent 호출 후 | 런타임 산출물 |
| coverage 리포트 | 테스트 실행 후 | 실행 산출물 |
| `e2e/fixtures/**` (trace.jsonl·expected.json) | WU-19 구현 시 | 코드 산출물 — N2가 그 **명세**를 담당 |

---

## §3. 문서별 요구사항 (필수 포함 / 금지 / 게이트 문자열)

### N2 `docs/e2e-adversarial-test-plan.md` — 최우선

**필수 포함**:
1. **검증 철학**: verifier는 판정자다. 판정자를 검증하려면 ① 참인 사건(PASS 나와야 함), ② 위증 사건(정확한 사유로 FAIL/REJECT 나와야 함), ③ 미완 사건(INCONCLUSIVE 나와야 함), ④ 판정자 자체 결함(변이 테스트로 탐지)을 모두 들이민다.
2. **공격자 모델 6종**: 위조 에이전트(자기 키 보유) / 외부 변조자(키 없음, 파일 접근) / 담합 집단 / 악성 규칙 작성자 / 악성 검증자(probabilistic) / 결함 구현(verifier 버그).
3. **시나리오 패밀리**: S(정상 경로) · A(적대 변조) · C(담합·미묘 경계) · M(메타모픽·결정론) · B(변이 킬 리스트). 각 시나리오는 {id, 공격 대상 주장, setup, 기대 판정(정확한 verdict + 사유 코드 + NOT_EVALUATED 범위), 근거(math-spec § 참조), 자동화 방법}을 갖는다.
4. **정직한 한계 테스트**: 설계상 잡지 *않는* 공격(math-spec §11 배제 항목)이 실제로 통과함을 **의도된 결과로** 검증하는 시나리오 — 과대 주장 방지 장치.
5. **커버리지 매트릭스**: F1–F14 × P7 실패 경로 15행 × §4.1 단락 규칙 — 전 행에 테스트 ≥ 1. 빈 행 금지.
6. **golden fixture**: math-spec §7 예제를 S-01로 그대로 인코딩 (기대값: PASS 3 + INCONCLUSIVE 1, overall INCONCLUSIVE, time_lag_steps=2).
7. **종료 기준**: 전 fixture green, 변이 킬 100%, coverage ≥ 85/75, 2회 실행 바이트 동일.

**금지**: 수식 재정의(참조만), "100% 안전" 류 표현.

### N3 `docs/implementation-guide.md`

**필수 포함**: 디렉토리 트리(development-plan §5의 파일 경로 전수), WU→파일→math-spec 기능(F#) 3중 매핑 표, 기술 선택과 사유(TypeScript strict, Node ≥ 22.6, jest — 게이트 §6.2 명령 호환, Ajv 2020-12 — WU-02 verbatim, Ed25519 라이브러리, JCS 자체 구현 — math-spec D1 제약으로 단순화됨), **사유 코드 레지스트리**(REJECT: E1–E7·R1 / FAIL: O1–O3·A1–A3·격리·bisim·정합·containment·prob 코드 전수 — math-spec 명명을 canonical enum으로 고정), 결정론 PR 체크리스트(math-spec §8의 7규칙), 모듈 의존 방향 규칙, 모듈별 done 정의(단위 검증 기준 ↔ 게이트 exit 코드).

**금지**: 알고리즘 재서술.

### N4 `standard-document.md`

**필수 포함**: manifest_template 4필드(schema/inputs/outputs/modes) 규범 서술, wire format 참조(math-spec D3: sf-trace/1·sf-event/1), 버전 레지스트리(sf.math-spec/1.0, sf.global-envelope/v0, sf-event/1, sf-trace/1 — 변경 시 상향 규칙), 적합성 등급 3단(scope §3.1/3.2/3.3과 1:1), 감사자 replay 계약(math-spec F14).
**금지**: cat13 envelope 표준 자체 정의(placeholder v0 재사용만 — scope §2.3).

### N5 `projection-semantics.md`

**필수 포함**: 등가성 성립 가정 전체 목록(S1/S2/S3, Lamport 논리 시계·벽시계 불사용, κ 전순서, 고정 온톨로지·서로소 슬라이스·커버링), **가정 위배 → 무너지는 정리 → 검출 기능 → 판정** 4열 표, Definition 3.1/3.2 ↔ math-spec D2·D7 대응표, time_lag(t′ ≤ t)의 의미.
**금지**: 수식 재정의.

### N6 `failure-cases.md`

**필수 포함**: crash / message loss / partial partition 각각의 모델 내 표현과 판정 결과, "safety는 유지·liveness는 유보 격하"의 정확한 서술, `safety_weakening` 정량 지표 정의(scope §3.3 ② 이행 — 실제로 약화되는 것이 무엇인지 정직하게), **문자열 게이트**: `Theorem 5.21`, `Proposition 5.4`, `safety_weakening` 3개 리터럴 포함(게이트 exit 35·40), Theorem 5.28(S2 실패)은 범위 외 명시.

### N7 `regulatory-mapping.md`

**필수 포함**: 머리에 `is_compliance_promise: false` 리터럴(게이트 exit 34), EU AI Act(Art.12 기록 유지 등)·SOC2·ISO 42001 통제 항목 ↔ SfOutputs 필드 매핑 표(평가 수준 3단: 증거 제공/부분/해당 없음), "평가이지 인증 아님" 반복 명시(scope §2.2·톤 가드).
**금지**: 준수 약속·인증 시사 표현 일절.

### N8 `oss-gap.md`

**필수 포함**: 5종 비교(Zaichyk reference architecture / OpenHuman / Agent Relay / A2Auth / PEDIGREE — project-description.md verbatim 근거), 기능축 gap 표(서명 로그·재생 검증·bisim witness·3치 판정·확률 상계·규제 매핑), 조사 시점 한계 명시(cat12.json 조사 기준, 재확인 필요).

### N9 `recipes/README.md`

**필수 포함**: Zaichyk 250-agent / `11,325` update 실증 발췌(출처 명기, 게이트 exit 38 문자열), 축소 재현 계획(WU-04: N=25 agents / 1,000 updates / 2 failure injection / 3 adversarial proposal)과 **축소가 타당한 이유**(Claim A 검증은 규모가 아니라 경로 커버리지 문제), fixture 파일 포맷 = math-spec D3 JSONL, fixture 생성 결정론 규칙(고정 seed, 생성 후 커밋).

### N10 `src/cat09/mapping.md`

**필수 포함**: EU AI Act `Art.12`(게이트 exit 42 문자열)·Art.14 등 감사 증거 관점의 평가 위치, cat09가 소비하는 SfOutputs 필드 명시, 평가이지 인증 아님 재명시.

---

## §4. 공통 작성 규칙 (전 문서 적용)

1. **언어**: 한국어 본문 + 영문 기술 용어·코드. 기존 문서 톤 유지.
2. **머리말**: 모든 문서는 `> 지위:` 블록으로 시작 — 무엇이며, 어떤 문서를 참조하고, 무엇을 재정의하지 않는지.
3. **톤 가드** (scope §5): compliance 약속 금지 · "100% 안전 보장" 금지 · D분류=미개척 학술 표준 프레임 유지.
4. **Claim A/B 구분**: 인증서는 기록된 실행 1건의 사후 판정(Claim A). Claim B(영구 보장)를 시사하는 문장 금지.
5. **판정 어휘 통일**: PASS / FAIL / INCONCLUSIVE / NOT_EVALUATED / REJECT — math-spec §4.2 의미로만 사용.
6. **참조 형식**: `development-plan.md §n`, `math-spec.md §n·F#·P#`, `scope.md §n` — 번호까지 명시.

---

## §5. 이 플랜의 완료 기준

- [x] N1–N10 전 파일 존재. (2026-09-10 Glob 확인)
- [x] 게이트 문자열 4건 확인: N6에 `Theorem 5.21`·`Proposition 5.4`·`safety_weakening`(9회), N7에 `is_compliance_promise: false`(3회), N9에 `11,325`(4회), N10에 `Art.12`. (grep 확인)
- [x] N2가 §3-N2 필수 7항을 모두 포함. (시나리오 60건: S 11 / A 25 / C 5 / M 5 / B 13 / R 1, 매트릭스 빈 행 0)
- [x] 전 문서가 §4 공통 규칙(지위 블록·톤 가드·판정 어휘) 준수. (금지 표현 스캔 — 전 출현이 부정·금지 맥락)
- [x] 본 문서 §2.2 상태가 실제 파일 상태와 일치.

| 일자 | 변경 |
|---|---|
| 2026-09-10 | v1.0 — 최초 작성. N2–N10 병렬 작성 개시 |
| 2026-09-10 | v1.1 — N2–N10 작성 완료·검수 통과. N2 부록 A가 발견한 math-spec 비정합 2건을 math-spec v1.0 정오 1로 본문 반영. S-04를 S-04a/b로 분리해 N2↔N6 golden 값 정합. 추가 발견: `standard-document.md`(N4)에 소유 WU 부재 — development-plan v4.2 패치 목록에 등재 필요 |
| 2026-09-10 | v1.2 — development-plan **v4.2 패치 적용 완료** 확인: additive 계약 반영 4건 + standard-document 소유 WU 공백 해소(WU-06 검증·동기화) + 선행 작성 문서(N4–N10)의 WU 역할 변경(작성→검증·동기화). 검수 발견 사항 전건 종결 |
