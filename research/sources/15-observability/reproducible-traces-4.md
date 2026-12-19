---
url: https://docs.langchain.com/langsmith/threads
title: Configure threads (LangSmith)
fetched_at: 2026-08-31
source_type: docs
relevance: reproducible-traces
authors: LangChain
year: 2026
venue: LangChain Docs
---

# Configure threads

Many LLM applications have a chatbot-like interface in which the user and the LLM application engage in a multi-turn conversation. In order to track these conversations, you can use threads in LangSmith.

## Group traces into threads

To associate traces together into a thread, you need to pass in a special metadata key where the value is the unique identifier for that thread. The key name should be one of:

- session_id
- thread_id

The value can be any string you want, but we recommend using UUID v7 thread IDs.

The LangSmith SDK exports a uuid7 helper (Python v0.4.43+, JS v0.3.80+):

- Python: from langsmith import uuid7
- JS/TS: import { uuid7 } from 'langsmith'

To ensure filtering and token counting work correctly across your entire thread, you must set the thread metadata (session_id or thread_id) on all runs, including child runs within a trace. If child runs don't have the thread_id metadata, they won't be included when filtering runs by thread, calculating token usage for a thread, aggregating costs across a thread.

When creating child runs (e.g., using @traceable for nested functions or creating child spans), ensure you propagate the thread metadata to all child runs.

## Example

The example sets a THREAD_ID and passes it via metadata to the tracing wrapper, linking every run from that session into the same thread in LangSmith. Conversation history is persisted locally between turns. The get_chat_history flag controls whether the pipeline continues an existing thread or starts a fresh one.

The example supports Python, TypeScript, Java, Kotlin.

## View threads

You can view threads in the UI by clicking on the Threads tab in any project details page. The table shows each thread's first input, last output, start times, turn count, latency (P50/P99), token usage, cost, and feedback score.

The right panel displays aggregate stats for the project, including thread and trace counts, total and median token usage, error rate, and P50/P99 latency.

You can then click into a particular thread. You can view the thread in three different ways:

- Messages view (beta): the conversation layer. Scan each turn as a chat-style thread showing user and assistant messages, tool calls, and subagent activity.
- Turns view: the per-turn summary. View each turn as a card showing its inputs and outputs, with expand/collapse and customizable input/output fields.
- Details view: the debugging layer. Drill into a specific run to inspect inputs, outputs, metadata, timing, errors, and child runs. The surrounding thread context stays visible so you can see where the run fits in the broader conversation.

Switch between views using the buttons at the top of the page or keyboard shortcuts M (Messages), T (Turns), and D (Details). While the Messages view is in beta, the thread side panel defaults to the Details view.

### View feedback

Feedback scores are visible in the Feedback column of the threads table on the project's Threads tab.

Within a thread, open the Messages view and click the LLM call link in a turn's metadata row to go to the Details view for that run.

### Save thread-level filter

Thread filters look through all runs and surface a thread if at least 1 run matches the filter.

## 출처가 "재현 가능한 실행 기록"과 관련된 이유

Thread는 session_id/thread_id 메타데이터 한 줄로 모든 run을 묶고, UUID v7 기반 식별자를 SDK 헬퍼로 강제한다. 자식 run에 thread_id를 전파하지 않으면 thread 통계가 빠진다는 점은 "재현성 = 메타데이터 일관성"이라는 원칙을 명시한다. Messages/Turns/Details 3-view 구조는 같은 thread를 다양한 시간 해상도로 재생할 수 있게 한다.