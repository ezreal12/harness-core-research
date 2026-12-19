# OSS 부재 영역 정리 (Reference Implementation Gap)

> **지위**: scope.md §1.4 이행 (development-plan.md §6.3 exit 73 대상, WU-18). 조사 근거는 `research/project-description.md`의 `oss_competition` **verbatim** — 즉 cat12.json **조사 시점**의 기록이다. 본 문서는 현 시점 재조사가 아니며, 타 프로젝트에 대한 서술은 전부 조사 시점 정보임을 전제한다. 재확인 계획은 §4.
> 판정·수식 규범은 `docs/math-spec.md`, 작업 계획은 `docs/development-plan.md`를 참조하며 재정의하지 않는다.

---

## §1. 경쟁 구도 5종 (조사 시점 기준)

원문 근거 (research/project-description.md `oss_competition` verbatim):

> "Zaichyk 본인의 reference architecture는 논문 코드 단계이지 harness 통합이 아니다. OpenHuman과 Agent Relay는 비공식 로컬 감사를 제공할 뿐 bisimulation 스타일 등가성 증명은 없다. A2Auth와 PEDIGREE IETF draft도 제안 단계다."

| 프로젝트 | 제공하는 것 | 없는 것 | 상태 / 출처 |
|---|---|---|---|
| **Zaichyk reference architecture** | bisimulation 이론(정리·증명)과 시뮬레이터 코드 (`SAR_MAS_sim`, MIT — development-plan.md §8 리스크 1) | harness 통합, 서명 이벤트 로그 기반 감사 파이프라인 | 논문 코드 단계 (oss_competition verbatim) |
| **OpenHuman** | 비공식 로컬 감사 | bisimulation 스타일 등가성 증명 | 조사 시점 기준 (세부 범위 기록 없음) |
| **Agent Relay** | 비공식 로컬 감사 | bisimulation 스타일 등가성 증명 | 조사 시점 기준 (세부 범위 기록 없음) |
| **A2Auth** | IETF draft (에이전트 관련 제안) | 구현·등가성 증명 (조사 기록상 제안 단계) | IETF draft 제안 단계 — 세부 범위는 조사 기록에 없음, 재조사 대상 |
| **PEDIGREE** | IETF draft (에이전트 관련 제안) | 구현·등가성 증명 (조사 기록상 제안 단계) | IETF draft 제안 단계 — 세부 범위는 조사 기록에 없음, 재조사 대상 |

---

## §2. 기능축 gap 매트릭스

범례: **○** 제공(조사 기록 근거) · **△** 부분/이론만/제안 단계 · **✕** 없음(조사 기록 근거) · **?** 조사 기록 없음(단정 금지) · **◎** 본 프로젝트: **명세 확정, 구현은 WU 진행 예정** (아직 "제공 중"이 아님 — 정직 표기)

| 기능축 | Zaichyk RA | OpenHuman | Agent Relay | A2Auth | PEDIGREE | 본 프로젝트 |
|---|---|---|---|---|---|---|
| 서명 이벤트 로그 | ? | ? | ? | △(제안) | △(제안) | ◎ (math-spec.md D3·F2) |
| 결정론 재생 검증 | △(시뮬레이터는 실행이지 검증 재생 아님) | ? | ? | ? | ? | ◎ (math-spec.md D6·F7, §8) |
| bisimulation witness 발행 | △(이론 증명은 논문에 존재, harness 발행 없음) | ✕ | ✕ | ? | ? | ◎ (math-spec.md F9) |
| 3치 판정 (INCONCLUSIVE) | ? | ? | ? | ? | ? | ◎ (math-spec.md §2.4) |
| 확률 탈출 상계 (ε_max^r) | △(정리 5.25는 논문에 존재) | ? | ? | ? | ? | ◎ (math-spec.md F13) |
| 규제 매핑 **평가** | ? | ? | ? | ? | ? | ◎ (`docs/regulatory-mapping.md` — 평가이지 인증 아님) |

**각주**: 본 프로젝트 외 열의 모든 칸은 cat12.json 조사 시점 정보를 근거로 하며, `?`는 "기록이 없어 단정하지 않음"이다. `✕`는 oss_competition verbatim("등가성 증명은 없다")이 직접 뒷받침하는 칸에만 사용했다.

---

## §3. 본 프로젝트가 채우는 미개척 영역

- scope.md §1.4의 결론 그대로: **"reference architecture 부재 자체가 본 프로젝트의 미개척 영역"**이다. 이론(Zaichyk 정리)과 harness 현실 사이에 *기계 검증 가능한 표준 계층*(서명 로그 → 결정론 재생 → bisim witness → 서명 envelope)이 비어 있고, 본 프로젝트의 산출물이 정확히 그 계층이다.
- **D분류(neither)의 의미** (scope.md §5 톤 가드 ②): 약점이 아니라, 즉시 구현형 skill/harness가 아닌 **미개척 학술 표준**이라는 뜻이다. 표준의 가치는 구현 속도가 아니라 계약의 정밀성에서 나오며, 그 정밀성은 math-spec.md가 담당한다.
- 본 프로젝트가 하지 않는 것도 gap 지도의 일부다: 새 프레임워크/런타임 아님(scope.md §2.1), cat13 envelope 표준 자체 정의 아님(§2.3 — placeholder v0 재사용), compliance 약속 아님(§2.2).

---

## §4. 재조사 계획

- **시점**: 구현 완료 단계의 WU-18 (development-plan.md §5.4)에서 5종 전부 최신 상태 재확인.
- **수단**: `websearch` · `context7` MCP (development-plan.md §1.9).
- **갱신 규칙**: §1–§2 표를 재조사 결과로 갱신하고 조사 일자를 기록한다. gap이 닫힌 항목은 정직하게 반영한다 — 경쟁 구현의 등장은 표준 후보 가치의 반증이 아니라 *정렬 대상*의 등장이다 (표준 문서 `standard-document.md` §5 적합성 등급으로 상호 평가 가능).

| 일자 | 변경 |
|---|---|
| 2026-09-10 | v1.0 — 최초 작성 (document-plan.md N8). 조사 시점 정보와 현 시점 미재조사 사실을 명시 |
