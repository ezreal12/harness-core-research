# 03-05-12 — 오류 예산 기반 정지 (MiCP + REFRAIN Cross-Harness Conformal Stop)

## ID 및 이름

| 필드 | 값 |
|---|---|
| ID | `03-05-12` (manifest_v1.json: `03-5-12`, slug는 zero-padded) |
| 카테고리 | 03 — 추론 / Reasoning / Iteration |
| 한국어 이름 | 오류 예산 기반 정지 |
| 영어 이름 | MiCP + REFRAIN Cross-Harness Conformal Stop |
| Manifest 영문 이름 | MiCP plus REFRAIN cross-harness conformal stop combination |
| Tier | **A** |
| Total (cool) score | 82 |
| A축 (LLM fundamentals) | 5 |
| B축 (2026 unsolved) | 4 |
| Manifest artifact_type | `harness` (per-project JSON: `hybrid`) |
| skill_portability | 4 |
| hub_integration_effort | 4 |
| rank_in_category | 7 |

> **스코어 불일치 안내**: 매니페스트의 `tier = A`, `total = 82`. 본 프로젝트의 A/B "cool" score는 외부 평가 축으로 5/4 = 합계 9. 본 디렉토리에서는 매니페스트의 tier/total과 본 평가의 A/B를 구분해 표기한다.

## 엘리베이터 피치 (30초)

LLM이 길게 추론할 때 어디서 끊을지 결정하는 문제는 두 갈래로 갈라져 있습니다. 하나는 평균적으로 잘 작동하는 휴리스틱 (REFRAIN의 bandit), 다른 하나는 최악 경우에 대한 통계적 보장 (MiCP의 conformal coverage 1−α). 03-5-12는 이 둘을 **하나의 harness envelope**으로 묶어, (coverage, tokens, turns) 3축 Pareto frontier를 그립니다. 매 span마다 (conformal_score, UCB_arm, iteration_count, coverage_budget_remaining) 4속성을 signed attribute로 부착해, 금융·의료처럼 오답 비용이 큰 도메인에서 "1−α 보장 + 자원 절감"을 동시에 증명할 수 있도록 합니다.

## 왜 cool 한가 (Why cool)

1. **2026년 둘 다 paper-only OSS 부재** — MiCP(2026-04)·REFRAIN(ACL 2026) 둘 다 2026년 9월 기준 공식 코드 저장소가 없어, 결합 envelope의 cross-harness 구현은 사실상 **최초 기회**.
3. **고위험 도메인 적합** — 금융/의료/법률 영역에서는 평균 정확도가 아니라 *worst-case error rate*의 상한이 필요합니다. MiCP의 coverage guarantee와 REFRAIN의 20~55% 토큰 절감을 합치면 컴플라이언스 요건과 비용 절감을 한 trace로 동시 입증할 수 있습니다.
4. **REFRAIN을 모듈로 재사용** — 03-3-6 (REFRAIN-style bandit stop, dependency) 의 효율 축 (UCB arm 선택) 을 그대로 import 하되, conformal budget 자체는 harness loop에서 매 turn 추적해야 하므로 `harness` 분류가 자연스럽습니다.
5. **envelope 표준 공헌** — `conformal_score`, `coverage_budget_remaining` 같은 typed attribute는 cat02·cat15·cat09(cat02-out-of-band-approval, cat15-authority-gate, cat09-NearMiss-Audit)와 stop-decision 4칸 규격을 공유해 카테고리 간 상호운용성을 높입니다.
6. **task-dependent router와 직교** — 03-5-13 (Task-dependent stop envelope)이 작업 종류에 따라 CCoT/AC/REFRAIN/Sleep-time을 고르는 라우터라면, 본 프로젝트는 그 라우터의 *고위험 도메인 분기*가 자동 선택할 수 있는 정밀한 stop 전략입니다 (cat03-meta.json cross-category link: `03-5-13 → 03-5-12`, "task router auto-routes to MiCP for high-risk 도메인").

## 소스 목록

본 디렉토리에 직접 복사된 원자료:

- `research/trend-research/_development_assessment/CRITERIA.md` — 4분류 평가 기준 (A/B/C/D)
- `research/trend-research/_skill_assessment/manifest_v1.json` — 114개 프로젝트 manifest (전체)
- `research/trend-research/_skill_assessment/per_category/cat03_meta.json` — cat03 카테고리 메타 (의존성 그래프 포함)
- `research/trend-research/_skill_assessment/per_project/cat03_projects.json` — cat03 10개 프로젝트 per-project JSON
- `research/trend-research/_development_assessment/cat/cat03-development-feasibility.md` — cat03 4분류 판정
- `research/trend-research/_concepts_descriptions/cat03.json` — cat03 10개 프로젝트 개념 설명 (한국어)
- `research/trend-research/_projects_descriptions/cat03.json` — cat03 10개 프로젝트 산출물 설명

원자료 발췌는 `research/` 서브디렉토리에 파일별로 보관.

## 분류 (CRITERIA 기준)

CRITERIA의 4분류 정의에 따른 본 프로젝트의 판정:

| 분류 | 의미 | 본 프로젝트 |
|---|---|---|
| A | skill-development-feasible | ❌ |
| B | harness-development-feasible | ✅ **해당** |
| C | both | ❌ |
| D | neither | ❌ |

**판정 사유 (cat03-development-feasibility.md §03-5-12에서 직접 인용):**

> per_turn_alpha_t error budget + coverage_budget_remaining 추적은 매 turn마다 harness loop에 개입해야 동작 — REFRAIN(skill)을 효율 축으로 재사용하되 conformal budget 자체는 harness (CRITERIA B #1, #4).

CRITERIA B의 1번 (harness 내부 hook/pre/post-call 단계에 개입) 과 4번 (1,000+ LOC + 다중 모듈) 을 모두 충족합니다. REFRAIN SW-UCB bandit arm 로직은 A분류 선행 프로젝트 (03-3-6)에서 효율 축으로 import.

## 의존성 그래프 (cat03-meta `inter_project_dependencies` 발췌)

```
03-1-0 (atomic node, D)  ──┐
                            │
03-3-6 (REFRAIN bandit, A) ──▶ 03-5-12 (MiCP+REFRAIN, B)  ◀── 본 프로젝트
                            │
03-5-13 (task router, C)  ──┘  (auto-routes to MiCP for high-risk domain)
```

> **depends_on 정정 안내**: 사용자 지시문에는 "depends_on: ['03-7-6']" 라고 적혀 있었으나, `manifest_v1.json`·`cat03_projects.json`·`cat03_meta.json` 3개 원자료를 직접 확인한 결과 본 프로젝트 (03-5-12) 의 실제 `depends_on` 은 **`["03-3-6"]`** (REFRAIN-style bandit stop envelope, 단 하나) 입니다. `03-7-6`이라는 ID는 manifest에 존재하지 않으며 cat07의 `07-3-6` (Tool result parsing standard) 와 혼동된 것으로 보입니다. `cat03_meta.json`의 `inter_project_dependencies`에 "03-3-6 → 03-5-12, why: REFRAIN bandit arm logic reused as efficiency axis in MiCP 결합" 이라는 명시적 edge도 존재합니다.

## 후속 조치 (Next actions)

본 디렉토리에서 바로 다음에 할 수 있는 작업:

1. `HANDOFF.md` 의 reading order 로 7개 원자료 발췌 읽기
2. `scope.md` 의 in/out-of-scope 확인 후 구현 feasibility 재평가
3. cross-category link (`cat02-out-of-band-approval`, `cat15-authority-gate`) 가 모두 표준 의존성으로 자라고 있어, cat02/15의 매니페스트 entry 도 같은 방식으로 별도 디렉토리화 검토
4. 03-3-6 (선행 REFRAIN bandit) 프로젝트 디렉토리 (`03-03-06-...`) 가 별도로 작성되면 그 envelope schema와 본 프로젝트의 stop decision 4칸 규격 일치 검증

## 다음 읽을 문서 (이 디렉토리 내부)

- `HANDOFF.md` — 7개 원자료 reading order + 3 core concepts
- `SUMMARY.md` — 5-line summary + 매니페스트 템플릿 + 의존성 그래프
- `scope.md` — in/out of scope + 완료 기준 + 리스크
- `research/` — 원자료 발췌 6개 (JSON 그대로 + md 발췌)