# 02-02-3 — Cross-Harness Atomic Node Schema Adapter

> 한 줄: 모든 하네스가 공유할 4-필드 원자 노드 JSON Schema + 양방향 어댑터로 cross-harness 호환성 표준화

## 메타데이터

| 필드 | 값 |
|---|---|
| ID | `02-02-3` (manifest 내 ID 표기: `02-2-3`, 카테고리/토픽/idea 순서 = `02-2-3`) |
| 카테고리 | 02 — Planning / Cross-harness Contract |
| 한국어 이름 | 원자 노드 스키마 어댑터 |
| 영문 이름 | Cross-Harness Atomic Node Schema Adapter |
| Tier | **S** (rank 1 of 12 in cat02) |
| A축 점수 (LLM fundamentals) | **5** |
| B축 점수 (2026 unsolved) | **4** |
| Total "cool" score | **9** |
| artifact_type | `standard` |
| skill_portability | 5 |
| hub_integration_effort | 4 |
| depends_on (선행) | **없음** (backbone) |
| enables (후행) | `02-2-4` (Probability isolation enforcement), `02-3-6` (Contract 보존 검증 harness), `02-4-9` (Hire/fire provenance), `02-4-11` (Topology determinism 측정) |
| 4분류 결과 | **C (both)** — skill wrapper로 시작, harness hook 확장으로 완성 |

## Elevator pitch (1분 투자 청약)

Pi, Hermes, LangGraph, DSPy, OpenAI Agents SDK — 다섯 개 LLM 에이전트 하네스가 다섯 가지 다른 노드 표현을 써서 같은 워크플로우를 다섯 번 다시 만들어야 합니다. 2026년에 GraphFlow(ICML 2026)와 SGA-MCTS(ACL Findings 2026)가 동시에 "원자 노드" 단위 최적화를 제안했지만 각자 다른 필드명을 씁니다. 본 프로젝트는 `{node_id, schema_ref, deterministic_primitive, llm_intent_translation}` 4필드 JSON Schema 1장과 양방향 어댑터 5종을 정의해, USB-C처럼 한 가지 노드 형식만 쓰면 모든 하네스에서 돌아가는 표준을 제안합니다. cat02의 다른 모든 cat02 프로젝트가 의존하는 **backbone** 표준입니다.

## Why cool (왜 cool한가)

1. **백본**: cat02 다른 6개 프로젝트(02-2-4, 02-3-6, 02-3-7, 02-4-9, 02-4-11, 02-5-13)의 `depends_on`이 직접 본 프로젝트를 가리킵니다. 표준 1장이 없으면 cat02의 typed envelope·결정론성·계약 보존 패턴 전체가 harness-specific로 깨집니다.
2. **빈 자리**: 2026-09 기준 두 표준(GraphFlow, SGA-MCTS)이 모두 자기 이름으로 노드를 정의했지만 둘을 잇는 공통 표준은 없음. 이 표준이 그 간극을 채웁니다.
3. **검증된 효율**: GraphFlow는 KV 메모리를 1/4로 줄이고 +5pp 정확도. SGA-MCTS는 8B 모델에서 절대 정확도 +14pp. 표준화는 이 이득을 하네스 간에 전파하는 결합 요소.
4. **결정론성과 확률의 분리**는 표준의 두 번째 필드(`deterministic_primitive` vs `llm_intent_translation`)에 이미 구조적으로 내장돼 있어 후속 `02-2-4`(Probability isolation enforcement)의 타입 시스템과 직접 연결됨.
5. **Type S + cool score 9** = LLM fundamentals가 매우 강하고(스키마·어댑터·cross-harness 차원의 1차 시민) 2026 unsolved 문제(원자 노드 표준 부재)에 정확히 대응.

## Source list (읽어온 출처, 모두 `research/trend-research/` 아래)

| 출처 파일 | 어디서 인용했는가 |
|---|---|
| `_skill_assessment/manifest_v1.json` | ID/이름/manifest_template/depends_on/enables 한 줄 정의 |
| `_skill_assessment/per_category/cat02_meta.json` | 카테고리 아키타입, common_patterns, shared_interface_proposal, 백본 관계, 7개 inter_project_dependencies |
| `_skill_assessment/per_project/cat02_projects.json` | per-project manifest_template + rank |
| `_development_assessment/cat/cat02-development-feasibility.md` | 4분류 C 판정 + rationale + dependency_note + implementation_hint |
| `_development_assessment/CRITERIA.md` | 4분류 기준 정의 |
| `_concepts_descriptions/cat02.json` | 한국어 key_concepts, how_it_works, principle, related_projects |
| `_projects_descriptions/cat02.json` | 한국어 what_is_this/what_to_build/why_it_matters/oss_competition |

## Classification (CRITERIA.md 기준 4분류)

- **선택**: **C (both)**
- **근거**: 표준 JSON Schema 1장은 작은 `chpc-canonicalizer` skill wrapper로 검증 가능(예: 빠른 round-trip 변환기) → C1. 본격 채택은 `adapters: [pi, hermes, langgraph, dspy, openai_agents_sdk]` 5종 + `determinism_suite: 'harness-portable-graph-isomorphism'` 부착이 필수라 harness hook 확장이 자연스러움 → C2. 게다가 4분류 표는 rank 1 backbone이므로 점진적 도입(스키마만 먼저 → 어댑터 → 결정성 검증)이 자연스러운 단계 구조 → C4 (`CRITERIA.md` §2-C + `cat02-development-feasibility.md` 02-2-3).
- **위험**: 표준 자체(`standard` artifact_type)라 reference impl이 없어도 스키마만 채택하면 가치가 시작됨. 표준화 경쟁이 매우 약한 빈 자리(공통 표준 부재).
