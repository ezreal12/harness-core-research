# research/cat-meta-snippet.md

> 출처: `research/trend-research/_skill_assessment/per_category/cat02_meta.json` — 본 프로젝트(`02-2-3`) 관련 슬라이스만 발췌.

## 카테고리 메타 (cat02) 한 줄 요약

- **category_title_ko**: 계획
- **category_title_en**: Planning / Cross-harness Contract
- **project_count**: 12
- **category_archetype**: "LLM 출력과 결정에 대한 typed envelope·schema·boundary를 걸어 하네스 간 동일한 contract로 해석 가능하게 만드는 cross-harness planning/contract 계층"

## common_patterns (cat02 카테고리 공통 패턴 7개)

1. **typed envelope / JSON Schema 4-필드 패턴**: `{node_id, schema_ref, deterministic_primitive, llm_intent_translation}` 계열로 결정·자원·결정론성·페르소나·수렴을 한 schema에 묶음.
2. **결정론적 primitive vs LLM 호출 분리** = probability isolation / contract 보존 패턴.
3. **cross-harness adapter 패턴**: 각 하네스(Pi/Hermes/LangGraph/OpenAI Agents SDK/DSPy/AutoGen/MetaGPT)별로 동일 envelope 발행.
4. **provenance 패턴**: trace envelope에 JCR·decision_id·support_graph link·convergence marker attribute 부착.
5. **replay corpus / 회귀 테스트 묶음**: 동일 작업 입력으로 여러 하네스 동시 실행 비교.
6. **signed receipt 패턴**: HMAC/Ed25519로 envelope 변조 탐지, 거버넌스 요구 충족.
7. **MCTS 옵티마이저 + 라인 편집기 결합**: 자동 구조 통찰 + 인간 도메인 지식.

본 프로젝트(`02-2-3`)는 패턴 1·2·3에 직접 해당한다.

## shared_interface_proposal (공통 인터페이스 제안)

- **interface_name**: `CrossHarnessPlanningContract (CHPC) envelope`
- **purpose**: "모든 하네스가 발행·소비할 수 있는 planning/contract envelope 한 종. 노드·결정·자원·결정론성·수렴·페르소나/보상을 한 schema로 묶어 Pi·Hermes·LangGraph·DSPy·OpenAI Agents SDK가 같은 의미로 해석."
- **example_skills** 중 본 프로젝트와 직접 연결: `chpc-canonicalizer` (하네스별 노드/결정 이벤트를 4-필드 canonical 노드로 변환)
- 본 프로젝트는 `chpc-canonicalizer`의 *기반*이 되는 4필드 canonical 노드 스키마를 제공.

## 본 프로젝트 entry (cat02_meta.json projects 배열 안)

```json
{
  "cat": "02", "topic_n": 2, "idea_idx": 3, "tier": "S", "total": 91,
  "name": "Cross-harness atomic node schema 표준화",
  "artifact_type": "standard",
  "skill_portability": 5,
  "hub_integration_effort": 4,
  "depends_on": [],
  "enables": ["cat02-topic2-idea4", "cat02-topic3-idea6", "cat02-topic3-idea7", "cat02-topic4-idea9"],
  "manifest_template": "json_schema#canonical_node{node_id, schema_ref, deterministic_primitive, llm_intent_translation} + adapter/lib/{pi,hermes,langgraph,dspy,openai_agents_sdk}",
  "one_line_summary": "모든 하네스가 공유할 4-필드 canonical atomic node JSON Schema + 양방향 adapter 라이브러리"
}
```

> 매니페스트 manifest_v1과 차이: cat02_meta.json은 enables에 `cat02-topic3-idea7` (02-3-7 Decision provenance envelope)와 `cat02-topic4-idea9` (02-4-9 Hire/fire provenance)을 더 가리킨다. 즉 cat02 내부에서 본 프로젝트가 활성을 주는 노드는 4개 (02-2-4, 02-3-6, 02-3-7, 02-4-9) — manifest_v1에 표기된 2개보다 넓음.

## inter_project_dependencies (cat02_meta.json) 중 본 프로젝트가 from인 항목 5개

```json
{"from": "cat02-topic2-idea3", "to": "cat02-topic2-idea4", "kind": "feeds", "note": "atomic node schema의 deterministic_primitive 필드가 probability isolation enforcement의 타입 시스템과 직접 연결"},
{"from": "cat02-topic2-idea3", "to": "cat02-topic3-idea6", "kind": "feeds", "note": "canonical 노드 단위로 resource contract를 묶어야 contract boundary가 의미 있음"},
{"from": "cat02-topic2-idea3", "to": "cat02-topic3-idea7", "kind": "feeds", "note": "canonical 노드 link가 decision provenance envelope의 support_graph link가 됨"},
{"from": "cat02-topic2-idea3", "to": "cat02-topic4-idea9", "kind": "feeds", "note": "sub-agent node가 canonical이면 hire/fire 결정 envelope이 호환됨"},
{"from": "cat02-topic2-idea3", "to": "cat02-topic4-idea11", "kind": "feeds", "note": "topology 측정의 노드 비교 기준이 canonical schema"}
```

> cat02_meta.json은 5개의 edges를 모두 명시. manifest_v1.json은 그중 2개(02-2-4, 02-3-6)만 enables로 표기. 02-4-11은 cat02_meta.json에만 보이고 per_project 파일에는 별도 enables 표기 없음.

## cross_category_links 중 본 프로젝트 관련 항목

```json
{"to_category": "cat01", "to_project": "cat01 primitives (likely Cross-harness adapter layer)", "kind": "depends_on", "note": "cat02의 모든 envelope·adapter는 cat01의 cross-harness adapter primitive가 먼저 정의되어야 hub에 부착 가능"},
```

> 본 프로젝트(02-2-3) 단독 의존이 아니라 cat02 카테고리 전체에 대한 cat01 의존성 주석. 본 프로젝트의 표준 자체는 cat01 없이도 작성 가능하나, hub 통합은 cat01 primitive가 필요.

```json
{"to_category": "cat02", "to_project": "cat02-idea03(atomic node schema)", "kind": "backbone", "note": "cat02 내부 backbone: 거의 모든 다른 idea가 canonical node schema를 의존"}
```

> 이 항목이 본 프로젝트의 역할을 명시: **cat02 내부의 backbone**.

## skill_potential_count 분포 (cat02 카테고리 전체)

`{skill_potential_count: 6, harness_potential_count: 2, standard_potential_count: 2, protocol_potential_count: 1, hybrid_potential_count: 1}` — 본 프로젝트는 2개 `standard_potential_count` 중 하나.
