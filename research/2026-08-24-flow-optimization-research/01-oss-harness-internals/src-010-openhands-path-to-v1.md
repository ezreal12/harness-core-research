---
id: src-010
fetched_at: 2026-08-24T10:30:00Z
url: https://www.openhands.dev/blog/the-path-to-openhands-v1
canonical_url: https://www.openhands.dev/blog/the-path-to-openhands-v1
source_type: blog
title: "The Path to OpenHands v1 (OpenHands blog)"
authors: []
organization: All-Hands-AI (OpenHands)
published_or_released: 2025-09-04
relevance_axes: ["01"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: WebFetch of OpenHands blog post. 발췌는 본문 기반.
---

# 원문 발췌 / 본문

## V1 Architecture 개요

v1 개편은 3개 컴포넌트에 걸친 안정 API를 목표로 함: 가벼운 **Agent SDK**, 간소화된 **CLI**, 동기 conversation 모델 위에 구축된 **server**.

## EventStream Pub/Sub Model (제거 예정)

현재 아키텍처는 **EventStream**을 통해 event를 라우팅 — agent·user·bash runtime이 안전하게 소통하는 pub/sub 모델. 작성자는 단점 지적: "EventStream 사용은 매우 혼란스럽고 모든 종류의 thread/async 문제를 일으키며 메시지 순서에 대한 보장이 거의 없다." v1은 이를 **synchronous conversation**으로 대체하며, webserver를 지원하기 위한 thread/asyncio 경로를 제공.

## AgentController (교체 예정)

FastAPI backend는 `AgentController`를 사용해 agent를 관리·구동. v1에서 backend는 새 SDK를 사용하는 버전으로 교체 — end-user 경험과 기존 API endpoint는 변경 없음.

## Runtime

v1은 작은 **Agent SDK**를 별도 추출 — 자체 Python 패키지로 출시되며 file·bash·web browsing용 common tool 포함. 현재 docker image는 ~10GB(YouTube API client 등 무거운 transitive deps); v1 CLI는 기본적으로 워크스테이션에서 직접 실행, 샌드박스 사용을 위한 Docker 옵션.

## Agent Context / Message Assembly

SDK 샘플은 조립 패턴을 보여줌:

- `LLM`이 instantiated(model + api_key).
- `Tool` 객체가 callback을 `name`, `description`, `inputSchema`로 wrap.
- `CodeActAgent`가 `llm` + `tools`를 결합.
- `Conversation(agent=agent)` 생성; 메시지는 `conversation.send_text(...)`로 들어가고 `conversation.run()`이 실행을 구동.
- 최종 state는 `conversation.state.status`에서 읽음.

이전 pub/sub 배선을 단일 `Conversation` 객체 위의 직접·동기 호출 체인으로 대체.

## Cloud

`OpenHands Cloud`(인증 + 확장성)라는 closed-source 확장이 OSS repo에 commercial license로 이동 중 — 사용자 VPC에 trial 설치 가능, 장기 사용은 commercial license 필요.

# 우리 프로젝트와의 연결

(4) counterfactual replay: v0의 EventStream pub/sub 모델이 event log의 재실행 substrate를 제공 → 동일 event sequence를 다른 LLM/agent/backend에 재주입 가능. v1의 동기 `Conversation` 모델은 replay는 더 단순하지만 외부 옵저버가 끼어들기 어렵게 됨 → 두 버전 모두 counterfactual 연구에 비교 가치가 있음. (1) atlas: OpenHands v0/v1 비교 자체가 harness 진화 atlas의 한 행을 채움.

# 추후 검증 필요

- `Conversation.state`에 정확히 어떤 필드가 들어가는지(events, token usage, agent scratchpad).
- `CodeActAgent` 내부에서 tool 결과가 다음 턴 메시지로 합쳐지는 정확한 코드 위치.
- v1 SDK가 system prompt 구성에 cache marker를 자동으로 넣는지, 또는 호출자가 명시해야 하는지.
