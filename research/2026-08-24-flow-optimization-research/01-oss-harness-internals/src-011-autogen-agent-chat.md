---
id: src-011
fetched_at: 2026-08-24T10:30:00Z
url: https://microsoft.github.io/autogen/0.2/docs/Use-Cases/agent_chat/
canonical_url: https://microsoft.github.io/autogen/0.2/docs/Use-Cases/agent_chat/
source_type: documentation
title: "AutoGen 0.2 — Multi-agent Conversation Framework / agent_chat"
authors: []
organization: Microsoft Research
published_or_released: access only
relevance_axes: ["01"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: WebFetch of microsoft.github.io/autogen/0.2/docs/Use-Cases/agent_chat/.
---

# 원문 발췌 / 본문

## Context Composition

AutoGen은 “foundation model 사용의 상위 추상화로 통합 multi-agent conversation framework”를 제공. 컨텍스트는 “automated agent chat”으로 조립되며, agent가 메시지를 교환해 “jointly finish a task”. 컨텍스트는 명시적으로 구조화되기보다 누적 메시지 교환에서 emerge.

## Role of System Messages

System 메시지는 agent 행동을 설정. 문서에 따르면 AssistantAgent의 행동은 “passing a new system message로 alter 가능”. AssistantAgent에서 system message는 LLM에게 AI assistant로 어떻게 행동할지 지시 — “메시지(보통 해결될 task 설명)을 받았을 때 user가 실행할 Python code(in a Python coding block)를 작성”.

## Auto-Reply Mechanism

Auto-reply 메커니즘이 자율 소통의 핵심. “ConversableAgent의 auto-reply capability가 인간 개입 가능성을 유지하면서 더 자율적인 multi-agent communication을 허용”. 확장 가능: “register_reply() 메서드로 reply function을 등록해 쉽게 확장 가능”.

UserProxyAgent가 auto-reply를 시연: “UserProxyAgent는 received message에서 실행 가능한 code block을 감지하고 human user input이 제공되지 않으면 code execution을 자동 trigger. code_execution_config를 False로 설정해 code execution 비활성화 가능”.

## Message Flow to the LLM

Two-agent 예제에서 정의된 패턴:

1. “assistant가 task description을 포함하는 user_proxy로부터 메시지를 받음.”
2. “assistant는 task를 해결할 Python code 작성을 시도하고 응답을 user_proxy로 보냄.”
3. “user_proxy가 응답을 받으면 human input을 요청하거나 자동 생성 reply를 준비해 reply 시도.”
4. “assistant는 user_proxy를 위한 추가 응답을 생성.”

LLM 설정은 `llm_config`로: “LLM inference configuration은 [llm_config]로 설정 가능.” UserProxyAgent의 경우, “llm_config가 dictionary로 설정되면 UserProxyAgent는 code execution이 수행되지 않을 때 LLM으로 reply를 생성 가능”.

## Dynamic Control Flow

프레임워크는 “programming과 natural language를 모두 사용하는 conversation-driven control을 통합”해 “dynamic conversation을 inherent 지원” → “agent topology가 varying input problem 시나리오에서 실제 conversation flow에 기반해 adapt 가능”. LLM 기반 function call로 dynamicism 추가: “LLM은 각 inference 동안 conversation status에 기반해 특정 function 호출 여부를 결정”.

# 우리 프로젝트와의 연결

(1) atlas: AutoGen 0.2는 컨텍스트가 명시적 조립이 아닌 누적 메시지 교환의 결과라는 점에서 다른 하네스와 대비되는 한 축 → atlas에 “emergent context” 카테고리 행으로 기록. (2) lineage: 메시지 흐름(4단계)과 role 매핑(user/assistant/system)이 결정적 → lineage 그래프 작성 가능. (3) 포함/제외 이유: system message swap이 “alter” 가능이라고 명시 → 컨텍스트의 동적 변경이 어디까지 허용되는지 기록에 활용.

# 추후 검증 필요

- `register_reply()`로 등록된 reply function이 system message를 재구성하는 케이스가 실제로 존재하는지 코드/이슈 추적.
- `llm_config`가 캐시 marker를 자동 주입하는지.
- GroupChat manager가 컨텍스트를 어떻게 합치는지(이 페이지는 two-agent 시나리오만 다룸).
