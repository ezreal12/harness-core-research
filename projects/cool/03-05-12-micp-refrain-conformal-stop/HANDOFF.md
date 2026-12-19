# HANDOFF — 03-05-12 (오류 예산 기반 정지)

## 1. Reading order (7개 원자료 발췌 순서)

아래 순서로 읽으면 03-5-12가 cat03 안에서 어디에 있고 무엇에 의존하는지 빠르게 잡힙니다.

| 순서 | 파일 | 읽을 부분 | 목적 |
|---|---|---|---|
| 1 | `research/concept-description.md` | 본 프로젝트 섹션 전체 | 한국어 핵심 개념 (conformal stop / MiCP / error budget 분배) 이해 |
| 2 | `research/project-description.md` | 본 프로젝트 섹션 전체 | 산출물 형태 (input/output/why_it_matters) 파악 |
| 3 | `research/manifest-entry.md` | 03-5-12 entry 통째로 | 매니페스트 필드 (tier/total/artifact_type/depends_on/enables) 확정 |
| 4 | `research/per-project-assessment.md` | 03-5-12 entry 통째로 | per-project JSON (cat03_projects.json) — manifest와 1:1 |
| 5 | `research/cat-meta-snippet.md` | cat03_meta.json의 `inter_project_dependencies` 중 `03-3-6 → 03-5-12`, `03-5-13 → 03-5-12` edge | 의존성 그래프 위치 확정 |
| 6 | `research/cat-feasibility-verdict.md` | `### 03-5-12` 섹션만 | CRITERIA 4분류 중 B로 판정된 사유 |
| 7 | `research/cat-meta-snippet.md` (재방문) | `cross_category_links` 중 `03-5-12 → cat02/15/09` edge | cross-category 활용처 |

## 2. 3 core concepts (꼭 알아야 할 개념)

### 2.1 Conformal stop / Conformal prediction

정해진 교정 데이터(미리 답을 아는 문제 묶음)의 순위만 써서, 예측을 "하나의 값"이 아니라 "정답이 이 안에 들어 있다"는 보장된 **집합**으로 내놓는 통계 기법. 본 프로젝트에서는 1−α coverage를 만족하는 stop 시점을 찾는 데 사용.

- 핵심 장점: 모델 내부를 몰라도 (검은 상자) 유한 표본에서 오류율 상한을 보장.
- 핵심 한계: 다단계(multi-turn)로 확장 시 오류가 누적되므로 매 turn의 배정 분의 합이 총 예산 α를 넘지 않게 관리하는 장치가 필요.

### 2.2 MiCP (Multi-turn Conformal Prediction)

2026-04 공개된 multi-turn 변형. 매 turn마다 허용 오류 예산 α_t 를 쪼개 배정하고, Σα_t ≤ α 를 유지. 본 프로젝트는 MiCP의 allocation logic을 conformal axis로 직접 import.

### 2.3 REFRAIN SW-UCB bandit + error budget 분배

REFRAIN (ACL 2026) 은 SW-UCB 5-arm bandit 으로 [0.60, 0.80] 임계값 후보 5개 중 학습 없이 고르며 4개 벤치마크에서 토큰 20~55% 절감을 보임. 본 프로젝트는 이 bandit arm 선택 로직을 **효율 축**으로 재사용하되, MiCP의 1−α coverage 보장은 **통계 축**으로 따로 추적. 두 축을 합쳐 (coverage, tokens, turns) 3축 Pareto frontier 를 그림.

## 3. depends_on (실제 매니페스트 값)

| 출처 | depends_on | 비고 |
|---|---|---|
| `manifest_v1.json` (id: `03-5-12`) | `["03-3-6"]` | REFRAIN-style bandit stop envelope |
| `cat03_projects.json` (id: `03-5-12`) | `["03-3-6"]` | 동일 |
| `cat03_meta.json` 의 projects[] 중 id=`03-5-12` | `["03-3-6"]` | 동일 |
| `cat03_meta.json` 의 inter_project_dependencies | edge: `03-3-6 → 03-5-12` ("REFRAIN bandit arm logic reused as efficiency axis in MiCP 결합") | 일치 |

### 사용자 지시문과의 차이

사용자 지시문에는 "depends_on: ['03-7-6']" 라고 적혀 있었으나, **3개 원자료 모두에서 03-5-12의 depends_on은 `["03-3-6"]` 단 하나**로 확정됩니다. `03-7-6`이라는 ID는 manifest에 존재하지 않으며, 가장 가까운 cat07의 ID는 `07-3-6` (Tool result parsing standard) 입니다.

원인 추정:
- 카테고리 prefix `03-` vs `07-` 혼동 가능성
- 또는 rank 6 vs idea_idx 6 혼동 (03-3-6의 idea_idx=6, cat07의 07-3-6도 rank=3)
- 또는 단순 오기

어느 경우든 매니페스트 원본을 우선시하므로 본 디렉토리의 모든 후속 작업은 **`depends_on = ["03-3-6"]`** 을 기준으로 진행합니다.

## 4. Next actions (바로 할 수 있는 후속 작업)

1. **선행 의존성 03-3-6 디렉토리 작성** — 본 프로젝트가 `03-3-6 (REFRAIN-style bandit stop envelope)` 을 efficiency axis 로 import 하므로, 별도 디렉토리에서 동일한 envelope schema (4속성: `stopping_threshold, bandit_arm, ucb_score, redundancy_score`) 와 본 프로젝트의 4속성 (`conformal_score, ucb_arm, iteration_count, coverage_budget_remaining`) 의 일치를 검증.
2. **conformal axis 단독 skill 분리 가능성 평가** — CRITERIA의 C 분류 후보. 작은 conformal scoring 함수만 별도 skill로 wrap 가능하면, harness 없이도 평가 실험을 돌릴 수 있어 선행 검증 비용이 줄어듦.
3. **cross-category link 추적** — `cat03_meta.json` `cross_category_links`에 다음 3개 edge 존재:
   - `03-5-12 → cat02-out-of-band-approval` ("coverage budget 소진 auto-escalates to out-of-band approval")
   - `03-5-12 → cat15-authority-gate` ("MiCP conformal stop links coverage-conditional approval to authority gate")
   - 본 프로젝트의 `coverage_budget_remaining` attribute 가 0에 도달했을 때 cat02·cat15 의 어떤 hook 으로 escalation 이벤트를 쏘는지 인터페이스 정의.
4. **MiCP·REFRAIN paper-only OSS gap 활용** — 2026년 9월 기준 두 방법 모두 공식 코드 저장소가 없으므로, 본 프로젝트의 envelope 구현 자체가 사실상 최초 reference implementation 이 됨. 그 자체로 publication citation 가치.
5. **portfolio/tier 재평가** — 매니페스트의 tier=A·total=82는 cat03 내 rank 7 (상위 7/10) 이며, 본 프로젝트의 cool score 9는 5+4 의 균형 잡힌 축 배분. 후속 portfolio ranking 시 category×tier 매트릭스에서 cat03·A 의 적정 분배 검토.

## 5. Open questions (해결 필요 미해결 질문)

1. **coverage_budget_remaining 의 0 도달 시 fallback 행동** — out-of-band approval 으로 자동 escalate 할지, 아니면 그냥 refusal 할지? 본 디렉토리의 scope.md 에서는 "out-of-band escalation 정책 자체는 cat02 의 영역" 으로 구분했으나, 실제 인터페이스 명세가 없음. **인터페이스 RFC 필요.**
2. **per_turn_alpha_t 의 기본 분배 정책** — 균등 (α/T) vs 적응형 (이전 turn 의 손실 기반으로 후속 turn 비중 조정)? REFRAIN bandit이 고른 arm과 MiCP의 α_t 분배가 동시에 변할 때 *두 결정의 joint distribution* 이 (coverage, tokens) frontier 에서 단조성을 보존하는지 검증 안 됨. **empirical sweep 필요.**
3. **multi-harness 동일성 검증 방법론** — 동일 corpus 를 Pi·Hermes 두 harness 에서 돌렸을 때 (coverage, tokens, turns) Pareto 곡선이 같은 모양인지 측정하는 도구가 부재. cat03 의 shared_interface `events` 중 `coverage-budget-allocated`, `coverage-budget-consumed` span 두 개를 cross-harness 비교에 쓸 수 있으나, **비교 알고리즘 표준화 필요.**
4. **inverse scaling (03-3-7) 과의 상호작용** — `cat03_meta.json` `inter_project_dependencies`에 `03-3-7 → 03-3-6` ("failure mode 신호 inverted into REFRAIN stop input") edge는 있으나 `03-3-7 → 03-5-12` 직접 edge는 없음. inverse scaling failure mode 가 MiCP 의 per_turn_alpha_t 를 조기 소진시키는 경로가 있는지는 **별도 분석 필요.**
5. **calibration data 관리** — conformal prediction 의 calibration set 을 누가, 어떤 정책으로 유지·갱신하는지? 모델 업데이트 시 calibration 도 다시 해야 하는지? 본 디렉토리의 scope 에서는 "수명주기 정책은 별도" 로 미정.

## 6. 빠르게 인용할 발췌

- 매니페스트 one-line: "MiCP 1-minus-alpha coverage guarantee combined with REFRAIN bandit efficiency in one envelope yielding (coverage, tokens, turns) Pareto frontier"
- CRITERIA 판정: "per_turn_alpha_t error budget + coverage_budget_remaining 추적은 매 turn마다 harness loop에 개입해야 동작 — REFRAIN(skill)을 효율 축으로 재사용하되 conformal budget 자체는 harness (CRITERIA B #1, #4)."
- concept description 발췌: "중단 결정의 문제는 절감폭이 아니라 신뢰다. 금융이나 의료처럼 틀리면 손해가 큰 곳에서는 평균적으로 잘 되는 규칙이 아니라 최악의 경우에 대한 상한이 필요하다."