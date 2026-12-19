# research/concept-description.md

> 출처: `research/trend-research/_concepts_descriptions/cat02.json` — 본 프로젝트(`rank: 1, cat: 02, topic_n: 2, idea_idx: 3`) entry 그대로.

## cat02.json rank=1 entry (verbatim, 한국어 본문)

```json
{
  "rank": 1,
  "cat": "02", "topic_n": 2, "idea_idx": 3, "tier": "S", "total": 91,
  "name": "Cross-harness atomic node schema 표준화",
  "one_liner": "모든 하네스가 공유하는 최소 작업 단위 규격",
  "key_concepts": [
    {"term": "atomic node (원자 노드)", "ko_explanation": "더 이상 쪼갤 수 없는 최소 작업 단위. 레고 블록처럼 큰 구조를 조합하는 기본 부품입니다."},
    {"term": "harness-agnostic schema (하네스 중립 규격)", "ko_explanation": "특정 프레임워크에 종속되지 않는 공통 설계도. USB-C처럼 어떤 기기도 같은 포맷을 받습니다."},
    {"term": "deterministic primitive (결정론적 원시 동작)", "ko_explanation": "같은 입력에 항상 같은 출력을 내는 비확률적 함수입니다."}
  ],
  "how_it_works": "1단계: Pi, Hermes, LangGraph, DSPy의 작업 단위를 4개 필드(node_id, schema_ref, deterministic_primitive, llm_intent_translation) JSON Schema로 정의합니다. 2단계: 각 하네스의 노드를 공통 규격으로 바꾸는 양방향 어댑터를 작성합니다. 3단계: GraphFlow의 wGraph와 SGA-MCTS의 State-Goal-Action 원자가 위 4개 필드에 매핑되는지 확인합니다. 4단계: 동일 작업을 여러 하네스에 넣어 출력 노드 그래프가 의미적으로 같은지 비교하는 결정성 검증 스위트를 실행합니다. 5단계: 표준 노드는 하네스 간 이동해도 의미가 보존됨을 실증합니다.",
  "principle": "GraphFlow(ICML 2026)와 SGA-MCTS(ACL Findings 2026)가 같은 시기에 원자 노드를 제안한 것은 노드 단위 추상화가 올바른 효율화 단위라는 신호입니다. GraphFlow는 KV 메모리를 4분의 1로 줄이고 정확도를 약 5퍼센트포인트 높였고, SGA-MCTS는 8B 모델에서 절대 정확도를 14퍼센트포인트 끌어올렸습니다. 표준화는 이 효율 이득을 하네스 간에 전파하는 결합 요소입니다.",
  "terminology": [
    {"term": "schema (스키마)", "ko_explanation": "데이터 구조의 설계도. 어떤 필드가 있어야 하는지 정의합니다."},
    {"term": "adapter (어댑터)", "ko_explanation": "두 시스템 사이에서 형식을 변환해 연결하는 변환기입니다."}
  ],
  "tech_keywords": ["JSON Schema", "atomic node", "adapter", "deterministic primitive", "workflow DAG"],
  "related_projects": "cat02의 Probability isolation enforcement와 결정론적 primitive 경계 공유 / cat02의 Contract 보존 검증 harness와 위반 경계 정의 공유"
}
```

## 핵심 개념 한국어 정리

### atomic node (원자 노드)
- 더 이상 쪼갤 수 없는 최소 작업 단위.
- 레고 블록처럼 큰 워크플로우를 조합하는 기본 부품.

### harness-agnostic schema (하네스 중립 스키마)
- 특정 프레임워크에 종속되지 않는 공통 설계도.
- USB-C처럼 어떤 기기도 같은 포맷을 받음.

### deterministic primitive (결정론적 원시 동작)
- 같은 입력에 항상 같은 출력을 내는 비확률적 함수.

### schema (스키마)
- 데이터 구조의 설계도. 어떤 필드가 있어야 하는지 정의.

### adapter (어댑터)
- 두 시스템 사이에서 형식을 변환해 연결하는 변환기.

## how_it_works 한국어 5단계 (verbatim 인용)

1. **정의**: Pi, Hermes, LangGraph, DSPy의 작업 단위를 4개 필드 (`node_id`, `schema_ref`, `deterministic_primitive`, `llm_intent_translation`) JSON Schema로 정의.
2. **어댑터**: 각 하네스의 노드를 공통 규격으로 바꾸는 양방향 어댑터 작성.
3. **매핑 검증**: GraphFlow의 wGraph와 SGA-MCTS의 State-Goal-Action 원자가 위 4개 필드에 매핑되는지 확인.
4. **결정성 스위트**: 동일 작업을 여러 하네스에 넣어 출력 노드 그래프가 의미적으로 같은지 비교.
5. **실증**: 표준 노드는 하네스 간 이동해도 의미가 보존됨을 실증.

## principle (근거 — 왜 2026년에 이 표준이 중요한가)

> GraphFlow (ICML 2026)와 SGA-MCTS (ACL Findings 2026)가 같은 시기에 원자 노드를 제안한 것은 노드 단위 추상화가 올바른 효율화 단위라는 신호입니다.
> - GraphFlow: KV 메모리 1/4 감소, 정확도 +5pp
> - SGA-MCTS: 8B 모델 절대 정확도 +14pp
> - **표준화는 이 효율 이득을 하네스 간에 전파하는 결합 요소**

## tech_keywords

- `JSON Schema`, `atomic node`, `adapter`, `deterministic primitive`, `workflow DAG`

## 관련 프로젝트 (related_projects — cat02 내부)

- **Probability isolation enforcement** (02-2-4)와 결정론적 primitive 경계 공유
- **Contract 보존 검증 harness** (02-3-6)와 위반 경계 정의 공유
