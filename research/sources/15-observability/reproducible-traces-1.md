---
url: https://docs.helicone.ai/features/sessions
title: Sessions (Helicone)
fetched_at: 2026-08-31
source_type: docs
relevance: reproducible-traces
authors: Helicone
year: 2026
venue: Helicone Docs
---

# Sessions

When building AI agents or complex workflows, your application often makes multiple LLM calls, vector database queries, and tool calls to complete a single task. Sessions group these related requests together, letting you trace the entire agent flow from initial user input to final response in one unified view.

## Why use Sessions

- Debug AI agent flows: See the entire agent workflow in one view, from initial request to final response.
- Track multi-step conversations: Reconstruct the complete flow of chatbot interactions and complex tasks.
- Analyze performance: Measure outcomes across entire interaction sequences, not just individual requests.

## Quick Start

### Add Session Headers

Include three required headers in your LLM requests:

- Helicone-Session-Id: unique-session-id (UUID recommended)
- Helicone-Session-Path: /trace-path
- Helicone-Session-Name: Session Name

### Structure Your Paths

Use path syntax to represent parent-child relationships:

- /abstract (Top-level trace)
- /abstract/outline (Child trace)
- /abstract/outline/lesson-1 (Grandchild trace)

## Understanding Sessions

### What Sessions Can Track

- LLM calls: OpenAI, Anthropic, and other model requests.
- Vector database queries: embeddings, similarity searches, retrievals.
- Tool calls: function executions, API calls, custom tools.
- Any logged request: anything sent through Helicone's logging.

### Session IDs

Same ID = requests grouped together. Different IDs = separate sessions.

### Session Paths

Think of session paths as conceptual groupings rather than chronological order. Requests with the same path represent the same "type" of work, even if they happen at different times.

Path Structure Rules:

- Start with / (forward slash)
- Use / to separate levels: /parent/child/grandchild
- Keep names descriptive: /analyze_request/fetch_data/process_results
- Group by function, not by time

How Hierarchy Works:

- /conversation (Root level)
- /conversation/initial_question (Child of conversation)
- /conversation/followup (Another child of conversation)
- /conversation/followup/clarify (Child of followup)

Path Design Patterns:

- Workflow pattern (for AI agents): /task, /task/research, /task/research/web_search, /task/generate
- Conversation pattern (for chatbots): /session, /session/question_1, /session/answer_1, /session/question_2
- Pipeline pattern (for data processing): /process, /process/extract, /process/transform, /process/load

### Session Names

Session name is a high-level grouping that makes it easy to filter and organize similar types of sessions in the dashboard.

Good session names: "Customer Support", "Content Generation", "Trip Planning Agent".

Purpose: Quick filtering, high-level organization, performance analysis.

## Configuration Reference

### Required Headers

- Helicone-Session-Id: UUID
- Helicone-Session-Path: /parent/child format
- Helicone-Session-Name: Human-readable string

## Common Patterns

Examples include Code Generation Assistant, Pull Request Review, API Documentation Generator.

## 출처가 "재현 가능한 실행 기록"과 관련된 이유

Helicone Sessions는 (1) UUID 기반 session_id, (2) `/parent/child/grandchild` 형식의 계층적 session_path, (3) 작업 단위 session_name이라는 세 가지 메타데이터만으로 다중 LLM·vector DB·tool 호출을 한 번에 식별·그룹화한다. 같은 session_id와 session_path로 동일 입력을 재생하면 동일한 그룹으로 묶여 비교·재현할 수 있으므로, "재현 가능한 실행 기록"의 가장 가벼운 구현 사례로 인용하기 적합하다.