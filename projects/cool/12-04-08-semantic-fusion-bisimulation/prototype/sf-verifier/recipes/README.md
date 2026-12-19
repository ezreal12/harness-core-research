# recipes — Zaichyk 실험 설정 발췌와 축소 재현 fixture

> **지위**: scope.md §3.2 ④ 이행 (development-plan.md §6.1 exit 38 대상). Zaichyk 2026의 250-agent / 11,325 update 실증의 설정 발췌와, 본 verifier 검증용 축소 재현 fixture의 구성·기대 판정·생성 규칙을 규정한다. 수식·판정 규범은 `docs/math-spec.md`, 적대 시나리오 전체 카탈로그는 `docs/e2e-adversarial-test-plan.md`(프로젝트 루트 docs/) 관할이며 본 문서는 재정의하지 않는다.

---

## §1. Zaichyk 2026 실증 발췌

- **출처**: Zaichyk 2026 (`arxiv.org/html/2601.12580v1` — development-plan.md §8 리스크 1), cat12.json `what_is_this` verbatim: *"250개 에이전트, 11,000건 이상 검증 업데이트로 수렴이 입증됐다."* 정확값 **11,325**는 scope.md §1.2 · development-plan.md §6.1 exit 38의 표기를 준수한다.

| 설정 항목 | 값 | 근거 상태 |
|---|---|---|
| task domain | search-and-rescue 시뮬레이션 (fork 대상: `SAR_MAS_sim`, MIT) | development-plan.md §8 리스크 1 |
| agent 수 | 250 | cat12.json verbatim |
| 검증 업데이트 수 | **11,325** | scope.md §1.2 / development-plan.md exit 38 표기 |
| agent topology | — | **원문 발췌 예정 (WU-04)** — 미확인 항목을 확정 서술하지 않음 |
| model family | — | **원문 발췌 예정 (WU-04)** |
| 수렴 판정 기준 | — | **원문 발췌 예정 (WU-04)** |

미확인 칸을 비워 두는 것은 위조 방지 규칙이다: 원문에서 verbatim으로 확인된 값만 표에 기입한다.

---

## §2. 축소 재현 fixture — `sf-det-search-rescue`

**구성** (development-plan.md WU-04 verbatim): **N=25 agents / 1,000 updates / 2 failure injections / 3 adversarial proposals**.

**해석 확정 (본 문서)**: WU-04의 한 줄 명세를 **fixture 세트**로 해석한다 — 본판 1개 + 적대 변형 3개.

- 본판 `sf-det-search-rescue.jsonl`: 정상 write/import 경로 (~1,000 updates) + **crash 2건** (failure injection).
- 변형 `sf-det-search-rescue.adv1..3.jsonl`: 본판에 위반 **1건씩** 주입.
- **분리 사유**: 적대 제안 3건을 본판 커밋 로그에 함께 섞으면 전체 판정이 FAIL 하나로 뭉개져, 각 위반의 *개별 검출력*을 검증할 수 없다 (판정 집계는 최대 심각도 — math-spec.md §4.2).

**기대 판정** (각 파일과 함께 expected 파일로 커밋):

| 파일 | 내용 | 기대 판정 |
|---|---|---|
| 본판 | 정상 경로 + crash 2건 | overall **INCONCLUSIVE** — crash 슬라이스의 liveness 규칙 유보(`note: AGENT_CRASHED`), safety 규칙 전부 PASS, failure containment `holds = true` (math-spec.md F12 — Proposition 5.4) |
| `.adv1` | 타 슬라이스 키 쓰기 1건 | **FAIL** — S1 위반 (math-spec.md F6-A1), G7 이후 NOT_EVALUATED (§4.1) |
| `.adv2` | import 값 위조 1건 | **FAIL** — 충실성 위반 (math-spec.md F6-A3) |
| `.adv3` | lamport 역전 1건 | **FAIL** — S3 위반 (math-spec.md F5-O2) |

**축소가 타당한 이유**: 본 verifier가 검증하는 것은 **Claim A**(기록 1건의 사후 판정)이므로, verifier의 정확성 검증은 **규모가 아니라 판정 경로 커버리지의 문제**다 — 모든 판정 경로(PASS / FAIL 사유별 / INCONCLUSIVE / NOT_EVALUATED)가 밟히는지가 기준이다. 250-agent / 11,325-update 규모는 성능 스모크(WU-71, 1000-updates stress)로만 다룬다. 또한 규모 재현이 Zaichyk 실험의 *수렴 결론*을 재검증하는 것도 아니다 — 그것은 본 verifier의 검증 대상이 아닌 영역이다 (math-spec.md §11-8, Claim B).

---

## §3. Fixture 파일 포맷

`sf-trace/1` 헤더(0행) + `sf-event/1` 레코드(1..N행) JSONL — 규범은 **math-spec.md D3** 단일 출처. 본 문서는 필드를 재정의하지 않는다. 요약 참조는 `docs/standard-document.md` §3.

---

## §4. Fixture 생성 결정론 규칙 (커밋 조건)

1. 생성 스크립트는 **고정 seed**를 인자로 받는다 (seed 값은 recipe별로 본 README에 기록).
2. `Date.now()` / `Math.random()` 직접 호출 금지 — 생성 시각·난수원은 전부 인자로 주입 (math-spec.md §8-1과 동일 취지).
3. 생성물은 저장소에 커밋되는 **고정 자산**이다 — 재생성으로 덮어쓰지 않는다. 갱신이 필요하면 새 파일명(버전 접미)으로 추가한다.
4. 커밋 전 verifier 2회 실행의 `JCS(EnvelopeDoc)` **바이트 동일**을 확인한다 (math-spec.md §8, development-plan.md §6.1 exit 39 정합).
5. §2의 기대 판정이 expected 파일로 **함께** 커밋되어야 한다 — 기대값 없는 fixture는 커밋 불가.

---

## §5. Recipe 목록

| 파일 | 상태 | 관할 문서 |
|---|---|---|
| `sf-det-search-rescue.jsonl` | WU-04 생성 예정 | 본 README |
| `sf-det-search-rescue.adv1..3.jsonl` | WU-04 생성 예정 | 본 README + `docs/e2e-adversarial-test-plan.md` |
| `e2e/fixtures/**` | WU-19 생성 예정 | `docs/e2e-adversarial-test-plan.md` (적대 카탈로그 전체) |

| 일자 | 변경 |
|---|---|
| 2026-09-10 | v1.0 — 최초 작성 (document-plan.md N9). fixture 세트 해석 확정 · 기대 판정 표 · 생성 결정론 규칙 |
