# research/project-description.md

> 출처: `research/trend-research/_projects_descriptions/cat02.json` — 본 프로젝트 entry 그대로.

## cat02.json rank=1 entry (verbatim, 한국어 본문)

```json
{
  "rank": 1,
  "cat": "02", "topic_n": 2, "idea_idx": 3, "tier": "S", "total": 91,
  "name": "Cross-harness atomic node schema 표준화",
  "one_liner": "여러 하네스가 공유할 원자 노드 규격 만들기",
  "what_is_this": "서로 다른 LLM 에이전트 프레임워크(하네스)가 각자 다른 방식으로 작업 단위를 표현하고 있어 통합이 어렵습니다. 이 프로젝트는 모든 하네스가 공통으로 이해하는 4-필드 표준 노드 규격(node_id, schema_ref, deterministic_primitive, llm_intent_translation)을 제안합니다. 마치 USB-C처럼 한 가지 규격만 맞으면 어떤 기기든 연결되는 것처럼, 한 가지 노드 형식만 따르면 어떤 하네스든 호환되도록 만드는 표준화 작업입니다.",
  "what_to_build": "4개 필드를 가진 JSON Schema 정의서와 Pi, Hermes, LangGraph, DSPy, OpenAI Agents SDK용 어댑터 라이브러리를 만듭니다. 입력은 각 하네스의 기존 노드 표현이고, 출력은 공통 규격 노드입니다. 핵심 구성 요소는 (1) 스키마 정의, (2) 양방향 변환 어댑터, (3) 결정성 검증 테스트 스위트입니다. SGA-MCTS의 State-Goal-Action 원자(atom) 개념을 통합할 수 있는 구조를 포함합니다.",
  "why_it_matters": "GraphFlow(ICML 2026)와 SGA-MCTS(ACL Findings 2026)가 같은 시기에 비슷한 원자 노드 개념을 제안했지만, 각자 다른 이름과 필드를 사용합니다. 개발자가 Pi에서 만든 워크플로우를 Hermes로 옮기려면 매번 손으로 다시 만들어야 합니다. 표준 노드 규격이 있으면 한 번 만든 워크플로우를 모든 하네스에서 재사용할 수 있어 시간과 비용이 크게 줄어듭니다.",
  "tech_keywords": ["JSON Schema", "deterministic primitive", "adapter library", "LLM workflow DAG", "cross-harness"],
  "oss_competition": "no_direct_competitor_as_of_2026_09. GraphFlow와 SGA-MCTS는 각각 자기 노드 규격을 만들었지만 둘을 잇는 공통 표준은 없습니다."
}
```

## what_is_this 한국어

서로 다른 LLM 에이전트 프레임워크(하네스)가 각자 다른 방식으로 작업 단위를 표현하고 있어 통합이 어렵습니다. 이 프로젝트는 모든 하네스가 공통으로 이해하는 4-필드 표준 노드 규격(`node_id`, `schema_ref`, `deterministic_primitive`, `llm_intent_translation`)을 제안합니다.

마치 USB-C처럼 한 가지 규격만 맞으면 어떤 기기든 연결되는 것처럼, 한 가지 노드 형식만 따르면 어떤 하네스든 호환되도록 만드는 표준화 작업입니다.

## what_to_build 한국어

4개 필드를 가진 JSON Schema 정의서와 Pi, Hermes, LangGraph, DSPy, OpenAI Agents SDK용 어댑터 라이브러리를 만듭니다.

- 입력: 각 하네스의 기존 노드 표현.
- 출력: 공통 규격 노드.

핵심 구성 요소:
1. **스키마 정의** (4필드 JSON Schema)
2. **양방향 변환 어댑터** (5개 하네스별 canonical ↔ native)
3. **결정성 검증 테스트 스위트**

SGA-MCTS의 State-Goal-Action 원자(atom) 개념을 통합할 수 있는 구조를 포함합니다.

## why_it_matters 한국어

GraphFlow(ICML 2026)와 SGA-MCTS(ACL Findings 2026)가 같은 시기에 비슷한 원자 노드 개념을 제안했지만, 각자 다른 이름과 필드를 사용합니다.

개발자가 Pi에서 만든 워크플로우를 Hermes로 옮기려면 매번 손으로 다시 만들어야 합니다.

표준 노드 규격이 있으면 한 번 만든 워크플로우를 모든 하네스에서 재사용할 수 있어 시간과 비용이 크게 줄어듭니다.

## oss_competition

- **2026년 9월 기준 직접 경쟁자 없음**: "no_direct_competitor_as_of_2026_09"
- GraphFlow와 SGA-MCTS는 각각 자기 노드 규격을 만들었지만 둘을 잇는 공통 표준은 없음.

## one_liner

- "여러 하네스가 공유할 원자 노드 규격 만들기"

## tech_keywords

- `JSON Schema`
- `deterministic primitive`
- `adapter library`
- `LLM workflow DAG`
- `cross-harness`

## 이 entry가 cat02.json 안에서 차지하는 위치

- **rank 1** — 카테고리 내 제일 첫 번째 객체.
- 본 프로젝트의 4필드 명세와 5개 어댑터 구조는 후행 프로젝트가 의존할 **공통 표면**을 정의한다.
