---
url: https://docs.arize.com/phoenix/tracing/llm-traces/sessions
title: Sessions (Arize Phoenix)
fetched_at: 2026-08-31
source_type: docs
relevance: reproducible-traces
authors: Arize AI
year: 2026
venue: Arize Phoenix Docs
---

# Sessions

Sessions enable tracking and organizing related traces across multi-turn conversations with your AI application. When building conversational AI, maintaining context between interactions is critical - Sessions make this possible from an observability perspective.

With Sessions in Phoenix, you can:

- Track the entire history of a conversation in a single thread.
- View conversations in a chatbot-like UI showing inputs and outputs of each turn.
- Search through sessions to find specific interactions.
- Track token usage and latency per conversation.

This feature is particularly valuable for applications where context builds over time, like chatbots, virtual assistants, or any other multi-turn interaction. By tagging spans with a consistent session ID, you create a connected view that reveals how your application performs across an entire user journey.

## Next Steps

- Setup Sessions: Configure session tracking in your application.
- Setup Projects: Organize traces into separate projects.

## 출처가 "재현 가능한 실행 기록"과 관련된 이유

Phoenix Sessions는 span에 일관된 session_id 태깅만으로 동일 대화를 단일 스레드로 복원한다. 검색·token·latency 집계가 가능하고 chatbot UI에서 turn 단위로 입출력을 재생성한다. 이는 "같은 session_id로 묶인 호출은 언제든 동일 컨텍스트로 복원 가능"하다는 재현성의 핵심 전제를 만족하며, OpenTelemetry 호환 백엔드에서의 재현 가능한 실행 기록 구현 사례다.