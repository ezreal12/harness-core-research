---
id: src-008
fetched_at: 2026-08-24T10:30:00Z
url: https://github.com/langchain-ai/deepagents
canonical_url: https://github.com/langchain-ai/deepagents
source_type: oss-code
title: "langchain-ai/deepagents — GitHub README"
authors: []
organization: LangChain
published_or_released: access only
relevance_axes: ["01"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: WebFetch of GitHub repo landing page. README 본문 발췌.
---

# 원문 발췌 / 본문

## Harness architecture

- Deep Agents는 LangChain의 `create_agent`와 LangGraph runtime 위에 구축된 opinionated, batteries-included agent harness.
- long-horizon·multi-step 작업용이며 extensible·model-agnostic으로 유지.
- 컴포넌트는 repository를 fork하지 않고도 override/replace 가능.
- LangGraph에서 상속한 production 기능: streaming, persistence, checkpointing, tracing, evaluation, LangSmith를 통한 배포 지원.

## Virtual filesystem and context management

- Agent는 pluggable local / sandboxed / remote backend를 통해 file read/write/edit/search 가능.
- 긴 대화는 자동 요약 가능.
- 큰 tool output은 디스크로 offload 가능 → active context에 머무는 양 감소.
- 영속 메모리는 pluggable state와 store backend 사용, 세션 간 recall 가능.

## Subagents and planning

- primary agent는 isolated context window을 가진 **sub-agent**에 작업을 위임 가능.
- 번들된 harness는 planning behavior, filesystem access, delegation, context management, reusable skills 포함.
- 에이전트는 개발자가 그 시설들을 수동으로 조립하지 않고도 plan·file 조작·컨텍스트 자체 관리를 수행 가능.

## Context construction

README는 결과 컨텍스트를 다음의 결합으로 기술:

- user의 request
- research-assistant prompt 같은 system instructions
- 개발자가 공급하는 도구(custom function, MCP server 포함)
- filesystem backend를 통한 file과 tool output
- 요약된 이전 대화 state
- 설정된 store에서 retrieve된 영속 메모리
- sub-agent에 의해 수행된 isolated 작업

최소 Python 예제:

```python
from deepagents import create_deep_agent

agent = create_deep_agent(
    model="openai:gpt-5.5",
    tools=[my_custom_tool],
    system_prompt="You are a research assistant.",
)

result = agent.invoke(
    {"messages": "Research LangGraph and write a summary"}
)
```

Deep Agents는 이런 디폴트를 원할 때의 상위 선택, LangChain의 `create_agent`는 lighter 옵션, 커스텀 오케스트레이션 그래프가 필요한 애플리케이션에는 LangGraph가 그 layer라는 포지셔닝.

# 우리 프로젝트와의 연결

(1) atlas: README의 “context = request + system + tools + filesystem + summarized history + memory + subagent isolated work” 결합 공식은 atlas의 한 행에 직접 들어감.
(2) lineage: 7-component 합성 공식이 lineage 그래프 노드 분할의 기준선이 됨. (3) 포함/제외 이유: offload → 디스크, summarize → history는 명시적 제외 경로.

# 추후 검증 필요

- README가 `create_deep_agent` 내부의 미들웨어 체인 순서를 코드 차원에서 노출하는지.
- store backend 디폴트와 영속 memory(`AGENTS.md` 등) 우선순위.
- v0.7에서 opt-in planning tool 도입이 README/구현에 어떻게 반영되는지.
