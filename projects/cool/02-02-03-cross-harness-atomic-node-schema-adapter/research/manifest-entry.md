# research/manifest-entry.md

> 출처: `research/trend-research/_skill_assessment/manifest_v1.json` — `02-2-3` entry 그대로 복사.
> 변경 없음. (anti-fabrication: 2026-09-09 동일 세션 read.)

## manifest_v1.json ID 02-2-3 entry (verbatim)

```json
{
  "id": "02-2-3",
  "rank_in_category": 1,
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
  "enables": [
    "02-2-4",
    "02-3-6"
  ],
  "manifest_template": "{name: 'cross-harness-atomic-node-schema', version: '0.1.0', fields: [node_id, schema_ref, deterministic_primitive, llm_intent_translation], adapters: [pi, hermes, langgraph, dspy, openai_agents_sdk], base_citations: [GraphFlow-ICML2026, SGA-MCTS-ACL2026, SAT-Graph-API], determinism_suite: 'harness-portable-graph-isomorphism'}",
  "one_line_summary": "4필드 JSON Schema + 양방향 어댑터로 Pi/Hermes/LangGraph/DSPy/OpenAI SDK 간 원자 노드 호환성 표준화"
}
```

## 핵심 필드 매핑 (이 프로젝트 디렉토리 표기와 원본 표기 차이)

| 프로젝트 디렉토리 ID 표기 | 매니페스트 안 ID | 비고 |
|---|---|---|
| `02-02-3` | `02-2-3` | leading-zero 차이만 존재. 의미 동일. 디렉토리는 0-padded slug 사용. |
