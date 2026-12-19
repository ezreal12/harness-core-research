# HANDOFF — 02-02-3 Cross-Harness Atomic Node Schema Adapter

다음 사람이 맥락을 30분 안에 잡고 진행할 수 있도록 정리한 인수인계 문서다.

## Reading order (추천 읽기 순서)

1. `README.md` — 이 프로젝트 정체성과 cool 점수의 의미를 한 페이지로.
2. `SUMMARY.md` — 5줄 요약 + A/B justification + 의존 그래프.
3. `scope.md` — 어디까지가 이 프로젝트고 어디서 멈추는가.
4. `research/concept-description.md` — 한국어 핵심 개념 3개(원자 노드, 하네스 중립 스키마, 결정론적 primitive).
5. `research/project-description.md` — what_is_this / what_to_build / why_it_matters / oss_competition.
6. `research/cat-meta-snippet.md` — cat02 카테고리 전체 지도에서 이 프로젝트의 위치(백본).
7. `research/per-project-assessment.md` — per-project manifest_template + rank.
8. `research/cat-feasibility-verdict.md` — 4분류 C (both) 판정과 그 근거.
9. `research/manifest-entry.md` — 매니페스트의 원본 entry 그대로.
10. `../CRITERIA.md` (research/trend-research/_development_assessment/ 안) — 4분류 기준을 다시 확인.

## Three core concepts (반드시 잡아야 할 3가지)

1. **atomic node (원자 노드)** — 더 이상 쪼갤 수 없는 최소 작업 단위. 레고 블록처럼 큰 워크플로우를 조합하는 기본 부품. 본 프로젝트는 4개 필드 `{node_id, schema_ref, deterministic_primitive, llm_intent_translation}`로 모든 하네스의 원자 노드를 한 형식으로 묶는다. (출처: `cat02.json` concepts, `_projects_descriptions/cat02.json` what_is_this)

2. **harness-agnostic schema (하네스 중립 스키마)** — 특정 프레임워크에 종속되지 않는 공통 설계도. USB-C처럼 한 가지 노드 형식만 맞으면 어떤 하네스든 같은 의미로 해석. 5개 어댑터(Pi, Hermes, LangGraph, DSPy, OpenAI Agents SDK) 사이의 양방향 변환을 표준화. (출처: `_concepts_descriptions/cat02.json` key_concepts + `_projects_descriptions/cat02.json` what_is_this)

3. **deterministic primitive + llm_intent_translation 분리** — 같은 노드 안에서 결정론적 원시 동작(DAG 토폴로지, 화이트리스트)은 비확률적으로 두고, LLM 호출은 의도 번역·의미 고정·최종 서술 3영역에 한정. 이 분리는 `02-2-4`(Probability isolation enforcement)의 타입 시스템과 직접 연결되고, `GxP-Agent` 결과(구조 일치율 0% → 100%, Fisher p=0.011)로 검증됨. (출처: `_concepts_descriptions/cat02.json` principle + `cat02_meta.json` inter_project_dependencies from 02-2-3 to 02-2-4)

## depends_on (선행 의존성)

**빈 배열** — 본 프로젝트는 선행 의존성이 없는 **백본(leaf-equivalent backbone)**이다.
`cat02_meta.json`의 cross_category_links에 따르면 cat01의 cross-harness adapter primitive가 "선행되어야 hub에 부착 가능"하다고 표기돼 있지만, 매니페스트의 depends_on은 빈 배열이고 artifact_type은 `standard`라 표준화 자체는 독립 진행 가능하다.

## Enables (이 표준이 활성을 주는 후행 프로젝트)

| 후행 ID | 이름 | 어떻게 의존하는가 |
|---|---|---|
| `02-2-4` | Probability isolation enforcement | canonical 노드의 `deterministic_primitive` 필드가 primitive 타입 시스템에 직접 매핑됨 (cat02_meta.json inter_project_dependencies) |
| `02-3-6` | Contract 보존 검증 harness | canonical 노드 단위로 resource contract(tokens, time, success_criteria)를 묶어야 contract boundary가 의미 있음 |
| `02-3-7` | Decision provenance envelope | canonical 노드 link가 decision envelope의 `support_graph_link` 자리가 됨 |
| `02-4-9` | Hire/fire trace provenance | sub-agent 노드가 canonical이면 hire/fire 결정 envelope이 호환됨 |
| `02-4-11` | Topology 변형 결정론성 측정 | cross-harness 토폴로지 노드 비교 기준이 canonical schema의 동형성 메트릭 |

## Next actions (다음에 할 일)

1. **JSON Schema 1차 draft (0~30일)**: 4필드 `{node_id, schema_ref, deterministic_primitive, llm_intent_translation}`로 0.1.0 spec 작성. `base_citations`의 GraphFlow(ICML 2026), SGA-MCTS(ACL Findings 2026), SAT-Graph API 필드 정의를 참고. (`_skill_assessment/manifest_v1.json` 02-2-3 entry)
2. **chpc-canonicalizer skill 작성 (스킬 단계 시작)**: 하네스 노드 ↔ canonical 노드 단방향 변환기 한 개. CRITERIA.md의 A 기준(단일 책임 + 표준 I/O + 100~1,000 LOC)으로 작은 skill로 wrap. → C1 충족. (CRITERIA.md §2-C)
3. **다섯 어댑터 prototype (harness 단계)**: Pi, Hermes, LangGraph, DSPy, OpenAI Agents SDK 각각에 대해 canonical ↔ native 양방향 어댑터 prototype 1종. round-trip 동등성(같은 노드를 두 번 변환하면 원본으로 돌아오는지) 단위 테스트. (cat02_meta.json shared_interface_proposal)
4. **결정성 검증 스위트 draft**: `determinism_suite: 'harness-portable-graph-isomorphism'` — 동일 작업 입력에 대해 다섯 하네스가 만든 노드 그래프가 의미 동형한지 측정하는 스위트. (manifest_v1.json 02-2-3 fields)
5. **백본 채택 선언**: GitHub PR로 spec 발표 후 cat02 다른 6개 프로젝트가 의존할 수 있게 공개.

## Open questions (확인 안 된 것)

- **canonical 노드의 가장 작은 단위 경계**: SGA-MCTS의 State-Goal-Action atom과 GraphFlow의 wGraph 노드가 서로 다른 분할을 가정. 본 스키마에서 어느 레벨이 "원자"인가? (GraphFlow의 operation/dependency/context_base/prefix_residual 4-field와 본 프로젝트의 4-field가 부분적으로 매핑됨 — 어떻게 통합할지 미정)
- **결정론적 primitive의 화이트리스트 정의**: `02-2-4` Probability isolation enforcement와의 공동 작업 범위. 본 프로젝트는 스키마의 `deterministic_primitive` 필드에 화이트리스트 ID만 적는 게 적절한지, 아니면 본 프로젝트 안에서 화이트리스트까지 정의할지?
- **schema_ref의 표현력**: 단순 string 포인터($ref-style)인지, 통합 자체 노드 표현인지? 후행 `02-2-4`, `02-3-6` 두 프로젝트 모두 노드 단위 컨택스트 묶음을 원하니 schema_ref에 어느 정도 정보까지 실을지 결정 필요.
- **ddk_namespacing**: 5개 어댑터의 ID 충돌 방지 네임스페이스 규칙(예: `pi.nodes.v0.1.0` vs `hermes.nodes.v0.1.0`)을 어떻게 표준화할 것인가?

## 위험 / 주의

- **OSS 빈 자리이긴 하나 표준화 전쟁 가능성**: GraphFlow 저자 측이 자체 표준을 고수할 가능성 → 우리의 4필드와 어떻게 공존/통합할지 협상 포인트.
- **cat01 cross-harness adapter primitive가 선행되어야 hub 부착 가능** (cat02_meta.json cross_category_links): 본 프로젝트의 manifest_template은 표준 자체라 즉시 작성 가능하지만, 실제 hub 통합은 cat01에 의존. 단일 표준만 만들면 cat02 다른 6 프로젝트의 선행이 풀리므로 가치는 즉시 발생.
- **artifact_type=standard + 4분류=C(both)** → skill 단계(빠른 PoC)와 harness 단계(어댑터 안정화)를 모두 밟아야 완성. 단계 누락 시 A 또는 B 일부만 충족하고 C 효과를 잃음.
