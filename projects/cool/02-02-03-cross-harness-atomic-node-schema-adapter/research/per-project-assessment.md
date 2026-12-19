# research/per-project-assessment.md

> 출처: `research/trend-research/_skill_assessment/per_project/cat02_projects.json` — `02-2-3` entry 그대로 복사.

## per_project/cat02_projects.json ID 02-2-3 entry (verbatim)

```json
{
  "id": "02-2-3",
  "rank": 1,
  "cat": "02",
  "topic_n": 2,
  "idea_idx": 3,
  "tier": "S",
  "total": 91,
  "name": "Cross-harness atomic node schema 표준화",
  "artifact_type": "standard",
  "skill_portability": 5,
  "hub_integration_effort": 4,
  "depends_on": [],
  "enables": ["02-2-4", "02-3-6"],
  "manifest_template": "{name: 'cross-harness-atomic-node-schema', version: '0.1.0', fields: [node_id, schema_ref, deterministic_primitive, llm_intent_translation], adapters: [pi, hermes, langgraph, dspy, openai_agents_sdk], base_citations: [GraphFlow-ICML2026, SGA-MCTS-ACL2026, SAT-Graph-API], determinism_suite: 'harness-portable-graph-isomorphism'}",
  "one_line_summary": "4필드 JSON Schema + 양방향 어댑터로 Pi/Hermes/LangGraph/DSPy/OpenAI SDK 간 원자 노드 호환성 표준화"
}
```

## cat02_projects.json 전체에서의 위치

- 12개 cat02 프로젝트 중 **rank 1** (제일 위).
- 본 entry는 이 파일의 첫 번째 객체다 (lines 6~22).

## per-project vs manifest_v1 — 동일 entry

- per-project 파일(`_skill_assessment/per_project/cat02_projects.json`)과 통합 manifest(`_skill_assessment/manifest_v1.json`)는 같은 entry를 가진다.
- 차이: manifest_v1은 `rank_in_category`로 키를 쓰고 per-project는 `rank`로 키를 쓴다.
- 본 프로젝트의 per-project 파일 발췌가 진정한 source of truth (per-project 디렉토리의 명시적 의도가 들어있음).
