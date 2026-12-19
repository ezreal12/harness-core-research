---
url: https://docs.langchain.com/langsmith/observability-concepts
title: Observability concepts - LangSmith
fetched_at: 2026-08-31
source_type: docs
relevance: execution-tracing
authors: LangChain
year: 2026
venue: LangChain Docs
---

# Observability concepts

How LangSmith structures observability data as runs, traces, threads, and trajectories, and how to send traces.

## How LangSmith structures and visualizes data

In LangSmith, every unit of work an agent performs, such as a model call, tool invocation, or information retrieval, is recorded as a run. The runs for a single operation are collected into a trace. You can link together traces from multi-turn sessions as a thread.

A trajectory is another way to structure and visualize that data. While a thread groups the traces of a session and keeps their nested structure, a trajectory flattens the entire session into an ordered list of messages that shows the path an agent took from start to finish.

### Runs

A run represents a single unit of work executed by an agent, such as calling an LLM, formatting a prompt, or retrieving documents. If you are familiar with OpenTelemetry, you can think of a run as a span.

### Traces

A trace is a collection of runs for a single operation. For example, if a user request triggers an agent that calls a model, runs a tool, and then calls the model again, all of those runs belong to the same trace. Runs are bound to a trace by a unique trace ID. Each trace is limited to a maximum of 25,000 runs.

### Threads

A thread is a sequence of traces representing a single multi-turn session. A turn is one exchange in that session: a user's message and everything the agent does in response. Each turn is recorded as its own trace. To group traces into a thread, pass a thread_id metadata key with a unique value.

### Trajectories

A trajectory is a flat, ordered list of messages that shows the path an agent took from start to finish. In LangSmith, a trajectory is a projection over the traces in a thread. It contains the human, AI, and tool messages exchanged during the session, each appearing once, in the order it first appeared, with the nesting of runs removed.

The Messages view (which renders trajectories in the LangSmith UI) is in beta.

### Compare traces, threads, and trajectories

| | Trace | Thread | Trajectory |
|---|---|---|---|
| Shape | Tree of runs | Sequence of traces | Flat, ordered list of messages |
| Contains | Every run, with full inputs and outputs | Every run in every linked trace | Every message in every linked trace, deduplicated |
| Reach for it when | You are debugging why one operation failed or ran slow | You are inspecting how the agent behaved across turns, with timing and nesting intact | You are reading what was exchanged in the session, without the execution detail |

### Projects

A project is a container for all the traces related to a single application or service.

## Trace enrichment

- Feedback: allows you to score an individual run based on certain criteria.
- Tags: strings you can attach to runs to categorize, filter, and group them in the LangSmith UI.
- Metadata: collection of key-value pairs you can attach to runs. For example, application version, environment, or any other contextual information.

## Sending traces

There are two ways to send trace data to LangSmith.

### Integrations

LangSmith integrations provide automatic tracing for popular LLM providers and agent frameworks (the equivalent of auto-instrumentation in general observability). When you use a supported framework such as LangChain, LangGraph, OpenAI, Anthropic, or CrewAI, the integration captures inputs, outputs, and metadata without requiring manual code changes.

### Manual instrumentation

Manual instrumentation lets you add tracing to any code, regardless of the framework. Use it when you're not using a supported integration or when you need granular control over what gets traced. LangSmith provides three mechanisms:

- @traceable / traceable: a decorator to trace any function
- trace context manager (Python): wrap specific code blocks
- RunTree API: low-level, explicit trace construction

## Data retention

LangSmith (SaaS) retains trace data for 180 days from ingestion. After that, traces are permanently deleted, with limited metadata retained for usage statistics. To keep data beyond the retention period, add it to a dataset. Datasets persist indefinitely, even after the source trace is deleted.

## 출처가 "전체 실행 흐름 추적"과 관련된 이유

LangSmith의 run/trace/thread/trajectory 네 가지 핵심 데이터 모델은 다중 턴 에이전트 실행 흐름을 어떻게 분해해 저장할지를 명확히 정의한다. 본문에는 OpenTelemetry span과의 매핑, 자동 계측(통합)과 수동 계측(`@traceable`, `trace`, `RunTree` API), 25,000 run 제한, 180일 보존 기간 등 실행 흐름 추적 시스템 설계에 직접 참고할 수 있는 구체 사양이 담겨 있다.