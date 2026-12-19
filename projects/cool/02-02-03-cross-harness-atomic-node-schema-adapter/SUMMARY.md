# SUMMARY — 02-02-3 Cross-Harness Atomic Node Schema Adapter

## 5-line summary

1. Pi/Hermes/LangGraph/DSPy/OpenAI Agents SDK 5개 LLM 하네스가 공유할 `{node_id, schema_ref, deterministic_primitive, llm_intent_translation}` 4필드 JSON Schema 표준을 정의한다. (출처: manifest_v1.json 02-2-3)
2. GraphFlow(ICML 2026, KV 메모리 1/4·+5pp)와 SGA-MCTS(ACL Findings 2026, +14pp on 8B)가 2026년에 동시에 제안한 원자 노드 추상화 사이의 **빈 표준 자리**를 채운다. (출처: _concepts_descriptions/cat02.json principle)
3. cat02 카테고리에서 rank 1 backbone — 후행 `02-2-4`, `02-3-6`, `02-3-7`, `02-4-9`, `02-4-11` 5개 프로젝트가 직접 depends_on으로 본 표준을 가리킨다. (출처: cat02_meta.json inter_project_dependencies)
4. 결정론적 primitive와 LLM 호출 분리를 표준 필드 구조 자체에 내장해 Probability isolation enforcement(02-2-4)의 타입 시스템이 별도 변환 없이 본 스키마 위에 얹힌다. (출처: cat02_meta.json from 02-2-3 to 02-2-4)
5. 4분류 결과 **C (both)** — 작은 chpc-canonicalizer skill wrapper로 검증 → 5개 어댑터와 결정성 검증 스위트는 harness 확장으로 완성하는 점진 도입 구조. (출처: cat02-development-feasibility.md 02-2-3, CRITERIA.md §2-C)

## A/B justification (cool score의 두 축 근거)

### A축 (LLM fundamentals) — 5 / 5

- 본 스키마의 4필드 중 3개가 LLM 운영의 1차 시민을 직접 정의한다.
  - `deterministic_primitive` = 비확률적 함수로 DAG 토폴로지·순서·인과 표현
  - `llm_intent_translation` = LLM 호출을 의미 있는 위치(intent translation / semantic anchoring / narrative synthesis 3영역)에 한정
  - `schema_ref` = 결정성 검증·이식성을 위한 self-describing 노드
- cat01의 intent-to-action provenance envelope, cat03의 cross-task MSV, cat06의 memory portability bench 등 다른 카테고리의 typed envelope·contract 패턴이 모두 의존할 수 있는 **meta-primitive** 위치 (cat02_meta.json `kind: backbone`)
- 5개 하네스 어댑터는 단순 I/O 변환이 아니라 각 하네스의 노드 추상화(Pi의 message/prompt/LM-call, Hermes의 python-skill, LangGraph의 node/graph, DSPy의 signature/module, OpenAI Agents SDK의 tool/handoff)를 canonical 노드 1종으로 통합하는 **추상화 동치** 작업이다.

### B축 (2026 unsolved) — 4 / 5

- 2026년 9월 현재 두 최신 동시 제안(GraphFlow, SGA-MCTS)이 각자 다른 필드로 정의돼 통합 표준이 없다. (cat02.json oss_competition: "no_direct_competitor_as_of_2026_09")
- 결정론성과 확률성 분리는 GxP-Agent로 부분 입증(임상 시험 0% → 100% 구조 일치율, Fisher p=0.011)됐으나 **cross-harness 환경에서 통합 표준으로 명시된 적은 없다**.
- 1점 감점 사유: 본 표준화 자체는 메타 정의이며, 즉시 측정 가능한 cross-harness 효율(예: +X% 비용 절감) 실증은 cat02 다른 프로젝트(02-3-6 contract preservation, 02-4-11 topology determinism)가 후행. 본 프로젝트의 B축 가치는 직접 수치가 아닌 "후행 프로젝트의 B축을 가능케 하는 표준 부재 해소"에 있음.

## manifest_template 발췌 (출처: `_skill_assessment/manifest_v1.json` 02-2-3)

```json
{
  "name": "cross-harness-atomic-node-schema",
  "version": "0.1.0",
  "fields": ["node_id", "schema_ref", "deterministic_primitive", "llm_intent_translation"],
  "adapters": ["pi", "hermes", "langgraph", "dspy", "openai_agents_sdk"],
  "base_citations": ["GraphFlow-ICML2026", "SGA-MCTS-ACL2026", "SAT-Graph-API"],
  "determinism_suite": "harness-portable-graph-isomorphism"
}
```

`_skill_assessment/per_category/cat02_meta.json`에서는 좀 더 압축된 형식으로 다시 등장한다:

```json
"manifest_template": "json_schema#canonical_node{node_id, schema_ref, deterministic_primitive, llm_intent_translation} + adapter/lib/{pi,hermes,langgraph,dspy,openai_agents_sdk}"
```

## Dependency diagram (ASCII)

```
                   ┌─────────────────────────────────────────────┐
                   │ cat01 cross-harness adapter primitive     │
                   │ (cross_category_links: depends_on meta)   │
                   └──────────────────────┬────────────────────┘
                                          │ (meta-level, not in manifest depends_on)
                                          ▼
┌──────────────────────────────────────────────────────────────────────┐
│ 02-02-3  Cross-harness atomic node schema 표준화   ← 본 프로젝트 (백본)   │
│ artifact_type=standard, depends_on=[], rank=1, tier=S, total=91    │
└───────┬───────────┬───────────┬──────────────┬──────────────────────┘
        │ feeds     │ feeds     │ feeds         │ feeds                │ feeds
        ▼           ▼           ▼              ▼                      ▼
┌──────────┐ ┌──────────────┐ ┌──────────────────┐ ┌─────────────┐ ┌─────────────┐
│ 02-2-4   │ │ 02-3-6       │ │ 02-3-7           │ │ 02-4-9      │ │ 02-4-11     │
│ Probab.  │ │ Contract     │ │ Decision         │ │ Hire/fire   │ │ Topology    │
│ isolation│ │ preservation │ │ provenance       │ │ trace       │ │ determinism │
│ enforcer │ │ harness      │ │ envelope         │ │ provenance  │ │ measurement │
│ (B=harn) │ │ (B=harn)     │ │ (C=both)         │ │ (D=neither) │ │ (D=neither) │
└──────────┘ └──────────────┘ └──────────────────┘ └─────────────┘ └─────────────┘

fig. cat02_meta.json inter_project_dependencies 매핑 그대로.
```

**다이어그램 해석**:
- 본 프로젝트(02-2-3)는 **6개 cat02 프로젝트의 잉크 노드**이며 다른 노드의 색깔(타입)을 결정한다.
- 화살표의 종류는 cat02_meta.json의 `inter_project_dependencies`에서 인용한 것:
  - `02-2-3 → 02-2-4` (feeds): `deterministic_primitive` 필드가 primitive 타입 시스템과 직접 연결
  - `02-2-3 → 02-3-6` (feeds): canonical 노드 단위로 resource contract를 묶어야 contract boundary가 의미 있음
  - `02-2-3 → 02-3-7` (feeds): canonical 노드 link가 decision envelope의 `support_graph_link` 자리가 됨
  - `02-2-3 → 02-4-9` (feeds): sub-agent 노드 canonical이면 hire/fire 결정 envelope 호환
  - `02-2-3 → 02-4-11` (feeds): topology 측정의 노드 비교 기준이 canonical schema
- dashed meta 의존성: cat02_meta.json cross_category_links의 "cat01 cross-harness adapter primitive가 선행되어야 hub 부착 가능" 주석. 매니페스트 depends_on에는 없음.
